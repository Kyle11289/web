"""Reference-derived closed 3D sword. Run with Blender --background --python."""
from pathlib import Path
import json
import math
from collections import deque
import bpy
import bmesh
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'models/source/hvl-sword-turnaround-reference.png'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
image = bpy.data.images.load(str(SOURCE), check_existing=True)
width, height = image.size
pixels = np.asarray(image.pixels[:], dtype=np.float32).reshape(height, width, 4)[::-1]
gray = pixels[:, :, :3].mean(axis=2)
assert (width, height) == (1536, 1024), 'Unexpected turnaround dimensions'

# Orthographic sheet: front x177, back x393, side x594; tip y18, pommel y958.
# Keep finger gaps in the front silhouette rather than extruding its convex hull.
X0, X1, Y0, Y1, STEP = 118, 232, 18, 960, 2
scale = 9.6 / (Y1 - Y0)
mask = gray[Y0:Y1:STEP, X0:X1] < .64
for row_index, row in enumerate(mask):
    hits = np.flatnonzero(row)
    if Y0 + row_index * STEP < 844 and len(hits):
        row[hits[0]:hits[-1] + 1] = True
    for x in range(1, len(row) - 2):
        if row[x - 1] and not row[x] and row[x + 1]: row[x] = True
# Resolve pixel-corner-only contacts before making the closed surface.
for _ in range(4):
    changed = False
    for gy in range(mask.shape[0] - 1):
        for gx in range(mask.shape[1] - 1):
            a, b, c, d = mask[gy, gx], mask[gy, gx + 1], mask[gy + 1, gx], mask[gy + 1, gx + 1]
            if a and d and not b and not c:
                mask[gy, gx + 1] = True
                changed = True
            elif b and c and not a and not d:
                mask[gy, gx] = True
                changed = True
    if not changed: break
# White specular highlights enclosed by steel are not holes in the object.
outside = np.zeros_like(mask)
queue = deque((y, x) for y in range(mask.shape[0]) for x in range(mask.shape[1])
              if (y in (0, mask.shape[0] - 1) or x in (0, mask.shape[1] - 1)) and not mask[y, x])
while queue:
    y, x = queue.popleft()
    if not (0 <= y < mask.shape[0] and 0 <= x < mask.shape[1]) or outside[y, x] or mask[y, x]: continue
    outside[y, x] = True
    queue.extend(((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)))
mask |= ~outside
# Retain only the small organic guard from the image-derived surface. The blade,
# forearm, palm and every finger are now explicit 3D parts built below.
row_y = Y0 + np.arange(mask.shape[0]) * STEP
mask[(row_y < 460) | (row_y >= 626), :] = False

def row_bounds(y, left, right):
    hits = np.flatnonzero(gray[min(height - 1, max(0, round(y))), left:right] < .64)
    return (left + hits[0], left + hits[-1]) if len(hits) else None

profiles = []
for py in range(Y0, Y1 + STEP, STEP):
    bounds = row_bounds(min(py, Y1 - 1), X0, X1)
    side = row_bounds(min(py, Y1 - 1), 540, 653)
    back = row_bounds(min(py, Y1 - 1), 331, 460)
    profiles.append((bounds or (177, 178), side or (593, 594), back or (392, 393)))

vertices, uv_coords, faces, materials = [], [], [], []
lookup = {}

def vertex(gx, gy, back):
    key = (gx, gy, back)
    if key in lookup: return lookup[key]
    px, py = X0 + gx, Y0 + gy * STEP
    (left, right), (side_left, side_right), (back_left, back_right) = profiles[min(gy, len(profiles) - 1)]
    half = max(.75, (right - left) * .5)
    t = max(-1, min(1, (px - (left + right) * .5) / half))
    sample_x = back_right - (px - left) / max(1, right - left) * (back_right - back_left) if back else px
    ix = min(width - 1, max(0, round(sample_x)))
    iy = min(height - 1, max(0, round(py)))
    lum = float(gray[iy, ix])
    # Side image supplies actual thickness. A diamond blade meets a rounded,
    # relief-sculpted armoured grip; the mesh carries volume at every view.
    blade = 1 - np.clip((py - 505) / 110, 0, 1)
    radius = max(1.2, (side_right - side_left) * .45)
    section = blade * (1 - abs(t)) + (1 - blade) * math.sqrt(max(0, 1 - t * t))
    relief = (1 - blade) * max(0, min(.55, lum) - .06) * 2 * section
    depth = max(.18, radius * section + relief) * scale
    point = ((px - 177) * scale, depth if back else -depth, (Y1 - py) * scale - 4.8)
    index = len(vertices)
    lookup[key] = index
    vertices.append(point)
    uv_coords.append((sample_x / width, 1 - py / height))
    return index

