"""Essai Blender : un téléphone générique, en 3D, prêt à tourner sur lui-même.

Lancer depuis PowerShell :
  & "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b --factory-startup -P telephone.py -- <dossier_de_sortie>

Produit dans le dossier : telephone.blend (scène modifiable) et apercu.png (image 1).
Unités : 1 unité = 1 cm. Le téléphone mesure 7,1 × 14,7 × 0,8.
"""

import math
import os
import sys

import bmesh
import bpy

OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else os.path.dirname(__file__)

# --- Réglages modifiables -------------------------------------------------
W, H, D = 7.1, 14.7, 0.8          # largeur, hauteur, épaisseur
CORNER = 0.95                      # rayon des coins
FPS, FRAMES = 30, 150              # 5 s pour un tour complet
START_ANGLE = -25                  # angle de départ (degrés), vue de trois quarts
HEURE, DATE = "10:24", "Dimanche 20 décembre"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection


# --- Matériaux --------------------------------------------------------------
def set_input(node, names, value):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = value
            return


def material(name, color, metallic=0.0, rough=0.5, coat=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if b is None:
        b = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None) or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(b.outputs[0], out.inputs[0])
    set_input(b, ["Base Color"], (*color, 1))
    set_input(b, ["Metallic"], metallic)
    set_input(b, ["Roughness"], rough)
    set_input(b, ["Coat Weight", "Coat"], coat)
    if emit:
        set_input(b, ["Emission Color", "Emission"], (*emit, 1))
        set_input(b, ["Emission Strength"], strength)
    return m, b


M_FRAME, _ = material("Cadre metal", (0.42, 0.43, 0.45), metallic=1.0, rough=0.28)
M_BACK, _ = material("Dos verre", (0.025, 0.045, 0.085), rough=0.32, coat=0.6)
M_BLACK, _ = material("Verre noir", (0.004, 0.004, 0.005), rough=0.06, coat=1.0)
M_LENS, _ = material("Lentille", (0.01, 0.012, 0.02), rough=0.04, coat=1.0)
M_TEXT, _ = material("Texte ecran", (1, 1, 1), emit=(1, 1, 1), strength=3.0)
M_FLASH, _ = material("Flash", (0.9, 0.85, 0.7), rough=0.3, emit=(1, 0.9, 0.7), strength=0.4)

# Écran : fond d'écran en dégradé, émissif, sous une vitre brillante.
M_SCREEN, b = material("Ecran", (0, 0, 0), rough=0.07, coat=1.0)
nt = M_SCREEN.node_tree
tc = nt.nodes.new("ShaderNodeTexCoord")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
mix = nt.nodes.new("ShaderNodeMath")
mix.operation = "MULTIPLY_ADD"
mix.inputs[1].default_value = 0.85
ramp = nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Generated"], sep.inputs[0])
nt.links.new(sep.outputs["Y"], mix.inputs[0])
xs = nt.nodes.new("ShaderNodeMath")
xs.operation = "MULTIPLY"
xs.inputs[1].default_value = 0.15
nt.links.new(sep.outputs["X"], xs.inputs[0])
nt.links.new(xs.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], ramp.inputs["Fac"])
els = ramp.color_ramp.elements
els[0].position, els[0].color = 0.0, (0.005, 0.012, 0.03, 1)
els[1].position, els[1].color = 1.0, (0.20, 0.95, 0.70, 1)
mid = els.new(0.55)
mid.color = (0.015, 0.20, 0.24, 1)
emit_in = "Emission Color" if "Emission Color" in b.inputs else "Emission"
nt.links.new(ramp.outputs["Color"], b.inputs[emit_in])
set_input(b, ["Emission Strength"], 1.0)


# --- Géométrie --------------------------------------------------------------
root = bpy.data.objects.new("Telephone", None)
col.objects.link(root)


def finish(name, bm, mat, loc, sharp_deg=40):
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        if e.is_manifold and e.calc_face_angle(0) > math.radians(sharp_deg):
            e.smooth = False
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    ob.location = loc
    ob.parent = root
    me.materials.append(mat)
    wn = ob.modifiers.new("Normales", "WEIGHTED_NORMAL")
    wn.keep_sharp = True
    return ob


