"""Explicit forged armour, palm and articulated digits for the HVL sword."""
import math
import bpy
import bmesh
from mathutils import Vector


def build_gauntlet():
    parts = []

    def material(name, color, roughness):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        node = mat.node_tree.nodes.get('Principled BSDF')
        node.inputs['Base Color'].default_value = (*color, 1)
        node.inputs['Metallic'].default_value = .98
        node.inputs['Roughness'].default_value = roughness
        node.inputs['Coat Weight'].default_value = .16
        mat.use_backface_culling = True
        return mat

    black = material('Forged black steel / armour', (.045, .052, .061), .25)
    inner = material('Dark recessed steel / joints', (.022, .026, .032), .34)
    edge = material('Honed steel / bevel and joint rims', (.15, .165, .18), .22)
    blade = material('Tempered blade / clean diamond facets', (.14, .16, .18), .19)

    def surface(name, vertices, faces, mat=black, bevel=0, smooth=False):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(vertices, [], faces)
        mesh.update()
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        mesh.materials.append(mat)
        for face in mesh.polygons: face.use_smooth = smooth
        if bevel:
            mod = obj.modifiers.new('Forged edge bevel', 'BEVEL')
            mod.width, mod.segments = bevel, 2
            bpy.context.view_layer.objects.active = obj
            obj.select_set(True)
            bpy.ops.object.modifier_apply(modifier=mod.name)
            obj.select_set(False)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bad = sum(not e.is_manifold for e in bm.edges)
        bm.free()
        if bad: print('PART_TOPOLOGY', name, bad, flush=True)
        parts.append(obj)
        return obj

    def loft(name, rings, cross, mat=black, bevel=0, smooth=False):
        verts = [(cx + x * width, y * depth, z) for z, width, depth, cx in rings for x, y in cross]
        n = len(cross)
        faces = [tuple(reversed(range(n)))]
        for i in range(len(rings) - 1):
            for j in range(n):
                a, b = i * n + j, i * n + (j + 1) % n
                faces.append((a, b, b + n, a + n))
        faces.append(tuple((len(rings) - 1) * n + j for j in range(n)))
        return surface(name, verts, faces, mat, bevel, smooth)

    diamond = [(-.5, 0), (-.43, -.13), (0, -.5), (.43, -.13), (.5, 0), (.43, .13), (0, .5), (-.43, .13)]
    loft('Long tapered diamond blade', [
        (4.8, .002, .002, 0), (4.45, .04, .015, 0), (3.5, .085, .033, 0),
        (2.0, .135, .05, 0), (.5, .21, .075, 0), (-.18, .285, .10, 0),
    ], diamond, blade)

    core = [(-1.30, .23, .16, 0), (-1.55, .36, .24, -.015), (-1.95, .42, .28, -.02),
            (-2.35, .35, .25, 0), (-2.8, .26, .20, -.01), (-3.25, .235, .19, 0), (-3.55, .34, .24, .005)]
    circle = [(math.cos(a * math.tau / 16) * .5, math.sin(a * math.tau / 16) * .5) for a in range(16)]
    loft('Tapered armoured forearm core', core, circle, inner, smooth=True)

    def core_at(z):
        for a, b in zip(core, core[1:]):
            if a[0] >= z >= b[0]:
                t = (z - a[0]) / (b[0] - a[0])
                return tuple(a[i] * (1 - t) + b[i] * t for i in (1, 2, 3))
        return core[-1][1:]

    # Separate shell plates have actual thickness, undercuts and a sharp spine.
    def plate(name, top, bottom, angle_start, angle_end, angular_width):
        verts, faces = [], []
        along, across = 18, 8
        for layer in range(2):
            for i in range(along + 1):
                t = i / along
                z = top * (1 - t) + bottom * t
                w, d, cx = core_at(z)
                wing = .06 + math.sin(math.pi * t) ** .65
                for j in range(across + 1):
                    f = j / across
                    a = angle_start * (1 - t) + angle_end * t + (f - .5) * angular_width * wing
                    lift = .03 + (.045 * (1 - abs(f * 2 - 1)) if layer == 0 else -.018)
                    verts.append((cx + (w * .5 + lift) * math.cos(a), (d * .5 + lift) * math.sin(a), z))
        n = (along + 1) * (across + 1)
        for i in range(along):
            for j in range(across):
                a = i * (across + 1) + j
                q = (a, a + 1, a + across + 2, a + across + 1)
                faces.append(q)
                faces.append(tuple(v + n for v in reversed(q)))
        rim = list(range(across + 1)) + [i * (across + 1) + across for i in range(1, along + 1)] + [along * (across + 1) + j for j in range(across - 1, -1, -1)] + [i * (across + 1) for i in range(along - 1, 0, -1)]
        for a, b in zip(rim, rim[1:] + rim[:1]): faces.append((a, b, b + n, a + n))
        return surface(name, verts, faces, black, .005, True)

    for side, offset in [('front', 0), ('back', math.pi)]:
        plate(f'{side} / tall pointed forearm shield', -1.32, -2.48, -2.3 + offset, -.7 + offset, 1.65)
        plate(f'{side} / overlapping spiral armour middle', -1.82, -2.93, -2.65 + offset, -.65 + offset, 1.35)
        plate(f'{side} / spiral wrist armour', -2.46, -3.52, -2.7 + offset, -1.0 + offset, 1.2)

    box = [(-.35, -.5), (.35, -.5), (.5, -.3), (.5, .3), (.35, .5), (-.35, .5), (-.5, .3), (-.5, -.3)]
    loft('Palm / shaped metacarpal volume', [(-3.48, .31, .25, 0), (-3.7, .51, .30, -.01), (-3.96, .57, .31, 0), (-4.15, .53, .27, .015)], box, black, .018)

    def joint(name, p, width):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1, location=p)
        obj = bpy.context.object
        obj.name = name
        obj.scale = (width * .48, width * .45, width * .42)
        obj.data.materials.append(inner)
        for f in obj.data.polygons: f.use_smooth = True
        parts.append(obj)
        obj.select_set(False)

    def segment(name, start, end, width):
        start, end = Vector(start), Vector(end)
        axis = (end - start).normalized()
        ux = Vector((1, 0, 0))
        ux = (ux - axis * axis.dot(ux)).normalized()
        uy = ux.cross(axis).normalized()
        cross = [(-.45, -.25), (-.32, -.5), (0, -.59), (.32, -.5), (.45, -.25), (.42, .33), (0, .43), (-.42, .33)]
        verts = []
        for t, size in ((.055, .88), (.18, 1.0), (.8, .9), (.96, .63)):
            center = start.lerp(end, t)
            for x, y in cross: verts.append(tuple(center + ux * (x * width * size) + uy * (y * width * size)))
        faces = [tuple(reversed(range(8)))]
        for i in range(3):
            for j in range(8): faces.append((i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j))
        faces.append(tuple(24 + j for j in range(8)))
        surface(name + ' / overlapping phalanx plate', verts, faces, black, .006)
        # A narrow raised joint collar catches a restrained metal highlight.
        center = start.lerp(end, .2)
        collar = []
        for offset in (-.006, .006):
            for x, y in cross: collar.append(tuple(center + axis * offset + ux * (x * width * 1.01) + uy * (y * width * 1.01)))
        collar_faces = [tuple(reversed(range(8))), tuple(8 + j for j in range(8))] + [(j, (j + 1) % 8, (j + 1) % 8 + 8, j + 8) for j in range(8)]
        surface(name + ' / articulated collar', collar, collar_faces, edge, .002)

    fingers = [(-.205, -4.06, (.24, .20, .15), .135, -.035), (-.065, -4.14, (.25, .22, .16), .14, -.01),
               (.09, -4.10, (.24, .20, .14), .13, .018), (.225, -4.00, (.20, .17, .13), .115, .035)]
    for index, (x, z, lengths, width, spread) in enumerate(fingers):
        points = [(x, -.015, z)]
        for i, length in enumerate(lengths):
            points.append((x + spread * (i + 1), (-.035, .015, .11)[i], points[-1][2] - length))
        for i, (a, b) in enumerate(zip(points, points[1:])):
            joint(f'Finger {index + 1} / joint {i + 1}', a, width)
            segment(f'Finger {index + 1} / phalanx {i + 1}', a, b, width * (1 - i * .12))

    thumb = [(-.235, 0, -3.8), (-.37, -.025, -4.02), (-.36, -.09, -4.23), (-.285, -.12, -4.35)]
    for i, (a, b) in enumerate(zip(thumb, thumb[1:])):
        joint(f'Thumb / joint {i + 1}', a, .15)
        segment(f'Thumb / plate {i + 1}', a, b, .16 - i * .018)

    # Pointed metacarpal shells follow the flowing bone/leaf shapes in the ref,
    # instead of straight mechanical bars laid over the palm.
    for i, (x, z, _, width, _) in enumerate(fingers):
        for side in (-1, 1):
            vertices, faces = [], []
            along, across = 12, 4
            for layer in range(2):
                for k in range(along + 1):
                    t = k / along
                    cx = x * (.48 + .52 * t)
                    cz = -3.58 * (1 - t) + (z + .035) * t
                    half = width * (.045 + .48 * math.sin(math.pi * t) ** .7)
                    for j in range(across + 1):
                        f = j / across * 2 - 1
                        y = side * (.16 + .025 * math.sin(math.pi * t) + (.026 * (1 - abs(f)) if layer == 0 else -.006))
                        vertices.append((cx + f * half, y, cz))
            n = (along + 1) * (across + 1)
            for k in range(along):
                for j in range(across):
                    a = k * (across + 1) + j
                    q = (a, a + 1, a + across + 2, a + across + 1)
                    faces.extend([q, tuple(v + n for v in reversed(q))])
            rim = list(range(across + 1)) + [k * (across + 1) + across for k in range(1, along + 1)] + [along * (across + 1) + j for j in range(across - 1, -1, -1)] + [k * (across + 1) for k in range(along - 1, 0, -1)]
            for a, b in zip(rim, rim[1:] + rim[:1]): faces.append((a, b, b + n, a + n))
            surface(f'Hand {side} / pointed metacarpal shell {i + 1}', vertices, faces, black, .003, True)
    for side in (-1, 1):
        for z in (-3.78, -4.02):
            x = side * .27
            vertices = [(x, -.07, z + .045), (x, .07, z + .045), (x, .07, z - .045), (x, -.07, z - .045), (x + side * .095, 0, z - .025)]
            surface('Gauntlet / small lateral armour point', vertices, [(0, 3, 2, 1), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], black)
    return parts