def add_face(keys, material=0):
    faces.append(tuple(vertex(*key) for key in keys))
    materials.append(material)

rows, columns = mask.shape
for gy, gx in zip(*np.nonzero(mask)):
    gx, gy = int(gx), int(gy)
    a, b, c, d = (gx, gy), (gx + 1, gy), (gx + 1, gy + 1), (gx, gy + 1)
    add_face([(*p, False) for p in (a, d, c, b)])
    add_face([(*p, True) for p in (a, b, c, d)])
    for neighbor, edge in [((gx, gy - 1), (a, b)), ((gx + 1, gy), (b, c)), ((gx, gy + 1), (c, d)), ((gx - 1, gy), (d, a))]:
        nx, ny = neighbor
        if not (0 <= nx < columns and 0 <= ny < rows and mask[ny, nx]):
            p, q = edge
            add_face([(*p, False), (*q, False), (*q, True), (*p, True)], 1)

mesh = bpy.data.meshes.new('Front silhouette / side-derived volume / independent reverse')
mesh.from_pydata(vertices, [], faces)
mesh.update()
sword = bpy.data.objects.new('HVL / Turnaround steel sword', mesh)
bpy.context.collection.objects.link(sword)
bpy.context.view_layer.objects.active = sword
sword.select_set(True)
uv = mesh.uv_layers.new(name='Turnaround projection')
for polygon, material in zip(mesh.polygons, materials):
    polygon.use_smooth = True
    polygon.material_index = material
    for loop in polygon.loop_indices:
        uv.data[loop].uv = uv_coords[mesh.loops[loop].vertex_index]

bm = bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
assert all(edge.is_manifold for edge in bm.edges), 'Reconstruction must be closed'
bm.to_mesh(mesh)
bm.free()
smooth = sword.modifiers.new('Subpixel silhouette smoothing', 'SMOOTH')
smooth.factor, smooth.iterations = .45, 4
bpy.ops.object.modifier_apply(modifier=smooth.name)

steel = bpy.data.materials.new('Black steel / silver specular / carved surface')
steel.use_nodes = True
nodes = steel.node_tree.nodes
links = steel.node_tree.links
bsdf = nodes.get('Principled BSDF')
bsdf.inputs['Metallic'].default_value = 1
bsdf.inputs['Roughness'].default_value = .21
bsdf.inputs['Coat Weight'].default_value = .18
bsdf.inputs['Coat Roughness'].default_value = .21
image.pack()
# Bake reference response into portable PBR maps; raw grayscale is not a
# tangent-space normal map and must never be exported as one.
paint = np.ones((height, width, 4), dtype=np.float32)
paint[:, :, :3] = (.035 + np.clip(gray, 0, .65) * .12)[:, :, None] * np.array([.95, .98, 1.0])
# PNG colour textures are sRGB; encode the intended linear metal reflectance.
# Without this the exported 8-bit map decodes a second time and looks black.
paint[:, :, :3] = np.where(paint[:, :, :3] <= .0031308, paint[:, :, :3] * 12.92,
                          1.055 * paint[:, :, :3] ** (1 / 2.4) - .055)
