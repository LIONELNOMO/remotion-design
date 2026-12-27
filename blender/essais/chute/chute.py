"""Essai Blender : le téléphone tombe au ralenti, l'écran se fissure, des éclats de verre jaillissent.

6 s, 30 i/s, 1280×720. 1 unité = 1 cm, gravité 981 cm/s².

Construire la scène et rendre des images de contrôle :
  & "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b --factory-startup -P chute.py -- <dossier> [sim|apercus]
    sim      : simulation + chute.blend seulement
    apercus  : idem + images de contrôle dans <dossier>/apercus (par défaut)
Rendre le film :
  & "...\\blender.exe" -b <dossier>\\chute.blend -a      (images dans <dossier>/rendu/)
"""

import math
import os
import random
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Quaternion, Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0]) if argv else os.path.dirname(os.path.abspath(__file__))
MODE = argv[1] if len(argv) > 1 else "apercus"

# --- Réglages modifiables ----------------------------------------------------
FPS, FRAMES = 30, 180          # 6 s
TS = 0.35                      # ralenti de la physique (0.35 = presque 3 fois plus lent)
IMPACT = 40                    # image visée pour le premier choc (1,3 s)
G = 981.0
W, H, D = 7.1, 14.7, 0.8       # téléphone
CORNER = 0.95
SW, SH = W - 0.62, H - 0.62    # dalle de l'écran
N_ESSAIS = 40                  # chutes simulées pour choisir la plus lisible
N_ECLATS = 42                  # éclats de verre
SEED = 11
HEURE, DATE = "10:24", "Dimanche 20 décembre"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 1, FRAMES
try:
    bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
except Exception:
    pass


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def smoother(x):
    x = clamp(x)
    return x * x * x * (x * (x * 6 - 15) + 10)


# =============================================================================
# 1. Physique : on simule plusieurs chutes et on garde la plus lisible
# =============================================================================
CORNERS = [Vector((sx * W / 2, sy * H / 2, sz * D / 2)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]


def box(name, sx, sy, sz):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    return ob


def add_body(ob, kind, **kw):
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob],
                                   selected_editable_objects=[ob]):
        bpy.ops.rigidbody.object_add(type=kind)
    ob.select_set(False)
    for k, v in kw.items():
        setattr(ob.rigid_body, k, v)


bpy.ops.rigidbody.world_add()
rbw = scene.rigidbody_world
rbw.time_scale = TS
if hasattr(rbw, "substeps_per_frame"):
    rbw.substeps_per_frame = 40
rbw.solver_iterations = 40
rbw.use_split_impulse = True
rbw.point_cache.frame_start, rbw.point_cache.frame_end = 1, FRAMES
scene.gravity = (0, 0, -G)

collider = box("Sol collision", 3000, 3000, 20)
collider.location = (0, 0, -10)
add_body(collider, "PASSIVE", collision_shape="BOX", friction=0.7, restitution=0.6)

K = 4  # images où la chute est imposée (pour donner la rotation de départ)


def pose(p, f):
    t = TS * (f - 1) / FPS
    q = Quaternion(p["axis"], p["w"] * t) @ p["q0"]
    c = p["c0"] + p["v"] * t + Vector((0, 0, -0.5 * G * t * t))
    return c, q


def candidate(rng):
    # On choisit l'orientation au moment du choc (penchée de 35 à 65°, écran vers le haut)
    # puis on remonte le temps pour trouver l'orientation de départ.
    t = TS * (IMPACT - 1) / FPS
    h = rng.uniform(0, 2 * math.pi)
    tilt = Quaternion(Vector((math.cos(h), math.sin(h), 0)), math.radians(rng.uniform(35, 65)))
    q_imp = tilt @ Quaternion(Vector((0, 0, 1)), math.radians(rng.uniform(-40, 40)))
    axis = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized()
    w = rng.uniform(1.5, 3.0)
    p = dict(
        q0=Quaternion(axis, -w * t) @ q_imp,
        axis=axis,
        w=w,
        v=Vector((rng.uniform(-15, 15), rng.uniform(-15, 15), 0)),
        c0=Vector(),
    )
    _, q = pose(p, IMPACT)
    low = min((q @ c).z for c in CORNERS)
    p["c0"] = Vector((-p["v"].x * t, -p["v"].y * t, -low + 0.5 * G * t * t))
    return p


