"""
The lighting walkthrough: 05 "On-site execution" on the Aurel Engineering page.

The same house as the electrical layout (public/assets/electrical-plan.png), at night, lit only by the fittings that
drawing specifies, each at its drawing position:
    recessed downlights, the two decorative pendants (living, dining), the bathroom ceiling lights,
    and the wall lights (living room; either side of each bed head).
Nothing is added for effect: no cove, strip or task lighting, because the drawing has none.

Seven shots, each a slow, controlled move, joined later with cross-dissolves (render/build-walkthrough.mjs):
    0 overview   the furnished cutaway; the lights come on room by room
    1 living     downlights, pendant, wall lights
    2 dining     pendant over the table, downlights around it
    3 bedroom    downlights and the bedside wall lights
    4 kitchen    the downlight grid over the island and worktop
    5 hall       the downlights that carry you through the house
    6 closing    the whole plan, every circuit on

Two versions of the house are built from render/residence.py: the cutaway for the overviews, and full-height rooms
with ceilings for the interiors. Rendered with Eevee (real-time renderer), which runs on integrated graphics.

    blender --background --factory-startup --python render/walkthrough.py -- OUTDIR [--shots 0,1,...] [--samples N]
                                                                              [--width W] [--test]
--test renders one still per shot (its middle frame) instead of the full sequence.
"""
import math
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else "walkthrough")


def opt(name, default):
    return argv[argv.index(name) + 1] if name in argv else default


SHOTS = [int(s) for s in opt("--shots", "0,1,2,3,4,5,6").split(",")]
SAMPLES = int(opt("--samples", "48"))
WIDTH = int(opt("--width", "1600"))
TEST = "--test" in argv
ENGINE = opt("--engine", "eevee")  # eevee (fast, this machine) or cycles (path traced, for a GPU machine)
SAVE = opt("--save-blend", "")  # write the finished scene to a .blend before rendering
NO_RENDER = "--no-render" in argv
DEVICE = opt("--device", "GPU")  # cycles only: GPU (OptiX / CUDA / HIP, whichever exists) or CPU
FPS = 24

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "residence.py"), encoding="utf-8").read()
# Architecture (walls, windows, floors, lintels, ceiling) and the stair from residence.py; the furniture there is the
# older, simpler set, so it is replaced by render/interiors.py.
ARCH = SRC[: SRC.index("# Furniture and fittings")]
STAIR = SRC[SRC.index("# Stair: first flight") : SRC.index("# Ground, light, camera, render")]
INTERIORS = open(os.path.join(HERE, "interiors.py"), encoding="utf-8").read()

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

FULL_H = 2.7


def build(name, height, full):
    coll = bpy.data.collections.new(name)
    scene.collection.children.link(coll)
    g = {"__name__": "house", "CUT_HEIGHT": height, "FULL_HEIGHT": full, "KEEP_SCENE": True, "TARGET_COLLECTION": coll}
    saved = sys.argv
    sys.argv = [saved[0]]  # the house script reads its own render arguments; it has none here
    try:
        exec(compile(ARCH, os.path.join(HERE, "residence.py"), "exec"), g)
        exec(compile(STAIR, os.path.join(HERE, "residence.py"), "exec"), g)
        exec(compile(INTERIORS, os.path.join(HERE, "interiors.py"), "exec"), g)
    finally:
        sys.argv = saved
    return coll, g


CUT, gc = build("cut", 1.15, False)
FULL, gf = build("full", FULL_H, True)
XY = gf["XY"]

# Eevee: glass as a light, slightly reflective transparent surface (night outside).
for m in bpy.data.materials:
    if m.name.startswith("glass"):
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Transmission"].default_value = 0.0
        b.inputs["Alpha"].default_value = 0.18
        b.inputs["Roughness"].default_value = 0.05
        b.inputs["Base Color"].default_value = (0.02, 0.03, 0.05, 1)
        m.blend_method = "BLEND"
        m.shadow_method = "NONE"


def emission(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*color, 1)
    e.inputs["Strength"].default_value = strength
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(e.outputs["Emission"], o.inputs["Surface"])
    return m


