"""Rebuild the reference sword as a closed, bevelled 3D mesh; run with Blender."""
from pathlib import Path
import math
import bpy
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'models/source/hvl-black-sword-reference.png'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

reference = bpy.data.images.load(str(SOURCE), check_existing=True)
width, height = reference.size
pixels = np.asarray(reference.pixels[:], dtype=np.float32).reshape(height, width, 4)[::-1]
gray = pixels[:, :, :3].mean(axis=2)

# Align the photographed tip and pommel to the model's vertical axis.
origin = (183.0, 746.0)
angle = math.atan2(394 - origin[0], origin[1] - 8)
cs, sn = math.cos(angle), math.sin(angle)
scale = 9.6 / 767
xs = np.arange(-65, 66, dtype=float)
zs = np.arange(0, 769, dtype=float)
sample_x = origin[0] + xs[None, :] * cs + zs[:, None] * sn
sample_y = origin[1] + xs[None, :] * sn - zs[:, None] * cs
ix = np.clip(sample_x.round().astype(int), 0, width - 1)
iy = np.clip(sample_y.round().astype(int), 0, height - 1)
mask = (gray[iy, ix] < .34) & (sample_y >= 0) & (sample_y < height)
profiles = []
for row, z in zip(mask, zs):
    hits = xs[row]
    if len(hits):
        profiles.append((z, hits[0], hits[-1]))
assert len(profiles) > 720, 'Reference silhouette was not found'
profiles = np.asarray(profiles)
kernel = np.exp(-np.arange(-6, 7, dtype=float) ** 2 / (2 * 2.1 ** 2))
kernel /= kernel.sum()
for column in (1, 2):
    profiles[:, column] = np.convolve(np.pad(profiles[:, column], (6, 6), mode='edge'), kernel, mode='valid')
blade_rows = profiles[:, 0] >= 380
for column in (1, 2):
    fit = np.polyfit(profiles[blade_rows, 0], profiles[blade_rows, column], 3)
    profiles[blade_rows, column] = np.polyval(fit, profiles[blade_rows, 0])
profiles[:, 2] = np.maximum(profiles[:, 2], profiles[:, 1] + .25)

# A substantial, sculpted hilt and a thin diamond-section blade share the exact silhouette.
# The unseen back follows the photographed face; one photo cannot specify its real detail.
segments = 64
vertices, uvs, faces = [], [], []
for z, left, right in profiles:
    half = max((right - left) / 2, .18)
    center = (right + left) / 2
    blade = np.clip((z - 315) / 45, 0, 1)
    for side in range(segments):
        theta = 2 * math.pi * side / segments
        horizontal, normal = math.cos(theta), math.sin(theta)
        x = center + half * horizontal
        px = origin[0] + x * cs + z * sn
        py = origin[1] + x * sn - z * cs
        luminance = float(gray[min(height - 1, max(0, round(py))), min(width - 1, max(0, round(px)))])
        organic = .34 * half * abs(normal) ** .72
        ridge = min(4.2, half * .4) * (1 - abs(horizontal))
        relief = max(0, luminance - .04) * 1.8 * (1 - blade) * abs(normal)
        depth = ((1 - blade) * organic + blade * ridge + relief) * (1 if normal >= 0 else -1)
        vertices.append((x * scale, depth * scale, z * scale - 4.8))
        uvs.append((px / width, 1 - py / height))
for ring in range(len(profiles) - 1):
    for side in range(segments):
        a = ring * segments + side
        b = ring * segments + (side + 1) % segments
        faces.append((a, b, b + segments, a + segments))
faces.extend([tuple(reversed(range(segments))), tuple((len(profiles) - 1) * segments + s for s in range(segments))])
mesh = bpy.data.meshes.new('Reference-derived closed sword surface')
mesh.from_pydata(vertices, [], faces)
mesh.update()
sword = bpy.data.objects.new('HVL / Black sword', mesh)
bpy.context.collection.objects.link(sword)
bpy.context.view_layer.objects.active = sword
sword.select_set(True)
uv_layer = mesh.uv_layers.new(name='Reference projection')
for polygon in mesh.polygons:
    polygon.use_smooth = True
    for loop_index in polygon.loop_indices:
        uv_layer.data[loop_index].uv = uvs[mesh.loops[loop_index].vertex_index]
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.object.mode_set(mode='OBJECT')

# Restrained reference shading keeps the engraved grip readable without a flat image plane.
texture = bpy.data.images.new('Blackened steel / reference detail', width=width, height=height)
paint = np.ones((height, width, 4), dtype=np.float32)
tone = .14 + np.clip(gray, 0, .45) * .35
paint[:, :, :3] = tone[:, :, None]
texture.pixels = paint[::-1].ravel()
texture.pack()
material = bpy.data.materials.new('Polished blackened steel')
material.use_nodes = True
bsdf = material.node_tree.nodes.get('Principled BSDF')
bsdf.inputs['Metallic'].default_value = .92
bsdf.inputs['Roughness'].default_value = .27
image_node = material.node_tree.nodes.new('ShaderNodeTexImage')
image_node.image = texture
material.node_tree.links.new(image_node.outputs['Color'], bsdf.inputs['Base Color'])
# A tangent-space relief map preserves the photographed hilt's fine carved strands.
relief_gray = gray.copy()
for shift in (-1, 1):
    relief_gray += np.roll(gray, shift, axis=0) + np.roll(gray, shift, axis=1)