def simulate(p):
    ob = box("Proxy", W, H, D)
    ob.rotation_mode = "QUATERNION"
    add_body(ob, "ACTIVE", collision_shape="BOX", mass=0.2, friction=0.5, restitution=0.65,
             linear_damping=0.04, angular_damping=0.3)
    for f in range(1, K + 2):
        c, q = pose(p, f)
        ob.location, ob.rotation_quaternion = c, q
        ob.keyframe_insert("location", frame=f)
        ob.keyframe_insert("rotation_quaternion", frame=f)
        ob.rigid_body.kinematic = f <= K
        ob.keyframe_insert("rigid_body.kinematic", frame=f)
    rbw.time_scale = TS                       # force la remise à zéro du cache
    rbw.point_cache.frame_end = FRAMES
    mats = []
    for f in range(1, FRAMES + 1):
        scene.frame_set(f)
        mats.append(ob.matrix_world.copy())
    act = ob.animation_data.action if ob.animation_data else None
    me = ob.data
    bpy.data.objects.remove(ob)
    bpy.data.meshes.remove(me)
    if act:
        bpy.data.actions.remove(act)
    return mats


def lowest(m):
    return min((m @ c).z for c in CORNERS)


def metrics(p, mats):
    lows = [lowest(m) for m in mats]
    fi = next((i + 1 for i, z in enumerate(lows) if z < 0.15), None)
    if fi is None:
        return None
    gap = math.degrees(math.acos(clamp(mats[fi - 1].col[2].xyz.normalized().z, -1, 1)))  # inclinaison au choc
    settle = fi
    for i in range(FRAMES - 1, fi, -1):
        a, b = mats[i], mats[i - 1]
        mv = (a.translation - b.translation).length + 5 * a.to_quaternion().rotation_difference(b.to_quaternion()).angle
        if mv > 0.03:
            settle = i + 1
            break
    # rebonds : retours au sol après avoir décollé
    bounces, air, up = [fi], 0.0, False
    for f in range(fi + 1, FRAMES + 1):
        z = lows[f - 1]
        if z > 0.6:
            up = True
            air = max(air, z)
        elif up and z < 0.15:
            bounces.append(f)
            up = False
    last = mats[-1]
    nz = last.col[2].xyz.normalized().z
    top = last.col[1].xyz.copy()
    top.z = 0
    top.normalize()
    top_ang = math.degrees(math.acos(clamp(top.y, -1, 1)))
    dist = last.translation.xy.length
    # contrôle : la rotation imposée continue-t-elle après la libération ?
    spin = mats[K + 2].to_quaternion().rotation_difference(mats[K + 1].to_quaternion()).angle
    expected = p["w"] * TS / FPS
    score = (abs(fi - IMPACT) * 3 + dist * 0.5 + top_ang * 0.06 + max(0, settle - 110) * 0.3
             - min(air, 8) * 2 - min(gap, 60) * 0.1)
    if nz < 0.97 or settle > 150 or air < 1.0:
        score += 1000
    return dict(fi=fi, gap=gap, settle=settle, bounces=bounces, air=air, nz=nz, top=top_ang,
                dist=dist, spin=spin / max(expected, 1e-6), score=score)


rng = random.Random(SEED)
best = None
for n in range(N_ESSAIS):
    p = candidate(rng)
    mats = simulate(p)
    m = metrics(p, mats)
    if m is None:
        print(f"ESSAI {n:2d} pas de choc")
        continue
    print(f"ESSAI {n:2d} choc={m['fi']} incl={m['gap']:.0f} arret={m['settle']} rebonds={m['bounces'][:4]} "
          f"envol={m['air']:.1f} face={m['nz']:.2f} cap={m['top']:.0f} dist={m['dist']:.1f} "
          f"rotation_gardee={m['spin']:.2f} score={m['score']:.1f}")
    if best is None or m["score"] < best[1]["score"]:
        best = (p, m, mats)

p, info, mats = best
print("CHOIX", info)
bpy.ops.rigidbody.world_remove()
me = collider.data
bpy.data.objects.remove(collider)
bpy.data.meshes.remove(me)

FI = info["fi"]
SETTLE = info["settle"]
m_imp = mats[FI - 1]
c_world = min((m_imp @ c for c in CORNERS), key=lambda v: v.z)
c_local = min(CORNERS, key=lambda c: (m_imp @ c).z)
IMPACT_POINT = Vector((c_world.x, c_world.y, 0))
OU = clamp(0.5 + c_local.x / SW, 0.03, 0.97)
OV = clamp(0.5 + c_local.y / SH, 0.03, 0.97)


