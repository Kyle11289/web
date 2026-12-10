"""Render a fallback from the user's original k1.glb; never rewrite that GLB."""
from pathlib import Path
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(root / 'models/k1.glb'))
points = [obj.matrix_world @ Vector(corner) for obj in bpy.context.scene.objects if obj.type == 'MESH' for corner in obj.bound_box]
low = Vector(tuple(min(p[i] for p in points) for i in range(3)))
high = Vector(tuple(max(p[i] for p in points) for i in range(3)))
center = (low + high) / 2
length = high.z - low.z
def aim(obj): obj.rotation_euler = (center - obj.location).to_track_quat('-Z', 'Y').to_euler()
for name, offset, energy in [('Key', (-1.5, -2, 1), 180), ('Rim', (1.5, .2, .6), 120), ('Fill', (0, -1.7, -1), 60)]:
    light = bpy.data.lights.new(name, 'AREA')
    light.energy, light.shape, light.size, light.size_y = energy, 'RECTANGLE', length * .6, length * 1.7
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = center + Vector(offset) * length
    aim(obj)
camera = bpy.data.objects.new('Original model poster', bpy.data.cameras.new('Original model poster'))
bpy.context.collection.objects.link(camera)
camera.location = center + Vector((0, -length * 4, length * .08))
camera.data.type, camera.data.ortho_scale = 'ORTHO', length * 1.10
aim(camera)
scene = bpy.context.scene
scene.camera = camera
scene.render.engine = 'CYCLES'
scene.cycles.samples = 20
scene.world.color = (.3, .3, .3)
scene.render.resolution_x, scene.render.resolution_y = 360, 1600
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(root / 'images/k1-sword-poster.png')
bpy.ops.render.render(write_still=True)
print('Original k1 model rendered; GLB untouched.')