WARM = (1.0, 0.81, 0.62)  # about 3000 K
gf["MATS"]["lens"] = emission("lens", (1.0, 0.86, 0.7), 70.0)
gf["MATS"]["glow"] = emission("glow", (1.0, 0.8, 0.6), 1.6)
gf["MATS"]["filament"] = emission("filament", (1.0, 0.7, 0.42), 30.0)
gf["MATS"]["diffuser"] = emission("diffuser", (1.0, 0.85, 0.68), 5.0)
gf["principled"]("baffle", (0.015, 0.015, 0.015), rough=0.45, metal=0.5)
clear = gf["principled"]("clearglass", (0.95, 0.93, 0.9), rough=0.0, spec=0.7)
clear.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.14
clear.blend_method = "BLEND"
clear.shadow_method = "NONE"
sheer = gf["principled"]("sheer", (0.95, 0.92, 0.86), rough=0.9, spec=0.2)
sheer.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.5
sheer.blend_method = "BLEND"
sheer.shadow_method = "HASHED"
gf["principled"]("trim", (0.92, 0.92, 0.9), rough=0.35, metal=0.6)
gf["principled"]("brass", (0.72, 0.52, 0.28), rough=0.3, metal=1.0)
gf["principled"]("cord", (0.02, 0.02, 0.02), rough=0.5)

# --------------------------------------------------------------------------------------------------------------------
# The lighting layout, read from the drawing (plan px). Grouped by room so they can come on in turn.
# --------------------------------------------------------------------------------------------------------------------
DOWNLIGHTS = {
    "living": [(604, 128), (744, 128), (889, 128), (744, 386)],
    "dining": [(158, 468), (348, 468), (158, 594), (348, 594), (154, 708), (372, 708)],
    "bed1": [(358, 154), (218, 204), (358, 260), (218, 346), (358, 354)],
    "bed2": [(1146, 165), (1284, 205), (1146, 261), (1284, 347), (1146, 355)],
    "kitchen": [(922, 661), (1097, 661), (1229, 661), (866, 751), (1097, 751), (1282, 751)],
    "hall": [(620, 450), (900, 450)],
    "bath": [(544, 138), (956, 138)],
    "other": [(1250, 420), (685, 640)],
}
PENDANTS = {  # plan px, drop below the ceiling (m), globe radius (m)
    "living": [((744, 262), 0.75, 0.17)],
    "dining": [((256, 594), 0.95, 0.15)],
    "bath": [((474, 137), 0.25, 0.11), ((1026, 137), 0.25, 0.11)],
}
WALL_LIGHTS = {  # plan px of the wall face, direction into the room
    "living": [((655, 421), (0, -1)), ((837, 421), (0, -1))],
    "bed1": [((129, 156), (1, 0)), ((129, 372), (1, 0))],
    "bed2": [((1371, 165), (-1, 0)), ((1371, 370), (-1, 0))],
}
ROOM_ORDER = ["living", "dining", "bed1", "bed2", "kitchen", "hall", "bath", "other"]

LIGHTS = {}  # room -> [(light object, full energy)]


def light(kind, name, loc, energy, coll, radius=0.03, spot=None, color=WARM):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy
    d.color = color
    d.shadow_soft_size = radius
    d.use_contact_shadow = True
    if spot:
        d.spot_size = math.radians(spot)
        d.spot_blend = 0.75
    ob = bpy.data.objects.new(name, d)
    coll.objects.link(ob)
    ob.location = loc
    return ob


def add(room, ob, energy):
    LIGHTS.setdefault(room, []).append((ob, energy))


H = FULL_H
for room, pts in DOWNLIGHTS.items():
    for i, (px, py) in enumerate(pts):
        x, y = XY(px, py)
        # Fitting, as in the references: a slim white trim, a black baffle and a small bright LED set deep in it.
        gf["_ecyl"](f"trim_{room}{i}", px, py, 0.07, 0.07, H - 0.004, H, "trim")
        gf["_ecyl"](f"baffle_{room}{i}", px, py, 0.05, 0.05, H - 0.0055, H - 0.0035, "baffle")
        gf["_ecyl"](f"lens_{room}{i}", px, py, 0.02, 0.02, H - 0.006, H - 0.0045, "lens")
        add(room, light("SPOT", f"dl_{room}{i}", (x, y, H - 0.02), 40, FULL, radius=0.02, spot=62), 40)
        add(room, light("SPOT", f"dlc_{room}{i}", (x, y, 2.6), 85, CUT, spot=85, radius=0.06), 85)