# =============================================================================
# 2. Fissures : image dessinée depuis le coin qui touche le sol
# =============================================================================
def draw_cracks(path, ou, ov, seed):
    wp = 900
    hp = int(round(wp * SH / SW))
    img = np.zeros((hp, wp), np.float32)
    r = random.Random(seed)
    ox, oy = ou * wp, ov * hp
    diag = math.hypot(wp, hp)

    def seg(x0, y0, x1, y1, w, a):
        rad = w / 2 + 1.5
        xa, xb = int(max(0, math.floor(min(x0, x1) - rad))), int(min(wp - 1, math.ceil(max(x0, x1) + rad)))
        ya, yb = int(max(0, math.floor(min(y0, y1) - rad))), int(min(hp - 1, math.ceil(max(y0, y1) + rad)))
        if xa > xb or ya > yb:
            return
        ys, xs = np.mgrid[ya:yb + 1, xa:xb + 1].astype(np.float32) + 0.5
        dx, dy = x1 - x0, y1 - y0
        t = np.clip(((xs - x0) * dx + (ys - y0) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
        d = np.hypot(xs - (x0 + t * dx), ys - (y0 + t * dy))
        sub = img[ya:yb + 1, xa:xb + 1]
        np.maximum(sub, np.clip(w / 2 + 0.5 - d, 0, 1) * a, out=sub)

    def walk(x, y, a, length, w0, depth):
        pts, s = [(x, y)], 0.0
        while s < length:
            step = r.uniform(10, 26)
            a += r.gauss(0, 0.05) + (r.choice((-1, 1)) * r.uniform(0.25, 0.5) if r.random() < 0.08 else 0)
            nx, ny = x + math.cos(a) * step, y + math.sin(a) * step
            k = s / length
            seg(x, y, nx, ny, w0 * (1 - 0.75 * k) + 0.5, 1.0 - 0.5 * k)
            x, y, s = nx, ny, s + step
            pts.append((x, y))
            if not (-20 <= x <= wp + 20 and -20 <= y <= hp + 20):
                break
            if depth < 2 and r.random() < 0.05:
                walk(x, y, a + r.choice((-1, 1)) * r.uniform(0.35, 0.8), (length - s) * r.uniform(0.3, 0.7),
                     w0 * 0.6, depth + 1)
        return pts

    base = math.atan2(hp / 2 - oy, wp / 2 - ox)
    rays = []
    n = 16
    for i in range(n):
        a = base + (i / (n - 1) - 0.5) * 2.4 + r.uniform(-0.08, 0.08)
        rays.append(walk(ox, oy, a, diag * r.uniform(0.3, 1.05), 3.4, 0))
    for ring in (0.035, 0.08, 0.15, 0.25, 0.38):
        R, prev = ring * diag, None
        for pts in rays:
            q = min(pts, key=lambda pt: abs(math.hypot(pt[0] - ox, pt[1] - oy) - R))
            if abs(math.hypot(q[0] - ox, q[1] - oy) - R) > 12:
                prev = None
                continue
            if prev and r.random() < 0.8:
                mx = (prev[0] + q[0]) / 2 + r.uniform(-6, 6)
                my = (prev[1] + q[1]) / 2 + r.uniform(-6, 6)
                w = 2.2 if ring < 0.1 else 1.6
                seg(prev[0], prev[1], mx, my, w, 0.85)
                seg(mx, my, q[0], q[1], w, 0.85)
            prev = q
    for _ in range(90):
        rr, a = abs(r.gauss(0, 0.03 * diag)), r.uniform(0, 2 * math.pi)
        x, y = ox + math.cos(a) * rr, oy + math.sin(a) * rr
        b, ln = r.uniform(0, 2 * math.pi), r.uniform(4, 16)
        seg(x, y, x + math.cos(b) * ln, y + math.sin(b) * ln, 1.0, 0.9)

    tmp = bpy.data.images.new("fissures_tmp", wp, hp, alpha=False)
    tmp.colorspace_settings.name = "Non-Color"
    rgba = np.repeat(img.ravel()[:, None], 4, axis=1)
    rgba[:, 3] = 1
    tmp.pixels.foreach_set(rgba.ravel())
    tmp.filepath_raw = path
    tmp.file_format = "PNG"
    tmp.save()
    bpy.data.images.remove(tmp)
    im = bpy.data.images.load(path)
    im.colorspace_settings.name = "Non-Color"
    return im


CRACK_IMG = draw_cracks(os.path.join(OUT, "fissures.png"), OU, OV, SEED + 2)


# =============================================================================
# 3. Matériaux
# =============================================================================
def set_input(node, names, value):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = value
            return


def material(name, color, metallic=0.0, rough=0.5, coat=0.0, emit=None, strength=0.0, ior=None):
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
    if ior:
        set_input(b, ["IOR"], ior)
    if emit:
        set_input(b, ["Emission Color", "Emission"], (*emit, 1))
        set_input(b, ["Emission Strength"], strength)
    return m, b


class Graph:
    """Petites aides pour écrire des nœuds de shader lisiblement."""

    def __init__(self, mat):
        self.nt = mat.node_tree

    def _feed(self, node, i, v):
        if v is None:
            return
        if isinstance(v, (int, float, tuple)):
            node.inputs[i].default_value = v
        else:
            self.nt.links.new(v, node.inputs[i])

    def math(self, op, a=None, b=None, c=None):
        n = self.nt.nodes.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b, c)):
            self._feed(n, i, v)
        return n.outputs[0]

    def vec(self, op, a, b=None, scale=None):
        n = self.nt.nodes.new("ShaderNodeVectorMath")
        n.operation = op
        self._feed(n, 0, a)
        self._feed(n, 1, b)
        if scale is not None:
            self._feed(n, list(n.inputs).index(n.inputs["Scale"]), scale)
        return n.outputs["Value"] if op == "LENGTH" else n.outputs[0]

    def map(self, v, a, b, c, d):
        n = self.nt.nodes.new("ShaderNodeMapRange")
        for i, x in enumerate((v, a, b, c, d)):
            self._feed(n, i, x)
        return n.outputs[0]

    def value(self, name, v):
        n = self.nt.nodes.new("ShaderNodeValue")
        n.name = n.label = name
        n.outputs[0].default_value = v
        return n.outputs[0]

    def noise(self, vector, scale, detail=2.0):
        n = self.nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        self.nt.links.new(vector, n.inputs["Vector"])
        return n.outputs["Fac"]

    def link(self, a, b):
        self.nt.links.new(a, b)


