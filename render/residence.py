"""
The residence, built and rendered: the 05 "On-site execution" image on the Aurel Engineering page.

Builds the same house as the electrical layout (src/components/EngineeringPlanArt.tsx, from
public/assets/electrical-plan.png) in Blender, as an architectural cutaway: walls cut at 1.3 m with navy cut tops (the
navy walls of the drawing), real floors, furniture and fittings, soft daylight, rendered in Cycles and denoised.

The plan coordinates below are the drawing's own (px of the source image, 1 px = 1 cm), so the render and the drawing
always describe one building. If the plan changes, change it in both places.

    blender --background --factory-startup --python render/residence.py -- OUT.png [WIDTH] [SAMPLES]

Writes a transparent PNG; render/build-residence.mjs flattens it onto white and exports the web image.
Tested with Blender 2.83 (CPU).

The building part (everything above "Ground, light, camera, render") is also run by render/walkthrough.py, which sets
these globals before executing it:
    CUT_HEIGHT         wall height in m (default 1.15, the cutaway)
    FULL_HEIGHT        True for real rooms: no cut caps, window heads, door lintels and a ceiling
    KEEP_SCENE         True to build into the current scene instead of a fresh one
    TARGET_COLLECTION  the collection to build into
"""
import math
import sys

import bmesh
import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "residence.png"
WIDTH = int(argv[1]) if len(argv) > 1 else 2400
SAMPLES = int(argv[2]) if len(argv) > 2 else 160

H = globals().get("CUT_HEIGHT", 1.15)  # wall height, m (cut height for the cutaway)
FULL = globals().get("FULL_HEIGHT", False)  # full-height rooms with ceilings, for interior views
WIN_TOP = min(H, 2.2)  # window head height
T = 0.18  # wall thickness, m (18 px)