import bmesh  # noqa: E402


def dome(name, px, py, z_top, r_bottom, r_top, depth, mat):
    """An open conical shade hanging from z_top (a dining-pendant dome)."""
    x, y = XY(px, py)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=48, diameter1=r_bottom * 2, diameter2=r_top * 2, depth=depth)
    for v in bm.verts:
        v.co = (v.co.x + x, v.co.y + y, v.co.z + z_top - depth / 2)
    ob = gf["obj_from_bm"](name, bm, mat, smooth=True)
    mod = ob.modifiers.new("solid", "SOLIDIFY")
    mod.thickness = 0.004
    return ob


for room, items in PENDANTS.items():
    for i, ((px, py), drop, r) in enumerate(items):
        x, y = XY(px, py)
        cz = H - drop
        gf["_ecyl"](f"rose_{room}{i}", px, py, 0.05, 0.05, H - 0.025, H, "brushedbrass")
        if room == "living":
            # A clear glass globe with a warm filament bulb, on a brass cap.
            gf["_ecyl"](f"cord_{room}{i}", px, py, 0.003, 0.003, cz + r * 0.95, H - 0.025, "blackmetal2")
            gf["_ecyl"](f"cap_{room}{i}", px, py, 0.035, 0.035, cz + r * 0.9, cz + r + 0.04, "brushedbrass")
            gf["_ball"](f"globe_{room}{i}", px, py, cz, r, r, r, "clearglass")
            gf["_ball"](f"bulb_{room}{i}", px, py, cz, 0.03, 0.03, 0.05, "filament")
            add(room, light("POINT", f"pd_{room}{i}", (x, y, cz), 70, FULL, radius=0.03), 70)
        elif room == "dining":
            # A black metal dome, its diffuser glowing, throwing light down onto the table.
            gf["_ecyl"](f"cord_{room}{i}", px, py, 0.003, 0.003, cz + 0.2, H - 0.025, "blackmetal2")
            dome(f"dome_{room}{i}", px, py, cz + 0.22, 0.24, 0.05, 0.24, "blackmetal2")
            gf["_ecyl"](f"diff_{room}{i}", px, py, 0.17, 0.17, cz + 0.02, cz + 0.03, "diffuser")
            add(room, light("SPOT", f"pd_{room}{i}", (x, y, cz + 0.04), 80, FULL, radius=0.08, spot=95), 80)
            add(room, light("POINT", f"pdu_{room}{i}", (x, y, cz + 0.12), 6, FULL, radius=0.05), 6)
        else:
            # Bathroom ceiling light: an opal globe close to the ceiling.
            gf["_ecyl"](f"cord_{room}{i}", px, py, 0.003, 0.003, cz + r * 0.9, H - 0.025, "blackmetal2")
            gf["_ball"](f"globe_{room}{i}", px, py, cz, r, r, r, "glow")
            add(room, light("POINT", f"pd_{room}{i}", (x, y, cz), 30, FULL, radius=r * 0.6), 30)
        add(room, light("POINT", f"pdc_{room}{i}", (x, y, 1.0), 45, CUT, radius=0.1), 45)

for room, items in WALL_LIGHTS.items():
    for i, ((px, py), (dx, dy)) in enumerate(items):
        # A slim black up-and-down wall washer at 1.9 m: two narrow beams scallop the wall above and below.
        sx, sy = px + dx * 6, py + dy * 6
        if dx:
            gf["_box"](f"wlplate_{room}{i}", min(px, px + dx * 1.5), py - 3, max(px, px + dx * 1.5), py + 3, 1.84, 1.96, "blackmetal2", 0.002)
        else:
            gf["_box"](f"wlplate_{room}{i}", px - 3, min(py, py + dy * 1.5), px + 3, max(py, py + dy * 1.5), 1.84, 1.96, "blackmetal2", 0.002)
        gf["_ecyl"](f"wl_{room}{i}", sx, sy, 0.035, 0.035, 1.8, 2.0, "blackmetal2")
        gf["_ecyl"](f"wlglow_{room}{i}", sx, sy, 0.028, 0.028, 1.795, 1.801, "lens")
        gf["_ecyl"](f"wlglowu_{room}{i}", sx, sy, 0.028, 0.028, 1.999, 2.005, "lens")
        lx, ly = XY(sx, sy)
        up = light("SPOT", f"wlu_{room}{i}", (lx, ly, 2.01), 22, FULL, radius=0.01, spot=34)
        up.rotation_euler = (math.pi, 0, 0)
        add(room, up, 22)
        add(room, light("SPOT", f"wld_{room}{i}", (lx, ly, 1.79), 22, FULL, radius=0.01, spot=34), 22)