def emit_socket(b):
    return b.inputs["Emission Color"] if "Emission Color" in b.inputs else b.inputs["Emission"]


M_FRAME, _ = material("Cadre metal", (0.42, 0.43, 0.45), metallic=1.0, rough=0.28)
M_BACK, _ = material("Dos verre", (0.025, 0.045, 0.085), rough=0.32, coat=0.6)
M_BLACK, _ = material("Verre noir", (0.004, 0.004, 0.005), rough=0.06, coat=1.0)
M_LENS, _ = material("Lentille", (0.01, 0.012, 0.02), rough=0.04, coat=1.0)
M_TEXT, B_TEXT = material("Texte ecran", (1, 1, 1), emit=(1, 1, 1), strength=3.0)
M_FLASH, _ = material("Flash", (0.9, 0.85, 0.7), rough=0.3, emit=(1, 0.9, 0.7), strength=0.4)
M_SHARD, _ = material("Eclat verre", (0.02, 0.03, 0.035), rough=0.03, coat=1.0, ior=1.9)
M_SHARD_LIT, _ = material("Eclat ecran", (0.02, 0.05, 0.05), rough=0.03, coat=1.0, ior=1.9,
                          emit=(0.1, 0.7, 0.55), strength=0.8)

# Écran : dégradé émissif + fissures qui se propagent + tache d'encre + lignes de pixels morts.
M_SCREEN, B_SCREEN = material("Ecran", (0, 0, 0), rough=0.07, coat=1.0)
g = Graph(M_SCREEN)
tc = M_SCREEN.node_tree.nodes.new("ShaderNodeTexCoord")
sep = M_SCREEN.node_tree.nodes.new("ShaderNodeSeparateXYZ")
g.link(tc.outputs["Generated"], sep.inputs[0])
u, v = sep.outputs["X"], sep.outputs["Y"]
ramp = M_SCREEN.node_tree.nodes.new("ShaderNodeValToRGB")
g.link(g.math("MULTIPLY_ADD", v, 0.85, g.math("MULTIPLY", u, 0.15)), ramp.inputs["Fac"])
els = ramp.color_ramp.elements
els[0].position, els[0].color = 0.0, (0.005, 0.012, 0.03, 1)
els[1].position, els[1].color = 1.0, (0.20, 0.95, 0.70, 1)
els.new(0.55).color = (0.015, 0.20, 0.24, 1)
wall = ramp.outputs["Color"]

du = g.math("MULTIPLY", g.math("SUBTRACT", u, OU), SW / SH)
dv = g.math("SUBTRACT", v, OV)
dist = g.math("SQRT", g.math("ADD", g.math("MULTIPLY", du, du), g.math("MULTIPLY", dv, dv)))
PROP = g.value("Propagation", 0.0)
reveal = g.map(dist, g.math("SUBTRACT", PROP, 0.06), PROP, 1.0, 0.0)
tex = M_SCREEN.node_tree.nodes.new("ShaderNodeTexImage")
tex.image = CRACK_IMG
tex.extension = "CLIP"
g.link(tc.outputs["Generated"], tex.inputs["Vector"])
crack = g.math("MULTIPLY", tex.outputs["Color"], reveal)