def slab(name, w, h, d, r, edge, mat, loc, seg=16, edge_seg=4):
    """Pavé aux coins arrondis (rayon r) et aux arêtes adoucies (edge)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= w
        v.co.y *= h
        v.co.z *= d
    if r > 0:
        vert = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 1e-6]
        bmesh.ops.bevel(bm, geom=vert, offset=r, offset_type="OFFSET", segments=seg,
                        profile=0.5, affect="EDGES", clamp_overlap=True)
    if edge > 0:
        caps = [e for e in bm.edges
                if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6 and abs(abs(e.verts[0].co.z) - d / 2) < 1e-6]
        bmesh.ops.bevel(bm, geom=caps, offset=edge, offset_type="OFFSET", segments=edge_seg,
                        profile=0.5, affect="EDGES", clamp_overlap=True)
    return finish(name, bm, mat, loc)


def disc(name, radius, depth, mat, loc):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=64,
                         radius1=radius, radius2=radius, depth=depth)
    return finish(name, bm, mat, loc, sharp_deg=30)


hz = D / 2
# Corps (cadre métal), face avant vers +Z, haut vers +Y.
slab("Corps", W, H, D, CORNER, 0.16, M_FRAME, (0, 0, 0))
# Vitre avant noire puis écran allumé.
slab("Vitre avant", W - 0.14, H - 0.14, 0.04, CORNER - 0.07, 0.015, M_BLACK, (0, 0, hz + 0.01))
slab("Ecran", W - 0.62, H - 0.62, 0.01, CORNER - 0.3, 0, M_SCREEN, (0, 0, hz + 0.034))
slab("Encoche", 1.9, 0.56, 0.01, 0.27, 0, M_BLACK, (0, H / 2 - 1.05, hz + 0.042))
# Dos en verre.
slab("Dos", W - 0.14, H - 0.14, 0.04, CORNER - 0.07, 0.015, M_BACK, (0, 0, -hz - 0.01))
# Bloc photo vertical et deux objectifs.
bx, by = W / 2 - 1.35, H / 2 - 2.25
slab("Bloc photo", 1.7, 3.5, 0.16, 0.8, 0.05, M_BACK, (bx, by, -hz - 0.08))
for i, dy in enumerate((0.85, -0.85)):
    disc(f"Bague {i + 1}", 0.62, 0.14, M_FRAME, (bx, by + dy, -hz - 0.2))
    disc(f"Objectif {i + 1}", 0.46, 0.05, M_LENS, (bx, by + dy, -hz - 0.27))
disc("Flash", 0.17, 0.04, M_FLASH, (bx - 1.25, by + 0.85, -hz - 0.04))
# Boutons latéraux.
slab("Bouton marche", 0.22, 1.7, 0.3, 0.1, 0.03, M_FRAME, (W / 2 + 0.05, 2.4, 0), seg=6, edge_seg=2)
slab("Volume +", 0.22, 1.15, 0.3, 0.1, 0.03, M_FRAME, (-W / 2 - 0.05, 3.7, 0), seg=6, edge_seg=2)
slab("Volume -", 0.22, 1.15, 0.3, 0.1, 0.03, M_FRAME, (-W / 2 - 0.05, 2.25, 0), seg=6, edge_seg=2)


# Textes de l'écran (restent modifiables dans Blender).
def font(path):
    try:
        return bpy.data.fonts.load(path)
    except Exception:
        return None


def label(name, body, size, y, fnt):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    if fnt:
        cu.font = fnt
    cu.materials.append(M_TEXT)
    ob = bpy.data.objects.new(name, cu)
    col.objects.link(ob)
    ob.location = (0, y, hz + 0.044)
    ob.parent = root
    return ob


label("Date", DATE, 0.42, H / 2 - 2.4, font("C:/Windows/Fonts/seguisb.ttf"))
label("Heure", HEURE, 2.1, H / 2 - 3.9, font("C:/Windows/Fonts/segoeuil.ttf"))


# --- Animation : un tour complet, vitesse constante --------------------------
try:
    bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
except Exception:
    pass
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 1, FRAMES
root.rotation_euler = (math.radians(90), 0, math.radians(START_ANGLE))
root.keyframe_insert("rotation_euler", index=2, frame=1)
root.rotation_euler[2] = math.radians(START_ANGLE + 360)
root.keyframe_insert("rotation_euler", index=2, frame=FRAMES + 1)

# --- Lumière, caméra, monde --------------------------------------------------
target = bpy.data.objects.new("Cible", None)
col.objects.link(target)


def look_at(ob):
    c = ob.constraints.new("TRACK_TO")
    c.target = target
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"


def area(name, loc, energy, size, color=(1, 1, 1)):
    li = bpy.data.lights.new(name, "AREA")
    li.energy, li.size, li.color = energy, size, color
    ob = bpy.data.objects.new(name, li)
    col.objects.link(ob)
    ob.location = loc
    look_at(ob)


area("Cle", (-12, -15, 10), 9000, 9)
area("Contre gauche", (-14, 12, 5), 14000, 5, (0.75, 1.0, 0.9))
area("Contre droite", (14, 10, 9), 14000, 5)
area("Debouchage", (16, -12, -3), 2500, 10)

cam_data = bpy.data.cameras.new("Camera")
cam_data.lens = 70
cam = bpy.data.objects.new("Camera", cam_data)
col.objects.link(cam)
cam.location = (0, -70, 7)
look_at(cam)
scene.camera = cam

world = bpy.data.worlds.new("Studio")
try:
    world.use_nodes = True
except Exception:
    pass
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0.16, 0.17, 0.19, 1)
bg.inputs["Strength"].default_value = 0.35
scene.world = world

# --- Rendu -------------------------------------------------------------------
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = eng
        break
    except TypeError:
        continue
scene.eevee.taa_render_samples = 64
for attr in ("use_raytracing", "use_gtao"):
    if hasattr(scene.eevee, attr):
        setattr(scene.eevee, attr, True)
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"

# Ouvrir le fichier en vue caméra, avec la vraie lumière de la scène.
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type == "VIEW_3D":
            for sp in a.spaces:
                if sp.type == "VIEW_3D":
                    sp.shading.type = "MATERIAL"
                    sp.shading.use_scene_lights = True
                    sp.shading.use_scene_world = True
                    sp.region_3d.view_perspective = "CAMERA"

scene.frame_set(1)
scene.render.filepath = os.path.join(OUT, "apercu.png")
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "telephone.blend"))
print("TELEPHONE_OK")