albedo = bpy.data.images.new('Turnaround / black steel albedo', width=width, height=height)
albedo.pixels = paint[::-1].ravel()
albedo.pack()
source = nodes.new('ShaderNodeTexImage')
source.image = albedo
links.new(source.outputs['Color'], bsdf.inputs['Base Color'])
relief = sum(np.roll(gray, dy, axis=0) for dy in (-1, 0, 1)) / 3
dy, dx = np.gradient(relief)
normal_pixels = np.ones((height, width, 4), dtype=np.float32)
normals = np.stack((-dx * 2.5, dy * 2.5, np.ones_like(gray)), axis=2)
normals /= np.linalg.norm(normals, axis=2, keepdims=True)
normal_pixels[:, :, :3] = normals * .5 + .5
normal_image = bpy.data.images.new('Turnaround / carved steel normals', width=width, height=height, is_data=True)
normal_image.pixels = normal_pixels[::-1].ravel()
normal_image.pack()
normal_texture = nodes.new('ShaderNodeTexImage')
normal_texture.image = normal_image
normal_map = nodes.new('ShaderNodeNormalMap')
normal_map.inputs['Strength'].default_value = .15
links.new(normal_texture.outputs['Color'], normal_map.inputs['Color'])
links.new(normal_map.outputs['Normal'], bsdf.inputs['Normal'])
edge = bpy.data.materials.new('Honed steel edge')
edge.diffuse_color = (.22, .235, .25, 1)
edge.use_nodes = True
edge_bsdf = edge.node_tree.nodes.get('Principled BSDF')
edge_bsdf.inputs['Base Color'].default_value = edge.diffuse_color
edge_bsdf.inputs['Metallic'].default_value = 1
edge_bsdf.inputs['Roughness'].default_value = .19
mesh.materials.append(steel)
mesh.materials.append(edge)
steel.use_backface_culling = True
edge.use_backface_culling = True
sword['reference'] = SOURCE.name
sword['reconstruction'] = 'Reference guard with explicit diamond blade, solid overlapping forearm armour, palm and separately articulated five-finger gauntlet; inferred sculpture.'
sword['units'] = 'Relative artwork units, not manufacturing dimensions.'
import sys
sys.path.insert(0, str(ROOT / 'scripts'))
from sword_gauntlet import build_gauntlet
parts = build_gauntlet()
bpy.ops.object.select_all(action='DESELECT')
for part in parts: part.select_set(True)
sword.select_set(True)
bpy.context.view_layer.objects.active = sword
bpy.ops.object.join()
bm = bmesh.new()
bm.from_mesh(sword.data)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
assert all(e.is_manifold for e in bm.edges), 'All armour, palm, blade and finger shells must be closed'
bm.to_mesh(sword.data)
bm.free()
bpy.context.view_layer.update()
assert sword.dimensions.z > 9 and .08 < sword.dimensions.y < 1.5
assert .6 < sword.dimensions.x < 1.5
bpy.ops.export_scene.gltf(filepath=str(ROOT / 'models/hvl-turnaround-sword.glb'), export_format='GLB', use_selection=True, export_yup=True, export_animations=False)

# Real studio radiance: long neutral key, cooler edge and red strip reflections.
u, v = np.meshgrid(np.linspace(-math.pi, math.pi, 1024), np.linspace(-math.pi / 2, math.pi / 2, 512))
lighting = np.full((512, 1024, 4), .32, dtype=np.float32)
for longitude, energy, spread, tint in [(1.35, 13, .24, (1, .96, .9)), (2.4, 9, .15, (1, .018, .035)), (.35, 8, .22, (.72, .83, 1)), (-1.7, 12, .24, (1, .96, .9)), (-2.8, 9, .15, (1, .025, .045)), (-.6, 7, .22, (.8, .9, 1))]:
    box = energy * np.exp(-((u - longitude) / spread) ** 4 - (v / 1.2) ** 8)
    lighting[:, :, :3] += box[:, :, None] * np.asarray(tint)
lighting[:, :, 3] = 1
studio = bpy.data.images.new('Cinematic steel studio', width=1024, height=512, float_buffer=True)
studio.pixels = lighting.ravel()
studio.file_format = 'HDR'
studio.filepath_raw = str(ROOT / 'images/hvl-turnaround-studio.hdr')
studio.save()

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.render.resolution_x, scene.render.resolution_y = 480, 1600
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.world.color = (.15, .15, .15)
scene.view_settings.view_transform = 'AgX'
def aim(obj): obj.rotation_euler = (-obj.location).to_track_quat('-Z', 'Y').to_euler()
for name, location, energy, color in [('Long silver key', (-3, -5, 1), 2200, (1, .96, .9)), ('Red rim', (3, 1, 0), 3000, (1, .018, .035)), ('Cold edge', (-2, 2, 1), 1800, (.7, .82, 1))]:
    light = bpy.data.lights.new(name, 'AREA')
    light.energy, light.shape, light.size, light.size_y = energy, 'RECTANGLE', 1.7, 12
    light.color = color
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    aim(obj)
camera = bpy.data.objects.new('Sword poster camera', bpy.data.cameras.new('Sword poster camera'))
bpy.context.collection.objects.link(camera)
camera.location = (1.5, -22, 0)
camera.data.type, camera.data.ortho_scale = 'ORTHO', 10.3
aim(camera)
scene.camera = camera
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(ROOT / 'images/hvl-turnaround-sword-poster.png')
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / 'models/source/hvl-turnaround-sword.blend'))
bpy.ops.render.render(write_still=True)
report = {'source': SOURCE.name, 'vertices': len(sword.data.vertices), 'faces': len(sword.data.polygons), 'dimensions': list(sword.dimensions), 'closed': True, 'material': 'separate blade / black steel armour / bevel / recessed joint PBR materials', 'method': sword['reconstruction']}
(ROOT / 'models/source/hvl-turnaround-sword.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print('SWORD_VERIFIED', report)