TACHE = g.value("Tache", 0.0)
dn = g.math("MULTIPLY_ADD", g.noise(tc.outputs["Generated"], 9.0), 0.12, dist)
blot = g.math("MULTIPLY", g.map(dn, 0.10, 0.24, 1.0, 0.0), TACHE)

lines = None
for pos, w, c in ((0.27, 0.0035, (0.1, 1.0, 0.35)), (0.58, 0.002, (1.0, 0.15, 0.85)),
                  (0.61, 0.0015, (1.0, 1.0, 1.0)), (0.80, 0.004, (0.2, 0.6, 1.0))):
    one = g.vec("SCALE", c, scale=g.math("COMPARE", u, pos, w))
    lines = one if lines is None else g.vec("ADD", lines, one)
LIGNES = g.value("Lignes", 0.0)
alive = g.math("SUBTRACT", 1.0, blot)
lines = g.vec("SCALE", lines, scale=g.math("MULTIPLY", LIGNES, alive))

k = g.math("MULTIPLY", alive, g.math("MULTIPLY_ADD", crack, -0.55, 1.0))
glow = g.vec("SCALE", (0.8, 0.92, 1.0), scale=g.math("MULTIPLY", crack, 0.6))
g.link(g.vec("ADD", g.vec("ADD", g.vec("SCALE", wall, scale=k), lines), glow), emit_socket(B_SCREEN))
LUM = g.value("Luminosite", 1.0)
g.link(LUM, B_SCREEN.inputs["Emission Strength"])
rough = g.math("MULTIPLY_ADD", crack, 0.5, 0.07)
g.link(rough, B_SCREEN.inputs["Roughness"])
if "Coat Roughness" in B_SCREEN.inputs:
    g.link(rough, B_SCREEN.inputs["Coat Roughness"])
bump = M_SCREEN.node_tree.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.6
if "Distance" in bump.inputs:
    bump.inputs["Distance"].default_value = 0.03
g.link(crack, bump.inputs["Height"])
g.link(bump.outputs["Normal"], B_SCREEN.inputs["Normal"])
if "Coat Normal" in B_SCREEN.inputs:
    g.link(bump.outputs["Normal"], B_SCREEN.inputs["Coat Normal"])


def keys(sock, pairs):
    for f, val in sorted(dict(pairs).items()):
        if 1 <= f <= FRAMES:
            sock.default_value = val
            sock.keyframe_insert("default_value", frame=f)


flick = [(1, 1.0), (FI - 1, 1.0), (FI, 2.6), (FI + 1, 0.15), (FI + 2, 1.6), (FI + 3, 0.0), (FI + 4, 0.0),
         (FI + 5, 1.3), (FI + 7, 0.45), (FI + 8, 1.1), (FI + 10, 0.9), (FI + 70, 0.9), (FI + 71, 0.25),
         (FI + 72, 1.0), (FI + 73, 0.9)]
keys(LUM.node.outputs[0], flick)
keys(B_TEXT.inputs["Emission Strength"], [(f, 3 * x) for f, x in flick])
keys(PROP.node.outputs[0], [(1, 0.0), (FI - 1, 0.0), (FI, 0.3), (FI + 1, 0.7), (FI + 3, 1.6)])
keys(TACHE.node.outputs[0], [(1, 0.0), (FI, 0.0), (FI + 1, 0.7), (FI + 4, 1.0)])
keys(LIGNES.node.outputs[0], [(1, 0.0), (FI + 1, 0.0), (FI + 2, 1.0), (FI + 3, 0.2), (FI + 5, 1.0),
                              (FI + 7, 0.5), (FI + 9, 1.0)])


# =============================================================================
# 4. Téléphone (même modèle que l'essai précédent) piloté par la simulation
# =============================================================================
root = bpy.data.objects.new("Telephone", None)
col.objects.link(root)


def finish(name, bm, mat, loc, sharp_deg=40, parent=root, smooth_shade=True):
    for f in bm.faces:
        f.smooth = smooth_shade
    if smooth_shade:
        for e in bm.edges:
            if e.is_manifold and e.calc_face_angle(0) > math.radians(sharp_deg):
                e.smooth = False
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    ob.location = loc
    ob.parent = parent
    me.materials.append(mat)
    if smooth_shade:
        ob.modifiers.new("Normales", "WEIGHTED_NORMAL").keep_sharp = True
    return ob