relief_gray /= 5
dy, dx = np.gradient(relief_gray)
normal_pixels = np.ones((height, width, 4), dtype=np.float32)
carved = (np.arange(height)[:, None] > 392).astype(float)
normals = np.stack((-dx * 5 * carved, dy * 5 * carved, np.ones_like(gray)), axis=2)
normals /= np.linalg.norm(normals, axis=2, keepdims=True)
normal_pixels[:, :, :3] = normals * .5 + .5
normal_image = bpy.data.images.new('Carved hilt / surface normals', width=width, height=height, is_data=True)
normal_image.pixels = normal_pixels[::-1].ravel()
normal_image.pack()
normal_texture = material.node_tree.nodes.new('ShaderNodeTexImage')
normal_texture.image = normal_image
normal_map = material.node_tree.nodes.new('ShaderNodeNormalMap')
normal_map.inputs['Strength'].default_value = .6
material.node_tree.links.new(normal_texture.outputs['Color'], normal_map.inputs['Color'])
material.node_tree.links.new(normal_map.outputs['Normal'], bsdf.inputs['Normal'])
mesh.materials.append(material)
sword['reference'] = SOURCE.name
sword['reconstruction'] = 'Profile and surface detail from the front photograph; inferred volume and reverse.'
sword['units'] = 'Relative sculpture units, not manufacturing dimensions.'

# Verify a closed manifold, thickness and a tall, narrow profile before exporting.
edge_counts = {}
for face in faces:
    for i, a in enumerate(face):
        edge = tuple(sorted((a, face[(i + 1) % len(face)])))
        edge_counts[edge] = edge_counts.get(edge, 0) + 1
assert all(count == 2 for count in edge_counts.values()), 'Sword must be watertight'
assert sword.dimensions.z > 9 and sword.dimensions.y > .1
assert sword.dimensions.x < 1.4
bpy.ops.export_scene.gltf(filepath=str(ROOT / 'models/hvl-black-sword.glb'), export_format='GLB', use_selection=True, export_yup=True, export_animations=False)

# Long studio softboxes define black metal against the magazine's black surface.
u, v = np.meshgrid(np.linspace(-math.pi, math.pi, 512), np.linspace(-math.pi / 2, math.pi / 2, 256))
lighting = np.full((256, 512, 4), .6, dtype=np.float32)
for longitude, energy, spread, tint in [
    (-.8, 6, .14, (1, 1, 1)),
    (.95, 12, .24, (1, .015, .035)),
    (-2.2, 9, .2, (1, .015, .035)),
    (2.3, 5, .16, (1, 1, 1)),
]:
    softbox = energy * np.exp(-((u - longitude) / spread) ** 4 - (v / 1.1) ** 8)
    lighting[:, :, :3] += softbox[:, :, None] * np.asarray(tint)
lighting[:, :, 3] = 1
studio = bpy.data.images.new('Sword reflection studio', width=512, height=256, float_buffer=True)
studio.pixels = lighting.ravel()
studio.file_format = 'HDR'
studio.filepath_raw = str(ROOT / 'images/hvl-sword-studio.hdr')
studio.save()

# A neutral studio render serves as the fallback while the actual GLB loads.
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32
scene.render.resolution_x = 320
scene.render.resolution_y = 1600
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.world.color = (.22, .22, .22)
scene.view_settings.view_transform = 'AgX'

def aim(obj, point=(0, 0, 0)):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat('-Z', 'Y').to_euler()

for name, location, power, size, length in [
    ('Left softbox', (-3, -4, 2), 1800, 2, 11),
    ('Right rim', (3, 0, 1), 2400, 1, 10),
    ('Front fill', (0, -5, -3), 500, 4, 7),
]:
    light = bpy.data.lights.new(name, 'AREA')
    light.energy, light.shape, light.size, light.size_y = power, 'RECTANGLE', size, length
    if name == 'Right rim':
        light.color = (1, .015, .035)
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    aim(obj)
camera = bpy.data.objects.new('Poster camera', bpy.data.cameras.new('Poster camera'))
bpy.context.collection.objects.link(camera)
camera.location = (1.5, -20, .1)
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 10.2
aim(camera)
scene.camera = camera
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(ROOT / 'images/hvl-black-sword-poster.png')
bpy.context.preferences.filepaths.save_version = 0
if hasattr(bpy.context.preferences.filepaths, 'use_save_preview_images'):
    bpy.context.preferences.filepaths.use_save_preview_images = False
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / 'models/source/hvl-black-sword.blend'))
bpy.ops.render.render(write_still=True)
print('SWORD_VERIFIED', len(vertices), 'vertices;', len(faces), 'faces;', tuple(round(v, 3) for v in sword.dimensions))