gf["MATS"]["curtain"] = gf["MATS"]["linen"]


def curtain(name, a, b, inward, mat="curtain", depth=0.035, off=0.1, folds=1.0):
    """A pleated panel from plan point a to b (along a wall), hanging 2.45 m to the floor, set off the wall."""
    (ax, ay), (bx, by) = XY(*a), XY(*b)
    nx, ny = inward
    bm = bmesh.new()
    cols, rows = 24, 2
    verts = []
    for r in range(rows):
        z = 0.02 + (2.45 - 0.02) * r / (rows - 1)
        row = []
        for c in range(cols + 1):
            t = c / cols
            fold = depth * math.sin(t * cols * folds * math.pi / 2)
            row.append(bm.verts.new((ax + (bx - ax) * t + nx * (off + fold), ay + (by - ay) * t + ny * (off + fold), z)))
        verts.append(row)
    for c in range(cols):
        bm.faces.new((verts[0][c], verts[0][c + 1], verts[1][c + 1], verts[1][c]))
    ob = gf["obj_from_bm"](name, bm, mat, smooth=True)
    for c in list(ob.users_collection):
        c.objects.unlink(ob)
    (SHEERS if mat == "sheer" else FULL).objects.link(ob)


# Sheers render normally but are kept out of Eevee's irradiance bake (they corrupt it in 2.83).
SHEERS = bpy.data.collections.new("sheers")
FULL.children.link(SHEERS)


for i, (x0, y0, x1, y1) in enumerate(gf["WINDOWS"]):
    if y0 == y1:  # top or bottom wall: inward is +y (plan) for top walls, -y for the bottom wall
        inward = (0, -1) if y0 < 400 else (0, 1)  # plan +y is world -y
        off = 9 if y0 < 400 else -9
        lo, hi = min(x0, x1), max(x0, x1)
        w = min(45, (hi - lo) * 0.28)
        curtain(f"cur{i}a", (lo - 6, y0 + off), (lo + w, y0 + off), inward)
        curtain(f"cur{i}b", (hi - w, y0 + off), (hi + 6, y0 + off), inward)
        curtain(f"sheer{i}", (lo + w - 4, y0 + off), (hi - w + 4, y0 + off), inward, "sheer", 0.012, 0.07, 1.6)
    else:
        inward = (1, 0) if x0 < 700 else (-1, 0)
        off = 9 if x0 < 700 else -9
        lo, hi = min(y0, y1), max(y0, y1)
        w = min(45, (hi - lo) * 0.28)
        curtain(f"cur{i}a", (x0 + off, lo - 6), (x0 + off, lo + w), inward)
        curtain(f"cur{i}b", (x0 + off, hi - w), (x0 + off, hi + 6), inward)
        curtain(f"sheer{i}", (x0 + off, lo + w - 4), (x0 + off, hi - w + 4), inward, "sheer", 0.012, 0.07, 1.6)

# --------------------------------------------------------------------------------------------------------------------
# Night, ground, irradiance volume, camera, render settings
# --------------------------------------------------------------------------------------------------------------------
world = bpy.data.worlds.new("night")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.012, 0.018, 0.04, 1)  # blue hour
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0

ground = gf["box_m"]("ground", -40, -40, 50, 40, -0.25, -0.22, "slab", 0.0)
gm = gf["principled"]("groundnight", (0.05, 0.05, 0.055), rough=0.9)
ground.data.materials[0] = gm