def slab(name, w, h, d, r, edge, mat, loc, seg=16, edge_seg=4):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for vv in bm.verts:
        vv.co.x *= w
        vv.co.y *= h
        vv.co.z *= d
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
slab("Corps", W, H, D, CORNER, 0.16, M_FRAME, (0, 0, 0))
slab("Vitre avant", W - 0.14, H - 0.14, 0.04, CORNER - 0.07, 0.015, M_BLACK, (0, 0, hz + 0.01))
slab("Ecran", SW, SH, 0.01, CORNER - 0.3, 0, M_SCREEN, (0, 0, hz + 0.034))
slab("Encoche", 1.9, 0.56, 0.01, 0.27, 0, M_BLACK, (0, H / 2 - 1.05, hz + 0.042))
slab("Dos", W - 0.14, H - 0.14, 0.04, CORNER - 0.07, 0.015, M_BACK, (0, 0, -hz - 0.01))
bx, by = W / 2 - 1.35, H / 2 - 2.25
slab("Bloc photo", 1.7, 3.5, 0.16, 0.8, 0.05, M_BACK, (bx, by, -hz - 0.08))
for i, dy in enumerate((0.85, -0.85)):
    disc(f"Bague {i + 1}", 0.62, 0.14, M_FRAME, (bx, by + dy, -hz - 0.2))
    disc(f"Objectif {i + 1}", 0.46, 0.05, M_LENS, (bx, by + dy, -hz - 0.27))
disc("Flash", 0.17, 0.04, M_FLASH, (bx - 1.25, by + 0.85, -hz - 0.04))
slab("Bouton marche", 0.22, 1.7, 0.3, 0.1, 0.03, M_FRAME, (W / 2 + 0.03, 2.4, 0), seg=6, edge_seg=2)
slab("Volume +", 0.22, 1.15, 0.3, 0.1, 0.03, M_FRAME, (-W / 2 - 0.03, 3.7, 0), seg=6, edge_seg=2)
slab("Volume -", 0.22, 1.15, 0.3, 0.1, 0.03, M_FRAME, (-W / 2 - 0.03, 2.25, 0), seg=6, edge_seg=2)


def font(path):
    try:
        return bpy.data.fonts.load(path)
    except Exception:
        return None


def label(name, body, size, y, fnt):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body, cu.size = body, size
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    if fnt:
        cu.font = fnt
    cu.materials.append(M_TEXT)
    ob = bpy.data.objects.new(name, cu)
    col.objects.link(ob)
    ob.location = (0, y, hz + 0.044)
    ob.parent = root


label("Date", DATE, 0.42, H / 2 - 2.4, font("C:/Windows/Fonts/seguisb.ttf"))
label("Heure", HEURE, 2.1, H / 2 - 3.9, font("C:/Windows/Fonts/segoeuil.ttf"))

root.rotation_mode = "QUATERNION"
prev = None
for f, m in enumerate(mats, 1):
    loc, q, _ = m.decompose()
    if prev is not None and prev.dot(q) < 0:
        q.negate()
    root.location, root.rotation_quaternion = loc, q
    root.keyframe_insert("location", frame=f)
    root.keyframe_insert("rotation_quaternion", frame=f)
    prev = q