# --------------------------------------------------------------------------------------------------------------------
# Scene
# --------------------------------------------------------------------------------------------------------------------
if not globals().get("KEEP_SCENE"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
COLL = globals().get("TARGET_COLLECTION") or scene.collection


def M(px):
    return px / 100.0


def XY(x, y):
    """Plan px -> metres (y flipped, so the plan's top is north / +Y)."""
    return M(x), -M(y)


# --------------------------------------------------------------------------------------------------------------------
# Materials
# --------------------------------------------------------------------------------------------------------------------
MATS = {}


def principled(name, color, rough=0.6, metal=0.0, spec=0.4, transmission=0.0, ior=1.45):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Specular"].default_value = spec
    b.inputs["Transmission"].default_value = transmission
    b.inputs["IOR"].default_value = ior
    MATS[name] = m
    return m


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


def patterned(name, c1, c2, mortar, brick_w, row_h, offset, rough, bump=0.15):
    """Planks or tiles from a Brick texture in world space (object origins are all at the world origin)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = offset
    br.inputs["Color1"].default_value = (*c1, 1)
    br.inputs["Color2"].default_value = (*c2, 1)
    br.inputs["Mortar"].default_value = (*mortar, 1)
    br.inputs["Scale"].default_value = 1.0
    br.inputs["Mortar Size"].default_value = 0.0025
    br.inputs["Bias"].default_value = 0.0
    br.inputs["Brick Width"].default_value = brick_w
    br.inputs["Row Height"].default_value = row_h
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 18.0
    noise.inputs["Detail"].default_value = 6.0
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.blend_type = "OVERLAY"
    mix.inputs["Fac"].default_value = 0.18
    bumpn = nt.nodes.new("ShaderNodeBump")
    bumpn.inputs["Strength"].default_value = bump
    bumpn.invert = True
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(br.outputs["Color"], mix.inputs["Color1"])
    nt.links.new(noise.outputs["Color"], mix.inputs["Color2"])
    nt.links.new(mix.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(br.outputs["Fac"], bumpn.inputs["Height"])
    nt.links.new(bumpn.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Roughness"].default_value = rough
    MATS[name] = m
    return m


NAVY = srgb("#001756")
LAV = srgb("#CFA3DA")

principled("plaster", srgb("#F1EFEA"), rough=0.92, spec=0.3)
principled("cut", tuple(c * 0.55 for c in NAVY), rough=0.8, spec=0.15)
principled("slab", srgb("#E4E3DF"), rough=0.95)
principled("walnut", srgb("#5A3A26"), rough=0.55)
principled("oakfurn", srgb("#B88A5E"), rough=0.55)
principled("linen", srgb("#F3F1EC"), rough=0.95, spec=0.2)
principled("duvet", srgb("#D9D6D0"), rough=0.97, spec=0.2)
principled("lavender", LAV, rough=0.95, spec=0.2)
principled("navyfab", tuple(c * 0.7 for c in NAVY), rough=0.9, spec=0.2)
principled("sofa", srgb("#C9BFB2"), rough=0.97, spec=0.2)
principled("wool", srgb("#E6E1D8"), rough=1.0, spec=0.1)
principled("rug2", srgb("#BFC3CC"), rough=1.0, spec=0.1)
principled("blackmetal", srgb("#1E1E22"), rough=0.4, metal=0.8)
principled("steel", srgb("#C8CACC"), rough=0.22, metal=1.0)
principled("quartz", srgb("#F2F1EE"), rough=0.18, spec=0.5)
principled("navycab", tuple(c * 0.6 for c in srgb("#0C2462")), rough=0.45, spec=0.35)
principled("ceramic", srgb("#FAFAF8"), rough=0.12, spec=0.6)
principled("blackglass", srgb("#0B0B0E"), rough=0.08, spec=0.7)
principled("glass", (0.95, 0.97, 1.0), rough=0.0, transmission=1.0, ior=1.45)
principled("frame", srgb("#3A3D44"), rough=0.4, metal=0.6)
principled("door", srgb("#F6F5F2"), rough=0.5)
principled("leaf", srgb("#3E6B3A"), rough=0.7)
principled("pot", srgb("#E2D9CC"), rough=0.8)
principled("kraft", srgb("#C49A6C"), rough=0.9)
principled("water", srgb("#DCE6EA"), rough=0.05, spec=0.6)
patterned("oak", srgb("#C79A6B"), srgb("#B4865A"), srgb("#8A6444"), 1.2, 0.18, 0.5, 0.45)
patterned("tile", srgb("#ECEBE8"), srgb("#E4E3DF"), srgb("#B9B7B1"), 0.3, 0.3, 0.0, 0.3, 0.3)
patterned("stone", srgb("#CFC6B8"), srgb("#C4BBAC"), srgb("#9C9486"), 0.8, 0.8, 0.0, 0.35, 0.25)
patterned("concrete", srgb("#CFCDC9"), srgb("#C6C4BF"), srgb("#C1BFBA"), 1.6, 1.6, 0.0, 0.8, 0.05)

# --------------------------------------------------------------------------------------------------------------------
# Geometry helpers: meshes built in world space (origins at 0), so textures and bevels are true to size.
# --------------------------------------------------------------------------------------------------------------------


def obj_from_bm(name, bm, mat, bevel=0.0, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    COLL.objects.link(ob)
    me.materials.append(MATS[mat])
    if bevel > 0:
        mod = ob.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = "ANGLE"
        mod.harden_normals = False
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
        me.use_auto_smooth = True
        me.auto_smooth_angle = math.radians(40)
    return ob


def box_m(name, x0, y0, x1, y1, z0, z1, mat, bevel=0.004, smooth=False):
    """Axis-aligned box from metre coordinates."""
    bm = bmesh.new()
    xs, ys = sorted((x0, x1)), sorted((y0, y1))
    v = [bm.verts.new((x, y, z)) for z in (z0, z1) for y in ys for x in xs]
    for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
        bm.faces.new([v[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm(name, bm, mat, bevel, smooth)


def box(name, px0, py0, px1, py1, z0, z1, mat, bevel=0.004, smooth=False):
    """Axis-aligned box from plan px (x, y) and heights in metres."""
    (x0, y0), (x1, y1) = XY(px0, py0), XY(px1, py1)
    return box_m(name, x0, y0, x1, y1, z0, z1, mat, bevel, smooth)


def ecyl(name, pcx, pcy, rx, ry, z0, z1, mat, seg=40, bevel=0.0):
    """Upright elliptic cylinder: centre in plan px, radii and heights in metres."""
    cx, cy = XY(pcx, pcy)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, diameter1=1.0, diameter2=1.0, depth=1.0)
    for vert in bm.verts:
        x, y, z = vert.co
        vert.co = (cx + x * rx, cy + y * ry, z0 + (z + 0.5) * (z1 - z0))
    ob = obj_from_bm(name, bm, mat, bevel, smooth=True)
    return ob


def ball(name, pcx, pcy, cz, rx, ry, rz, mat):
    cx, cy = XY(pcx, pcy)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, diameter=1.0)
    for vert in bm.verts:
        x, y, z = vert.co
        vert.co = (cx + x * rx, cy + y * ry, cz + z * rz)
    return obj_from_bm(name, bm, mat, smooth=True)


def prism(name, pts_px, z0, z1, mat, bevel=0.0):
    """Extrude a plan polygon (px) between two heights."""
    bm = bmesh.new()
    low = [bm.verts.new((*XY(x, y), z0)) for x, y in pts_px]
    high = [bm.verts.new((*XY(x, y), z1)) for x, y in pts_px]
    bm.faces.new(low)
    bm.faces.new(high)
    n = len(pts_px)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((low[i], low[j], high[j], high[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm(name, bm, mat, bevel)


# --------------------------------------------------------------------------------------------------------------------
# The building (same coordinates as the drawing)
# --------------------------------------------------------------------------------------------------------------------
WALLS = [
    (120, 100, 190, 100), (370, 100, 440, 100), (440, 100, 470, 100), (530, 100, 560, 100),
    (560, 60, 560, 100), (560, 60, 620, 60), (880, 60, 940, 60), (940, 60, 940, 100),
    (940, 100, 970, 100), (1030, 100, 1060, 100), (1060, 100, 1160, 100), (1340, 100, 1380, 100),
    (1380, 100, 1380, 180), (1380, 330, 1380, 400), (1380, 400, 1430, 400), (1430, 400, 1430, 430),
    (1430, 530, 1430, 560), (1380, 560, 1430, 560), (1380, 560, 1380, 800),
    (1200, 800, 1380, 800), (760, 800, 900, 800), (610, 800, 760, 800), (600, 800, 610, 800), (460, 800, 530, 800),
    (360, 800, 460, 800), (80, 800, 180, 800),
    (80, 620, 80, 800), (80, 400, 80, 460), (80, 400, 120, 400), (120, 330, 120, 400), (120, 100, 120, 190),
    (440, 100, 440, 345), (440, 395, 440, 400), (440, 340, 470, 340), (520, 340, 560, 340), (560, 100, 560, 430),
    (80, 400, 460, 400), (460, 400, 460, 440), (460, 500, 460, 800),
    (560, 430, 580, 430), (640, 430, 860, 430), (920, 430, 940, 430), (940, 100, 940, 430),
    (940, 340, 975, 340), (1025, 340, 1060, 340), (1060, 100, 1060, 345), (1060, 395, 1060, 400), (1060, 400, 1380, 400),
    (1100, 400, 1100, 440), (1100, 500, 1100, 560), (1100, 560, 1380, 560),
    (610, 530, 650, 530), (710, 530, 800, 530), (860, 530, 1100, 530), (610, 530, 610, 800), (760, 530, 760, 800),
]
WINDOWS = [
    (190, 100, 370, 100), (470, 100, 530, 100), (620, 60, 880, 60), (970, 100, 1030, 100), (1160, 100, 1340, 100),
    (1380, 180, 1380, 330), (1430, 430, 1430, 530), (900, 800, 1200, 800), (180, 800, 360, 800), (80, 460, 80, 620), (120, 190, 120, 330),
]
DOORS = [
    ((440, 395), (440, 345), (1, 0)), ((470, 340), (520, 340), (0, 1)), ((580, 430), (640, 430), (0, -1)),
    ((920, 430), (860, 430), (0, -1)), ((1025, 340), (975, 340), (0, 1)), ((1060, 395), (1060, 345), (-1, 0)),
    ((460, 440), (460, 500), (-1, 0)), ((650, 530), (710, 530), (0, 1)), ((800, 530), (860, 530), (0, 1)),
    ((1100, 500), (1100, 440), (1, 0)), ((600, 800), (530, 800), (0, -1)),
]
FOOTPRINT = [(80, 400), (120, 400), (120, 100), (560, 100), (560, 60), (940, 60), (940, 100), (1380, 100), (1380, 400),
             (1430, 400), (1430, 560), (1380, 560), (1380, 800), (80, 800)]
ROOMS = [  # x0, y0, x1, y1, floor
    (120, 100, 440, 400, "oak"), (440, 100, 560, 340, "tile"), (440, 340, 560, 430, "oak"), (560, 60, 940, 430, "oak"),
    (940, 100, 1060, 340, "tile"), (940, 340, 1060, 430, "oak"), (1060, 100, 1380, 400, "oak"), (80, 400, 460, 800, "oak"),
    (460, 430, 1100, 530, "oak"), (1060, 400, 1100, 430, "oak"), (460, 530, 610, 800, "stone"), (610, 530, 760, 800, "concrete"),
    (760, 530, 1100, 800, "stone"), (1100, 560, 1380, 800, "stone"), (1100, 400, 1430, 560, "oak"),
]

h = T * 100 / 2  # half wall thickness in px

# Slab and floors
prism("slab", FOOTPRINT, -0.22, 0.0, "slab", bevel=0.01)
for i, (x0, y0, x1, y1, f) in enumerate(ROOMS):
    box(f"floor{i}", x0, y0, x1, y1, 0.0, 0.012, f, bevel=0.0)

# Walls, each with a navy cut cap
for i, (x0, y0, x1, y1) in enumerate(WALLS):
    ax0, ax1 = min(x0, x1) - h, max(x0, x1) + h
    ay0, ay1 = min(y0, y1) - h, max(y0, y1) + h
    box(f"wall{i}", ax0, ay0, ax1, ay1, 0.0, H, "plaster", bevel=0.0)
    if not FULL:
        box(f"cap{i}", ax0, ay0, ax1, ay1, H, H + 0.006, "cut", bevel=0.0)

# Windows: a sill wall, a frame and glass up to the cut
for i, (x0, y0, x1, y1) in enumerate(WINDOWS):
    horiz = y0 == y1
    ax0, ax1 = (min(x0, x1), max(x0, x1)) if horiz else (x0 - h, x0 + h)
    ay0, ay1 = (y0 - h, y0 + h) if horiz else (min(y0, y1), max(y0, y1))
    box(f"sill{i}", ax0, ay0, ax1, ay1, 0.0, 0.9, "plaster", bevel=0.0)
    box(f"sillcap{i}", ax0 - (0 if horiz else 2), ay0 - (2 if horiz else 0), ax1 + (0 if horiz else 2), ay1 + (2 if horiz else 0), 0.9, 0.925, "quartz", bevel=0.002)
    gx0, gx1 = (ax0, ax1) if horiz else (x0 - 1, x0 + 1)
    gy0, gy1 = (y0 - 1, y0 + 1) if horiz else (ay0, ay1)
    box(f"glass{i}", gx0, gy0, gx1, gy1, 0.925, WIN_TOP - 0.01, "glass", bevel=0.0)
    box(f"wcap{i}", ax0, ay0, ax1, ay1, WIN_TOP - 0.01, WIN_TOP + (0.0 if FULL else 0.006), "frame", bevel=0.0)
    if FULL:
        box(f"whead{i}", ax0, ay0, ax1, ay1, WIN_TOP, H, "plaster", bevel=0.0)
    # Mullions every ~1 m
    span = (ax1 - ax0) if horiz else (ay1 - ay0)
    n = max(1, round(span / 100))
    for k in range(1, n):
        t = k / n
        if horiz:
            mx = ax0 + span * t
            box(f"mull{i}_{k}", mx - 1.5, y0 - 2.5, mx + 1.5, y0 + 2.5, 0.925, WIN_TOP, "frame", bevel=0.0)
        else:
            my = ay0 + span * t
            box(f"mull{i}_{k}", x0 - 2.5, my - 1.5, x0 + 2.5, my + 1.5, 0.925, WIN_TOP, "frame", bevel=0.0)

# Doorways are left open: at this cut height, standing door leaves read as extra walls.
# In full-height rooms each opening gets a lintel at door height, and the house a ceiling.
if FULL:
    for i, (a, b, o) in enumerate(DOORS):
        if a[0] == b[0]:
            box(f"lintel{i}", a[0] - h, min(a[1], b[1]), a[0] + h, max(a[1], b[1]), 2.1, H, "plaster", bevel=0.0)
        else:
            box(f"lintel{i}", min(a[0], b[0]), a[1] - h, max(a[0], b[0]), a[1] + h, 2.1, H, "plaster", bevel=0.0)
    prism("ceiling", FOOTPRINT, H, H + 0.08, "plaster")

# --------------------------------------------------------------------------------------------------------------------
# Furniture and fittings
# --------------------------------------------------------------------------------------------------------------------


def bed(tag, x0, x1, head_left):
    """A double bed between x0..x1 (px), y 190..330, headboard on one side."""
    y0, y1 = 190, 330
    box(f"{tag}frame", x0, y0, x1, y1, 0.0, 0.30, "walnut", bevel=0.01)
    box(f"{tag}mattress", x0 + 3, y0 + 3, x1 - 3, y1 - 3, 0.30, 0.50, "linen", bevel=0.04, smooth=True)
    hx = (x0 - 7, x0) if head_left else (x1, x1 + 7)
    box(f"{tag}head", hx[0], y0 - 6, hx[1], y1 + 6, 0.0, 0.95, "navyfab", bevel=0.02, smooth=True)
    dx = (x0 + 52, x1 + 1) if head_left else (x0 - 1, x1 - 52)
    box(f"{tag}duvet", dx[0], y0 - 1, dx[1], y1 + 1, 0.46, 0.57, "duvet", bevel=0.045, smooth=True)
    tx = (x1 - 34, x1 + 2) if head_left else (x0 - 2, x0 + 34)
    box(f"{tag}throw", tx[0], y0 - 3, tx[1], y1 + 3, 0.5, 0.6, "lavender", bevel=0.03, smooth=True)
    px = (x0 + 6, x0 + 36) if head_left else (x1 - 36, x1 - 6)
    for j, (py0, py1) in enumerate(((198, 256), (264, 322))):
        box(f"{tag}pillow{j}", px[0], py0, px[1], py1, 0.50, 0.64, "linen", bevel=0.06, smooth=True)
    sx = (x0 - 4, x0 + 38) if head_left else (x1 - 38, x1 + 4)
    for j, (py0, py1) in enumerate(((150, 184), (336, 370))):
        box(f"{tag}stand{j}", sx[0], py0, sx[1], py1, 0.0, 0.5, "walnut", bevel=0.01)
        cx, cy = (sx[0] + sx[1]) / 2, (py0 + py1) / 2
        ecyl(f"{tag}lampbase{j}", cx, cy, 0.05, 0.05, 0.5, 0.78, "blackmetal")
        ecyl(f"{tag}lampshade{j}", cx, cy, 0.11, 0.11, 0.72, 0.9, "linen")
    rx = (x0 + 40, x1 + 40) if head_left else (x0 - 40, x1 - 40)
    box(f"{tag}rug", rx[0], 170, rx[1], 350, 0.012, 0.024, "wool", bevel=0.004)


bed("b1", 150, 320, True)
bed("b2", 1180, 1350, False)
box("ward1", 392, 122, 431, 252, 0.0, H - 0.04, "oakfurn", bevel=0.006)
box("ward2", 1069, 122, 1108, 252, 0.0, H - 0.04, "oakfurn", bevel=0.006)
for x in (411.5, 1088.5):
    box(f"wardline{x}", x - 0.3, 124, x + 0.3, 250, 0.02, H - 0.06, "walnut", bevel=0.0)
# Desks under the bedroom windows' neighbour walls, with a chair
box("desk1", 300, 109, 372, 150, 0.72, 0.76, "oakfurn", bevel=0.004)
for lx in (302, 368):
    box(f"desk1leg{lx}", lx, 112, lx + 2, 148, 0.0, 0.72, "blackmetal", bevel=0.0)
box("desk2", 1128, 109, 1200, 150, 0.72, 0.76, "oakfurn", bevel=0.004)
for lx in (1130, 1196):
    box(f"desk2leg{lx}", lx, 112, lx + 2, 148, 0.0, 0.72, "blackmetal", bevel=0.0)

# Living room: sofa, two armchairs, low table, rug, console, plants
box("lrug", 640, 196, 860, 370, 0.012, 0.024, "rug2", bevel=0.004)
box("sofabase", 660, 158, 830, 210, 0.0, 0.40, "sofa", bevel=0.03, smooth=True)
box("sofaback", 660, 158, 830, 176, 0.38, 0.78, "sofa", bevel=0.05, smooth=True)
for x0, x1 in ((660, 674), (816, 830)):
    box(f"sofaarm{x0}", x0, 158, x1, 210, 0.38, 0.62, "sofa", bevel=0.04, smooth=True)
for j in range(3):
    cx0 = 675 + j * 47
    box(f"sofacush{j}", cx0, 176, cx0 + 46, 210, 0.40, 0.50, "sofa", bevel=0.04, smooth=True)
box("sofapillowA", 680, 176, 704, 186, 0.48, 0.70, "navyfab", bevel=0.04, smooth=True)
box("sofapillowB", 786, 176, 810, 186, 0.48, 0.70, "lavender", bevel=0.04, smooth=True)
for tag, x0, x1, backx in (("ac1", 604, 650, (604, 616)), ("ac2", 850, 896, (884, 896))):
    box(f"{tag}base", x0, 236, x1, 312, 0.0, 0.40, "oakfurn" if False else "sofa", bevel=0.03, smooth=True)
    box(f"{tag}back", backx[0], 236, backx[1], 312, 0.38, 0.76, "sofa", bevel=0.04, smooth=True)
    box(f"{tag}cush", x0 + 2, 238, x1 - 2, 310, 0.40, 0.48, "linen", bevel=0.03, smooth=True)
box("ltable", 702, 262, 788, 316, 0.36, 0.40, "walnut", bevel=0.006)
for lx, ly in ((706, 266), (782, 266), (706, 310), (782, 310)):
    box(f"ltleg{lx}{ly}", lx, ly, lx + 2.5, ly + 2.5, 0.0, 0.36, "blackmetal", bevel=0.0)
ecyl("bowl", 745, 289, 0.09, 0.09, 0.40, 0.46, "ceramic")
box("console", 690, 400, 800, 421, 0.0, 0.48, "walnut", bevel=0.006)


def plant(tag, cx, cy, s=1.0):
    ecyl(f"{tag}pot", cx, cy, 0.14 * s, 0.14 * s, 0.0, 0.42 * s, "pot", bevel=0.01)
    for k, (dx, dy, dz, r) in enumerate(((0, 0, 0.62, 0.2), (6, -4, 0.78, 0.15), (-6, 5, 0.74, 0.16), (4, 6, 0.9, 0.12), (-4, -6, 0.88, 0.12))):
        ball(f"{tag}leaf{k}", cx + dx * s, cy + dy * s, dz * s, r * s, r * s, r * 0.9 * s, "leaf")


plant("pl1", 586, 86)
plant("pl2", 914, 86)
plant("pl3", 110, 428, 0.9)
plant("pl4", 1072, 512, 0.8)

# Dining: table, eight chairs, sideboard
box("dtable", 218, 516, 310, 684, 0.72, 0.76, "oakfurn", bevel=0.006)
for lx, ly in ((222, 520), (303, 520), (222, 677), (303, 677)):
    box(f"dtleg{lx}{ly}", lx, ly, lx + 3.5, ly + 3.5, 0.0, 0.72, "walnut", bevel=0.0)


def chair(tag, x0, y0, x1, y1, back):
    box(f"{tag}seat", x0, y0, x1, y1, 0.43, 0.47, "walnut", bevel=0.004)
    for lx, ly in ((x0 + 1, y0 + 1), (x1 - 3, y0 + 1), (x0 + 1, y1 - 3), (x1 - 3, y1 - 3)):
        box(f"{tag}leg{lx}{ly}", lx, ly, lx + 2, ly + 2, 0.0, 0.43, "walnut", bevel=0.0)
    bx = {"l": (x0, y0, x0 + 3, y1), "r": (x1 - 3, y0, x1, y1), "t": (x0, y0, x1, y0 + 3), "b": (x0, y1 - 3, x1, y1)}[back]
    box(f"{tag}back", *bx, 0.47, 0.88, "walnut", bevel=0.004)
    box(f"{tag}pad", x0 + 2, y0 + 2, x1 - 2, y1 - 2, 0.47, 0.5, "linen", bevel=0.01, smooth=True)


for j, y in enumerate((538, 586, 634)):
    chair(f"dcl{j}", 196, y, 216, y + 28, "l")
    chair(f"dcr{j}", 312, y, 332, y + 28, "r")
chair("dct", 250, 494, 278, 514, "t")
chair("dcb", 250, 686, 278, 706, "b")
box("sideboard", 176, 742, 348, 782, 0.0, 0.78, "walnut", bevel=0.006)
for x in (219, 262, 305):
    box(f"sbline{x}", x - 0.3, 782, x + 0.3, 782.6, 0.06, 0.74, "oakfurn", bevel=0.0)
ecyl("vase", 300, 762, 0.06, 0.06, 0.78, 1.05, "ceramic")

# Bathrooms (the second mirrors the first about the living room's centre line)


def bathroom(tag, mx):
    X = (lambda x: x) if mx is None else (lambda x: 2 * mx - x)

    def bx(n, x0, y0, x1, y1, z0, z1, mat, bevel=0.004, smooth=False):
        a, b = sorted((X(x0), X(x1)))
        box(f"{tag}{n}", a, y0, b, y1, z0, z1, mat, bevel, smooth)

    # Bath: a hollow tub along the window wall
    bx("tubouter", 450, 109, 551, 168, 0.0, 0.52, "ceramic", bevel=0.02, smooth=True)
    bx("tubwater", 458, 117, 543, 160, 0.40, 0.505, "water", bevel=0.03, smooth=True)
    # WC
    bx("wctank", 472, 196, 504, 210, 0.0, 0.82, "ceramic", bevel=0.015, smooth=True)
    ecyl(f"{tag}wcbowl", X(488), 230, 0.17, 0.22, 0.0, 0.42, "ceramic", bevel=0.01)
    ecyl(f"{tag}wcseat", X(488), 230, 0.175, 0.225, 0.42, 0.45, "ceramic", bevel=0.01)
    # Vanity and basin
    bx("vanity", 512, 266, 551, 324, 0.0, 0.82, "oakfurn", bevel=0.006)
    bx("vtop", 510, 264, 551, 326, 0.82, 0.86, "quartz", bevel=0.004)
    ecyl(f"{tag}basin", X(531), 295, 0.14, 0.2, 0.86, 0.98, "ceramic", bevel=0.01)
    ecyl(f"{tag}tap", X(546), 295, 0.015, 0.015, 0.86, 1.06, "steel")
    # Towel on a heated rail
    bx("rail", 444, 220, 448, 270, 0.6, 1.2, "steel", bevel=0.003)
    bx("towel", 446, 224, 452, 266, 0.7, 1.15, "lavender" if mx is None else "linen", bevel=0.01, smooth=True)


bathroom("ba1", None)
bathroom("ba2", 750)

# Kitchen: navy cabinetry with quartz tops, island with hob, fridge column, stools
box("krunR", 1308, 572, 1371, 791, 0.08, 0.88, "navycab", bevel=0.004)
box("krunRplinth", 1312, 572, 1371, 791, 0.0, 0.08, "blackmetal", bevel=0.0)
box("ktopR", 1304, 568, 1371, 791, 0.88, 0.92, "quartz", bevel=0.003)
box("krunB", 1000, 728, 1308, 791, 0.08, 0.88, "navycab", bevel=0.004)
box("krunBplinth", 1000, 732, 1308, 791, 0.0, 0.08, "blackmetal", bevel=0.0)
box("ktopB", 996, 724, 1308, 791, 0.88, 0.92, "quartz", bevel=0.003)
for y in range(600, 791, 46):
    box(f"kdoorR{y}", 1307.4, y - 0.3, 1308, y + 0.3, 0.1, 0.86, "blackmetal", bevel=0.0)
for x in range(1046, 1308, 46):
    box(f"kdoorB{x}", x - 0.3, 727.4, x + 0.3, 728, 0.1, 0.86, "blackmetal", bevel=0.0)
box("sink", 1318, 636, 1360, 690, 0.80, 0.921, "steel", bevel=0.01)
ecyl("ktap", 1364, 663, 0.016, 0.016, 0.92, 1.18, "steel")
box("fridge", 772, 722, 846, 791, 0.0, H - 0.04, "steel", bevel=0.01)
box("fridgeline", 772, 721.5, 846, 722, 0.9, 0.905, "blackmetal", bevel=0.0)
box("island", 1012, 614, 1173, 708, 0.08, 0.88, "navycab", bevel=0.004)
box("islandplinth", 1016, 618, 1169, 704, 0.0, 0.08, "blackmetal", bevel=0.0)
box("itop", 1006, 608, 1179, 714, 0.88, 0.92, "quartz", bevel=0.003)
box("hob", 1018, 618, 1080, 704, 0.92, 0.926, "blackglass", bevel=0.002)
for cx, cy in ((1034, 636), (1062, 636), (1034, 686), (1062, 686)):
    ecyl(f"ring{cx}{cy}", cx, cy, 0.075, 0.075, 0.926, 0.928, "frame")
ecyl("fruitbowl", 1140, 660, 0.12, 0.12, 0.92, 0.98, "ceramic")
for k, (dx, dy) in enumerate(((-4, -3), (4, -2), (0, 4))):
    ball(f"fruit{k}", 1140 + dx, 660 + dy, 1.0, 0.04, 0.04, 0.04, "leaf" if k % 2 else "kraft")
for x in (1040, 1090, 1140):
    ecyl(f"stool{x}", x, 594, 0.17, 0.17, 0.64, 0.68, "walnut", bevel=0.005)
    ecyl(f"stoolpost{x}", x, 594, 0.025, 0.025, 0.0, 0.64, "blackmetal")
    ecyl(f"stoolbase{x}", x, 594, 0.14, 0.14, 0.0, 0.015, "blackmetal")

# Store / utility: shelving with boxes, washing machine
box("shelfside", 624, 548, 650, 552, 0.0, H - 0.03, "oakfurn", bevel=0.0)
box("shelfside2", 624, 780, 650, 784, 0.0, H - 0.03, "oakfurn", bevel=0.0)
for z in (0.15, 0.5, 0.85, 1.2):
    box(f"shelf{z}", 624, 548, 650, 784, z, z + 0.025, "oakfurn", bevel=0.002)
for k, (y0, y1, z) in enumerate(((560, 600, 0.175), (610, 660, 0.175), (575, 630, 0.525), (690, 740, 0.525), (600, 650, 0.875), (700, 770, 0.175))):
    box(f"crate{k}", 627, y0, 647, y1, z, z + 0.22, "kraft", bevel=0.004)
box("washer", 684, 734, 744, 792, 0.0, 0.85, "ceramic", bevel=0.01)
ecyl("washerdoor", 714, 792, 0.17, 0.004, 0.25, 0.6, "blackglass")

# Entrance: the distribution board on the wall, doormat, coat bench
box("db", 469.5, 640, 476, 706, 0.95, 1.27, "navycab", bevel=0.004)
box("dbled", 475.8, 696, 476.4, 700, 1.22, 1.24, "leaf", bevel=0.0)
box("mat", 534, 758, 598, 786, 0.012, 0.03, "rug2", bevel=0.004)
box("bench", 470, 548, 506, 618, 0.0, 0.45, "oakfurn", bevel=0.006)
box("runner", 520, 462, 1040, 498, 0.012, 0.022, "wool", bevel=0.003)

# Stair: first flight rising east, landing, second flight cut at the wall height
for i in range(9):
    x0 = 1206 + i * 20
    box(f"step{i}", x0, 486, 1384 if i == 8 else x0 + 20, 550, 0.0, 0.13 * (i + 1), "oak", bevel=0.003)
box("landing", 1384, 418, 1410, 550, 0.0, 1.17, "oak", bevel=0.003)
if FULL:
    for i in range(9):
        x1 = 1384 - i * 20
        box(f"step2_{i}", x1 - 20, 418, x1, 482, 0.0, min(H - 0.05, 1.17 + 0.13 * (i + 1)), "oak", bevel=0.003)
    box("stairwall", 1206, 482, 1384, 486, 0.0, 1.17, "plaster", bevel=0.0)
else:
    box("flight2", 1206, 418, 1384, 482, 0.0, H, "plaster", bevel=0.0)
    box("flight2cap", 1206, 418, 1384, 482, H, H + 0.006, "cut", bevel=0.0)
    box("stairwall", 1206, 482, 1384, 486, 0.0, H, "plaster", bevel=0.0)
    box("stairwallcap", 1206, 482, 1384, 486, H, H + 0.006, "cut", bevel=0.0)
box("handrail", 1206, 546, 1384, 549, 0.9, 0.94, "walnut", bevel=0.004)

# --------------------------------------------------------------------------------------------------------------------
# Ground, light, camera, render
# --------------------------------------------------------------------------------------------------------------------
gb = bmesh.new()
bmesh.ops.create_grid(gb, x_segments=1, y_segments=1, size=60)
for vert in gb.verts:
    vert.co.z = -0.22
ground = obj_from_bm("ground", gb, "slab")
ground.cycles.is_shadow_catcher = True

sun_data = bpy.data.lights.new("sun", "SUN")
sun_data.energy = 2.6
sun_data.angle = math.radians(9)
sun_data.color = (1.0, 0.95, 0.88)
sun = bpy.data.objects.new("sun", sun_data)
COLL.objects.link(sun)
sun.rotation_euler = (math.radians(42), 0, math.radians(-128))

fill_data = bpy.data.lights.new("fill", "AREA")
fill_data.energy = 500
fill_data.size = 12
fill = bpy.data.objects.new("fill", fill_data)
COLL.objects.link(fill)
fill.location = (7.5, -16, 12)
fill.rotation_euler = (math.radians(50), 0, 0)
fill.cycles_visibility.camera = False
fill.cycles_visibility.glossy = False

world = bpy.data.worlds.new("world")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.88, 0.91, 0.98, 1)
bg.inputs["Strength"].default_value = 0.7

cx, cy = XY(755, 430)
target = bpy.data.objects.new("target", None)
COLL.objects.link(target)
target.location = (cx, cy, 0.25)
cam_data = bpy.data.cameras.new("cam")
cam_data.lens = 58
cam = bpy.data.objects.new("cam", cam_data)
COLL.objects.link(cam)
az, el, dist = math.radians(14), math.radians(60), 33.0
cam.location = (cx + dist * math.sin(az) * math.cos(el), cy - dist * math.cos(az) * math.cos(el), dist * math.sin(el))
tr = cam.constraints.new("TRACK_TO")
tr.target = target
tr.track_axis = "TRACK_NEGATIVE_Z"
tr.up_axis = "UP_Y"
scene.camera = cam

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 3
scene.cycles.transmission_bounces = 6
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.cycles.blur_glossy = 1.0
scene.render.tile_x = 64
scene.render.tile_y = 64
scene.render.resolution_x = WIDTH
scene.render.resolution_y = WIDTH // 2
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.view_settings.view_transform = "Filmic"
scene.view_settings.look = "Medium High Contrast"
scene.view_settings.exposure = -0.1
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "16"
scene.render.filepath = OUT

# Denoise in the compositor (Open Image Denoise), keeping the alpha for the shadow catcher.
vl = bpy.context.view_layer
vl.cycles.denoising_store_passes = True
scene.use_nodes = True
nt = scene.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
rl = nt.nodes.new("CompositorNodeRLayers")
dn = nt.nodes.new("CompositorNodeDenoise")
sa = nt.nodes.new("CompositorNodeSetAlpha")
comp = nt.nodes.new("CompositorNodeComposite")
nt.links.new(rl.outputs["Noisy Image"] if "Noisy Image" in rl.outputs else rl.outputs["Image"], dn.inputs["Image"])
nt.links.new(rl.outputs["Denoising Normal"], dn.inputs["Normal"])
nt.links.new(rl.outputs["Denoising Albedo"], dn.inputs["Albedo"])
nt.links.new(dn.outputs["Image"], sa.inputs["Image"])
nt.links.new(rl.outputs["Alpha"], sa.inputs["Alpha"])
nt.links.new(sa.outputs["Image"], comp.inputs["Image"])

bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