moon_d = bpy.data.lights.new("moon", "SUN")
moon_d.energy = 0.35
moon_d.color = (0.62, 0.72, 1.0)
moon_d.angle = math.radians(6)
moon = bpy.data.objects.new("moon", moon_d)
scene.collection.objects.link(moon)
moon.rotation_euler = (math.radians(45), 0, math.radians(-128))

cx, cy = XY(755, 430)
probe_d = bpy.data.lightprobes.new("gi", "GRID")
probe = bpy.data.objects.new("gi", probe_d)
FULL.objects.link(probe)
probe.location = (cx, cy, 1.35)
probe.scale = (7.6, 4.2, 1.3)
probe_d.grid_resolution_x, probe_d.grid_resolution_y, probe_d.grid_resolution_z = 14, 8, 3
probe_d.visibility_collection = SHEERS
probe_d.invert_visibility_collection = True

target = bpy.data.objects.new("target", None)
scene.collection.objects.link(target)
cam_d = bpy.data.cameras.new("cam")
cam_d.sensor_width = 36
cam = bpy.data.objects.new("cam", cam_d)
scene.collection.objects.link(cam)
tr = cam.constraints.new("TRACK_TO")
tr.target = target
tr.track_axis = "TRACK_NEGATIVE_Z"
tr.up_axis = "UP_Y"
scene.camera = cam

scene.render.engine = "BLENDER_EEVEE"
ee = scene.eevee
ee.taa_render_samples = SAMPLES
ee.use_soft_shadows = True
ee.shadow_cube_size = "1024"
ee.shadow_cascade_size = "1024"  # only the moonlight uses cascades
ee.use_shadow_high_bitdepth = True
ee.use_gtao = True
ee.gtao_distance = 0.8
ee.gtao_factor = 1.0
ee.use_ssr = True
ee.use_ssr_refraction = True
ee.ssr_thickness = 0.1
ee.use_bloom = True
ee.bloom_threshold = 1.2
ee.bloom_intensity = 0.035
ee.bloom_radius = 5.0
ee.light_threshold = 0.005
ee.gi_diffuse_bounces = 2
if ENGINE == "cycles":
    # Path traced, for a GPU machine: real bounce light, glossy reflections, soft shadows, denoised.
    scene.render.engine = "CYCLES"
    cy_ = scene.cycles
    cy_.samples = SAMPLES
    cy_.max_bounces = 8
    cy_.diffuse_bounces = 4
    cy_.glossy_bounces = 4
    cy_.transparent_max_bounces = 16
    cy_.caustics_reflective = False
    cy_.caustics_refractive = False
    cy_.sample_clamp_indirect = 8.0
    cy_.blur_glossy = 1.0
    if DEVICE == "GPU":
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("OPTIX", "CUDA", "HIP", "OPENCL"):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                if any(d.type == kind for d in prefs.devices):
                    for d in prefs.devices:
                        d.use = d.type == kind
                    cy_.device = "GPU"
                    print("CYCLES_DEVICE", kind)
                    break
            except TypeError:
                continue
    bpy.context.view_layer.cycles.denoising_store_passes = True
    scene.use_nodes = True
    nt_ = scene.node_tree
    for n_ in list(nt_.nodes):
        nt_.nodes.remove(n_)
    rl_ = nt_.nodes.new("CompositorNodeRLayers")
    dn_ = nt_.nodes.new("CompositorNodeDenoise")
    co_ = nt_.nodes.new("CompositorNodeComposite")
    nt_.links.new(rl_.outputs["Image"], dn_.inputs["Image"])
    nt_.links.new(rl_.outputs["Denoising Normal"], dn_.inputs["Normal"])
    nt_.links.new(rl_.outputs["Denoising Albedo"], dn_.inputs["Albedo"])
    nt_.links.new(dn_.outputs["Image"], co_.inputs["Image"])
scene.render.resolution_x = WIDTH
scene.render.resolution_y = round(WIDTH * 9 / 16)
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.render.film_transparent = False
scene.view_settings.view_transform = "Filmic"
scene.view_settings.look = "Medium High Contrast"
BASE_EXPOSURE = -0.3
scene.view_settings.exposure = BASE_EXPOSURE
# Per-shot camera exposure (not a change to any fitting): the kitchen view looks into its darker side.
SHOT_EXPOSURE = {"living": -0.4, "dining": 0.25, "bedroom": 0.2, "kitchen": 1.2, "hall": 0.45}
# Resumable: frames already on disk are skipped, so an interrupted render picks up where it stopped.
scene.render.use_overwrite = False
scene.render.use_placeholder = False
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"