# =============================================================================
# 5. Éclats de verre : trajectoires calculées (gravité, rebonds, glissade)
# =============================================================================
def shard_mesh(r, size, name):
    n = r.choice((3, 3, 4, 4, 5))
    angs = sorted(r.uniform(0, 2 * math.pi) for _ in range(n))
    pts = [(math.cos(a) * size * r.uniform(0.5, 1), math.sin(a) * size * r.uniform(0.3, 1)) for a in angs]
    t = 0.035
    bm = bmesh.new()
    bot = [bm.verts.new((x, y, -t / 2)) for x, y in pts]
    top = [bm.verts.new((x, y, t / 2)) for x, y in pts]
    bm.faces.new(top)
    bm.faces.new(list(reversed(bot)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


shards = bpy.data.objects.new("Eclats", None)
col.objects.link(shards)
r = random.Random(SEED + 1)
center_imp = m_imp.translation
out_dir = Vector((IMPACT_POINT.x - center_imp.x, IMPACT_POINT.y - center_imp.y, 0))
out_dir = out_dir.normalized() if out_dir.length > 1e-4 else Vector((1, 0, 0))
base_ang = math.atan2(out_dir.y, out_dir.x)
for k_ in range(N_ECLATS):
    size = r.uniform(0.12, 0.55) * (1.6 if r.random() < 0.2 else 1.0)
    ob = finish(f"Eclat {k_ + 1:02d}", shard_mesh(r, size, "e"), M_SHARD_LIT if r.random() < 0.4 else M_SHARD,
                (0, 0, 0), parent=shards, smooth_shade=False)
    a = base_ang + r.gauss(0, 0.9)
    pos = IMPACT_POINT + Vector((r.uniform(-0.8, 0.8), r.uniform(-0.8, 0.8), r.uniform(0.2, 0.9)))
    vel = Vector((math.cos(a), math.sin(a), 0)) * r.uniform(40, 230) + Vector((0, 0, r.uniform(80, 300)))
    rot = Vector((r.uniform(0, 6.28), r.uniform(0, 6.28), r.uniform(0, 6.28)))
    spin = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * r.uniform(8, 35)
    rest, resting = 0.02, False
    for flag, f in ((True, FI - 1), (False, FI)):
        ob.hide_render = ob.hide_viewport = flag
        ob.keyframe_insert("hide_render", frame=f)
        ob.keyframe_insert("hide_viewport", frame=f)
    for f in range(FI, FRAMES + 1):
        if f > FI:
            n_sub = 8
            dt = TS / FPS / n_sub
            for _ in range(n_sub):
                if not resting:
                    vel.z -= G * dt
                    pos += vel * dt
                    rot += spin * dt
                    if pos.z < rest:
                        pos.z = rest
                        if vel.z < 0:
                            vel.z *= -0.3
                            vel.x *= 0.55
                            vel.y *= 0.55
                            spin *= 0.5
                            if vel.z < 25:
                                resting, vel.z = True, 0.0
                else:
                    decay = math.exp(-9 * dt)
                    vel.x *= decay
                    vel.y *= decay
                    pos.x += vel.x * dt
                    pos.y += vel.y * dt
                    for i in (0, 1):
                        rot[i] += (round(rot[i] / math.pi) * math.pi - rot[i]) * (1 - math.exp(-20 * dt))
                    spin *= decay
                    rot.z += spin.z * dt
        ob.location = pos
        ob.rotation_euler = rot
        ob.keyframe_insert("location", frame=f)
        ob.keyframe_insert("rotation_euler", frame=f)


# =============================================================================
# 6. Sol, lumière, caméra
# =============================================================================
M_FLOOR, B_FLOOR = material("Sol", (0.016, 0.017, 0.02), rough=0.3)
gf = Graph(M_FLOOR)
tcf = M_FLOOR.node_tree.nodes.new("ShaderNodeTexCoord")
objc = tcf.outputs["Object"]
gf.link(gf.map(gf.noise(objc, 0.04, 4.0), 0.3, 0.7, 0.42, 0.58), B_FLOOR.inputs["Roughness"])
fb = M_FLOOR.node_tree.nodes.new("ShaderNodeBump")
fb.inputs["Strength"].default_value = 0.06
gf.link(gf.noise(objc, 2.0, 6.0), fb.inputs["Height"])
gf.link(fb.outputs["Normal"], B_FLOOR.inputs["Normal"])
radial = gf.vec("LENGTH", objc)
gf.link(gf.vec("SCALE", (0.016, 0.017, 0.02), scale=gf.map(radial, 50.0, 170.0, 1.0, 0.0)), B_FLOOR.inputs["Base Color"])
if "Specular IOR Level" in B_FLOOR.inputs:
    gf.link(gf.map(radial, 60.0, 220.0, 0.18, 0.0), B_FLOOR.inputs["Specular IOR Level"])

bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1000)
floor = finish("Sol", bm, M_FLOOR, (0, 0, 0), parent=None, smooth_shade=False)

target = bpy.data.objects.new("Cible lumieres", None)
col.objects.link(target)


def look_at(ob, tgt):
    c = ob.constraints.new("TRACK_TO")
    c.target = tgt
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"


def area(name, loc, energy, size, color=(1, 1, 1)):
    li = bpy.data.lights.new(name, "AREA")
    li.energy, li.size, li.color = energy, size, color
    ob = bpy.data.objects.new(name, li)
    col.objects.link(ob)
    ob.location = loc
    look_at(ob, target)
    return li


area("Cle", (-150, -150, 250), 2.0e6, 150)
# Contre-jour placé haut : son reflet sur le sol tombe sous le cadre au lieu de brûler l'image.
# Il s'éteint pendant la montée de la caméra, sinon il se reflète en grand dans l'écran.
RIM = area("Contre", (0, 150, 150), 6.0e5, 60, (0.85, 1.0, 0.95))
area("Debouchage", (120, -140, 40), 4.0e5, 150)

world = bpy.data.worlds.new("Noir")
try:
    world.use_nodes = True
except Exception:
    pass
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0.0015, 0.0017, 0.002, 1)
scene.world = world

visee = bpy.data.objects.new("Visee camera", None)
col.objects.link(visee)
cam_data = bpy.data.cameras.new("Camera")
cam_data.lens = 50
cam_data.clip_start, cam_data.clip_end = 0.5, 5000
cam_data.dof.use_dof = True
cam_data.dof.focus_object = visee
cam_data.dof.aperture_fstop = 0.12
cam = bpy.data.objects.new("Camera", cam_data)
col.objects.link(cam)
look_at(cam, visee)
scene.camera = cam

P = [m.translation.copy() for m in mats]
Pf = P[-1]
top = mats[-1].col[1].xyz.copy()
top.z = 0
top.normalize()
side = Vector((top.y, -top.x, 0))
I_c = P[FI - 1]
off0, off1 = Vector((8, -70, 18)), Vector((11, -50, 8))
cam_low = I_c + off1
F_RS = min(FI + 38, 130)            # début de la montée
F_RE = min(F_RS + 48, FRAMES - 10)  # fin de la montée
EL = math.radians(55)
shakes = list(zip(info["bounces"][:4], (1.0, 0.45, 0.3, 0.2)))
for f in range(1, FRAMES + 1):
    if f <= FI:
        uu = (f - 1) / max(FI - 1, 1)
        tgt = P[f - 1] + Vector((0, 0, 2.5 * (1 - uu)))
        pos = tgt + off0.lerp(off1, smooth(uu))
    else:
        tgt_low = I_c.lerp(Pf + Vector((0, 0, 1)), smooth((f - FI) / 22))
        rr = smoother((f - F_RS) / (F_RE - F_RS))
        dd = 40 + (34 - 40) * smooth((f - F_RS) / (FRAMES - F_RS))
        cam_hi = Pf - top * (dd * math.cos(EL)) + Vector((0, 0, dd * math.sin(EL))) + side * 3
        pos = cam_low.lerp(cam_hi, rr) + Vector((0, 0, math.sin(math.pi * rr) * 4))
        tgt = tgt_low.lerp(Pf, rr)
    for b, amp in shakes:
        if f >= b:
            d_ = f - b
            a_ = amp * math.exp(-d_ / 3.5)
            pos = pos + Vector((math.sin(2.1 * d_ + 0.3), 0.3 * math.sin(1.7 * d_), math.sin(2.9 * d_ + 1.1))) * a_
    cam.location, visee.location = pos, tgt
    cam.keyframe_insert("location", frame=f)
    visee.keyframe_insert("location", frame=f)

for f, e in ((F_RS, 6.0e5), (F_RS + 18, 0.0)):
    RIM.energy = e
    RIM.keyframe_insert("energy", frame=f)


# =============================================================================
# 7. Rendu
# =============================================================================
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = eng
        break
    except TypeError:
        continue
scene.eevee.taa_render_samples = 24
for attr in ("use_raytracing", "use_shadows"):
    if hasattr(scene.eevee, attr):
        setattr(scene.eevee, attr, True)
scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 0.5
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
    try:
        scene.view_settings.look = look
        break
    except TypeError:
        continue
scene.render.filepath = "//rendu/f_"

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
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "chute.blend"))

with open(os.path.join(OUT, "reperes.txt"), "w", encoding="utf-8") as fh:
    fh.write("Repères de la chute (30 i/s) pour caler le son dans Remotion\n")
    for i, b in enumerate(info["bounces"][:4]):
        fh.write(f"choc {i + 1} : image {b} ({(b - 1) / FPS:.2f} s)\n")
    fh.write(f"téléphone immobile : image {SETTLE} ({(SETTLE - 1) / FPS:.2f} s)\n")
    fh.write(f"montée caméra : images {F_RS}-{F_RE}\n")

if MODE == "apercus":
    os.makedirs(os.path.join(OUT, "apercus"), exist_ok=True)
    for f in sorted({FI + 1, FI + 27, F_RS, (F_RS + F_RE) // 2, F_RE, FRAMES}):
        scene.frame_set(f)
        scene.render.filepath = os.path.join(OUT, "apercus", f"f_{f:03d}.png")
        bpy.ops.render.render(write_still=True)
        print(f"APERCU {f}")
print("CHUTE_OK", f"choc={FI}", f"arret={SETTLE}", f"montee={F_RS}-{F_RE}")