def P(px, py, z):
    x, y = XY(px, py)
    return (x, y, z)


def az_view(az, el, dist, z0=0.3):
    t = (cx, cy, z0)
    a, e = math.radians(az), math.radians(el)
    return (cx + dist * math.sin(a) * math.cos(e), cy - dist * math.cos(a) * math.cos(e), dist * math.sin(e)), t


# Shot list: (name, frames, house, lens, (cam start, target start), (cam end, target end), lights-on ramp or None)
SHOT_LIST = [
    ("overview", 132, "cut", 52, az_view(4, 60, 32), az_view(14, 55, 28.5), "ramp"),
    ("living", 108, "full", 17, (P(750, 418, 1.55), P(744, 150, 1.25)), (P(750, 392, 1.5), P(722, 150, 1.2)), None),
    ("dining", 96, "full", 17, (P(440, 476, 1.55), P(222, 668, 1.0)), (P(420, 492, 1.5), P(232, 650, 0.95)), None),
    ("bedroom", 96, "full", 17, (P(425, 385, 1.5), P(160, 262, 0.95)), (P(406, 366, 1.45), P(165, 250, 0.95)), None),
    ("kitchen", 96, "full", 18, (P(790, 548, 1.6), P(1110, 660, 0.95)), (P(812, 558, 1.55), P(1140, 652, 0.95)), None),
    ("hall", 96, "full", 20, (P(486, 470, 1.5), P(1090, 476, 1.2)), (P(580, 474, 1.5), P(1090, 478, 1.2)), None),
    ("closing", 120, "cut", 52, az_view(14, 55, 28.5), az_view(6, 61, 33), None),
]


def key_lights(frames, ramp):
    """Set every light's energy for this shot: on throughout, or coming on room by room."""
    for i, room in enumerate(ROOM_ORDER):
        for ob, e in LIGHTS.get(room, []):
            d = ob.data
            d.animation_data_clear()
            if ramp:
                start = 22 + i * 9
                d.energy = 0.0
                d.keyframe_insert("energy", frame=start)
                d.energy = e
                d.keyframe_insert("energy", frame=start + 16)
            else:
                d.energy = e


def key_camera(frames, a, b, lens):
    cam.animation_data_clear()
    target.animation_data_clear()
    cam_d.lens = lens
    for f, (loc, tgt) in ((1, a), (frames, b)):
        cam.location = loc
        target.location = tgt
        cam.keyframe_insert("location", frame=f)
        target.keyframe_insert("location", frame=f)


def use_house(which):
    CUT.hide_render = which != "cut"
    FULL.hide_render = which != "full"


os.makedirs(OUT, exist_ok=True)
if SAVE:
    # A self-contained scene for another machine: everything is procedural, so nothing needs packing.
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(SAVE), compress=True)
    print("SAVED", SAVE)
if NO_RENDER:
    SHOTS = []
baked = False
for idx in SHOTS:
    name, frames, house, lens, a, b, ramp = SHOT_LIST[idx]
    use_house(house)
    if ENGINE == "eevee" and house == "full" and not baked:
        bpy.ops.scene.light_cache_bake()
        baked = True
    elif ENGINE == "eevee" and house == "cut" and baked:
        bpy.ops.scene.light_cache_free()
        baked = False
    scene.view_settings.exposure = BASE_EXPOSURE + SHOT_EXPOSURE.get(name, 0.0)
    key_camera(frames, a, b, lens)
    key_lights(frames, ramp == "ramp")
    scene.frame_start, scene.frame_end = 1, frames
    if TEST:
        scene.frame_set(frames // 2 if not ramp else frames - 10)
        scene.render.filepath = os.path.join(OUT, f"test-{idx}-{name}.png")
        bpy.ops.render.render(write_still=True)
    else:
        scene.render.filepath = os.path.join(OUT, f"{idx}-{name}", "####")
        bpy.ops.render.render(animation=True)
    print("SHOT_DONE", idx, name)
