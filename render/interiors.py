"""
Interiors for the lighting walkthrough (render/walkthrough.py): one warm, contemporary-minimal house.

Cream plaster, natural oak, beige and taupe upholstery, warm marble, slatted oak joinery, black and brushed-brass
details. Executed inside the namespace of render/residence.py's building part, so it reuses its helpers (box, ecyl,
ball, obj_from_bm, principled, XY, MATS) and builds into that namespace's collection. Positions follow the same plan
coordinates (px, 1 px = 1 cm); nothing here changes the plan, the lighting layout or the camera paths.

No light-emitting fittings are added here: every light in the walkthrough comes from the electrical drawing.
"""
import math

import bmesh
import bpy

FULLH = H  # noqa: F821  wall height of this build (provided by residence.py)

# In the cutaway, nothing may stand above the cut: clip everything to just below it.
_box, _ecyl, _ball = box, ecyl, ball  # noqa: F821
CLIP = FULLH - 0.01


def box(name, px0, py0, px1, py1, z0, z1, mat, bevel=0.004, smooth=False):
    if z0 >= CLIP:
        return None
    return _box(name, px0, py0, px1, py1, z0, min(z1, CLIP), mat, bevel, smooth)


def ecyl(name, pcx, pcy, rx, ry, z0, z1, mat, seg=40, bevel=0.0):
    if z0 >= CLIP:
        return None
    return _ecyl(name, pcx, pcy, rx, ry, z0, min(z1, CLIP), mat, seg, bevel)


def ball(name, pcx, pcy, cz, rx, ry, rz, mat):
    if cz + rz > CLIP:
        return None
    return _ball(name, pcx, pcy, cz, rx, ry, rz, mat)

# --------------------------------------------------------------------------------------------------------------------
# Materials: procedural, so the scene carries no third-party textures.
# --------------------------------------------------------------------------------------------------------------------


def _nodes(m):
    m.use_nodes = True
    nt = m.node_tree
    return nt, nt.nodes["Principled BSDF"]


def oak_material(name, light=True):
    """Natural oak planks: per-plank tone from a brick pattern, grain from a stretched, distorted wave."""
    m = bpy.data.materials.new(name)
    nt, b = _nodes(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.0, 1.0, 1.0)
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.37
    brick.offset_frequency = 1
    base = srgb("#C9A27A") if light else srgb("#8C6446")  # noqa: F821
    alt = srgb("#B98F66") if light else srgb("#7A5539")  # noqa: F821
    brick.inputs["Color1"].default_value = (*base, 1)
    brick.inputs["Color2"].default_value = (*alt, 1)
    brick.inputs["Mortar"].default_value = (*[c * 0.55 for c in alt], 1)
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Mortar Size"].default_value = 0.0018
    brick.inputs["Brick Width"].default_value = 1.6
    brick.inputs["Row Height"].default_value = 0.19
    # Grain: wave bands along the plank, broken up by noise.
    gmap = nt.nodes.new("ShaderNodeMapping")
    gmap.inputs["Scale"].default_value = (0.35, 9.0, 1.0)
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.inputs["Scale"].default_value = 3.0
    wave.inputs["Distortion"].default_value = 9.0
    wave.inputs["Detail"].default_value = 3.0
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 60.0
    noise.inputs["Detail"].default_value = 8.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.82, 0.8, 0.78, 1)
    ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1)
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.blend_type = "MULTIPLY"
    mix.inputs["Fac"].default_value = 1.0
    mix2 = nt.nodes.new("ShaderNodeMixRGB")
    mix2.blend_type = "OVERLAY"
    mix2.inputs["Fac"].default_value = 0.12
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    bump.invert = True
    rough = nt.nodes.new("ShaderNodeMapRange")
    rough.inputs["To Min"].default_value = 0.32
    rough.inputs["To Max"].default_value = 0.5
    L = nt.links.new
    L(tc.outputs["Object"], mp.inputs["Vector"])
    L(mp.outputs["Vector"], brick.inputs["Vector"])
    L(tc.outputs["Object"], gmap.inputs["Vector"])
    L(gmap.outputs["Vector"], wave.inputs["Vector"])
    L(tc.outputs["Object"], noise.inputs["Vector"])
    L(wave.outputs["Fac"], ramp.inputs["Fac"])
    L(brick.outputs["Color"], mix.inputs["Color1"])
    L(ramp.outputs["Color"], mix.inputs["Color2"])
    L(mix.outputs["Color"], mix2.inputs["Color1"])
    L(noise.outputs["Color"], mix2.inputs["Color2"])
    L(mix2.outputs["Color"], b.inputs["Base Color"])
    L(brick.outputs["Fac"], bump.inputs["Height"])
    L(bump.outputs["Normal"], b.inputs["Normal"])
    L(noise.outputs["Fac"], rough.inputs["Value"])
    L(rough.outputs["Result"], b.inputs["Roughness"])
    b.inputs["Specular"].default_value = 0.45
    MATS[name] = m  # noqa: F821
    return m


def marble_material(name, tile=0.0, warm=True):
    """Warm white marble: soft clouding and thin grey veining; optional tile joints (metres)."""
    m = bpy.data.materials.new(name)
    nt, b = _nodes(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1.6
    noise.inputs["Detail"].default_value = 10.0
    noise.inputs["Distortion"].default_value = 1.5
    vein = nt.nodes.new("ShaderNodeTexWave")
    vein.inputs["Scale"].default_value = 2.6
    vein.inputs["Distortion"].default_value = 9.0
    vein.inputs["Detail"].default_value = 6.0
    vramp = nt.nodes.new("ShaderNodeValToRGB")
    vramp.color_ramp.elements[0].position = 0.0
    vramp.color_ramp.elements[0].color = (0.72, 0.69, 0.66, 1)
    vramp.color_ramp.elements[1].position = 0.035
    vramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    cramp = nt.nodes.new("ShaderNodeValToRGB")
    base = srgb("#EFE7DC") if warm else srgb("#EEEDEB")  # noqa: F821
    cramp.color_ramp.elements[0].color = (*[c * 0.93 for c in base], 1)
    cramp.color_ramp.elements[1].color = (*base, 1)
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.blend_type = "MULTIPLY"
    mix.inputs["Fac"].default_value = 0.6
    L = nt.links.new
    L(tc.outputs["Object"], noise.inputs["Vector"])
    L(tc.outputs["Object"], vein.inputs["Vector"])
    L(noise.outputs["Fac"], cramp.inputs["Fac"])
    L(vein.outputs["Fac"], vramp.inputs["Fac"])
    L(cramp.outputs["Color"], mix.inputs["Color1"])
    L(vramp.outputs["Color"], mix.inputs["Color2"])
    out = mix.outputs["Color"]
    if tile:
        br = nt.nodes.new("ShaderNodeTexBrick")
        br.offset = 0.0
        br.inputs["Scale"].default_value = 1.0
        br.inputs["Brick Width"].default_value = tile
        br.inputs["Row Height"].default_value = tile
        br.inputs["Mortar Size"].default_value = 0.002
        br.inputs["Color1"].default_value = (1, 1, 1, 1)
        br.inputs["Color2"].default_value = (0.98, 0.98, 0.98, 1)
        br.inputs["Mortar"].default_value = (0.72, 0.7, 0.67, 1)
        jm = nt.nodes.new("ShaderNodeMixRGB")
        jm.blend_type = "MULTIPLY"
        jm.inputs["Fac"].default_value = 1.0
        L(tc.outputs["Object"], br.inputs["Vector"])
        L(out, jm.inputs["Color1"])
        L(br.outputs["Color"], jm.inputs["Color2"])
        out = jm.outputs["Color"]
    L(out, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.14
    b.inputs["Specular"].default_value = 0.55
    MATS[name] = m  # noqa: F821
    return m


def textured(name, color, rough=0.9, scale=40.0, strength=0.06, spec=0.3, metal=0.0):
    """A flat colour with a fine surface bump: plaster, fabric, wool."""
    m = bpy.data.materials.new(name)
    nt, b = _nodes(m)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular"].default_value = spec
    b.inputs["Metallic"].default_value = metal
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = 8.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    MATS[name] = m  # noqa: F821
    return m


def art_material(name, seed):
    """A quiet monochrome print: soft ink clouds on warm paper."""
    m = bpy.data.materials.new(name)
    nt, b = _nodes(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Location"].default_value = (seed * 3.1, seed * 1.7, 0)
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 2.2
    n.inputs["Detail"].default_value = 6.0
    n.inputs["Distortion"].default_value = 2.0
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = 0.38
    r.color_ramp.elements[0].color = (0.12, 0.12, 0.13, 1)
    r.color_ramp.elements[1].position = 0.62
    r.color_ramp.elements[1].color = (0.86, 0.84, 0.8, 1)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], r.inputs["Fac"])
    nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.85
    MATS[name] = m  # noqa: F821


# Restyle the building's own surfaces in place: cream plaster walls, oak floors, marble in wet areas and kitchen.
for mname, (col, rough_v) in {"plaster": (srgb("#EFE8DD"), 0.9)}.items():  # noqa: F821
    pm = MATS[mname]  # noqa: F821
    nt = pm.node_tree
    pb = nt.nodes["Principled BSDF"]
    pb.inputs["Base Color"].default_value = (*col, 1)
    pb.inputs["Roughness"].default_value = rough_v
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 6.0
    n.inputs["Detail"].default_value = 4.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.006
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], pb.inputs["Normal"])


def _swap(old, new):
    for ob in COLL.objects:  # noqa: F821
        for slot in ob.material_slots:
            if slot.material is MATS[old]:  # noqa: F821
                slot.material = new


oak_material("oakfloor")
marble_material("marblefloor", tile=0.6)
marble_material("marble")
_swap("oak", MATS["oakfloor"])  # noqa: F821
_swap("tile", MATS["marblefloor"])  # noqa: F821
_swap("stone", MATS["marblefloor"])  # noqa: F821
oak_material("oakjoin")
textured("fabric_beige", srgb("#C9BBA8"), rough=0.97, scale=180, strength=0.05)  # noqa: F821
textured("fabric_taupe", srgb("#8E7E6E"), rough=0.97, scale=180, strength=0.05)  # noqa: F821
textured("fabric_cream", srgb("#E6DED2"), rough=0.97, scale=180, strength=0.04)  # noqa: F821
textured("linen", srgb("#F2EEE7"), rough=0.95, scale=120, strength=0.03)  # noqa: F821
textured("duvet", srgb("#EDE7DD"), rough=0.97, scale=60, strength=0.06)  # noqa: F821
textured("wool", srgb("#DCD3C5"), rough=1.0, scale=260, strength=0.18, spec=0.1)  # noqa: F821
textured("stonepot", srgb("#8D877F"), rough=0.8, scale=90, strength=0.25)  # noqa: F821
textured("cabinet", srgb("#B9AC9C"), rough=0.55, scale=20, strength=0.01, spec=0.4)  # noqa: F821
principled("blackmetal2", srgb("#151515"), rough=0.38, metal=0.9)  # noqa: F821
principled("brushedbrass", srgb("#B48A55"), rough=0.32, metal=1.0)  # noqa: F821
principled("steel2", srgb("#C4C5C6"), rough=0.25, metal=1.0)  # noqa: F821
principled("ceramic2", srgb("#F7F6F3"), rough=0.08, spec=0.6)  # noqa: F821
principled("mirror", (0.9, 0.9, 0.9), rough=0.02, metal=1.0)  # noqa: F821
principled("screen", srgb("#0A0A0C"), rough=0.08, spec=0.7)  # noqa: F821
principled("frameblack", srgb("#1A1A1A"), rough=0.5)  # noqa: F821
principled("leaf2", srgb("#3F5A2E"), rough=0.5, spec=0.35)  # noqa: F821
principled("stem", srgb("#56603A"), rough=0.6)  # noqa: F821
principled("book1", srgb("#B7A48B"), rough=0.8)  # noqa: F821
principled("book2", srgb("#5D5249"), rough=0.8)  # noqa: F821
principled("water2", srgb("#DCE4E6"), rough=0.03, spec=0.6)  # noqa: F821
for i in range(4):
    art_material(f"art{i}", i + 1)

# --------------------------------------------------------------------------------------------------------------------
# Shapes beyond boxes and cylinders
# --------------------------------------------------------------------------------------------------------------------


def leaf(name, base, angle, elev, length, width, mat="leaf2"):
    """A curved, tapering leaf from `base` (metres), pointing at compass `angle`, rising at `elev`."""
    bm = bmesh.new()
    n = 10
    ca, sa = math.cos(angle), math.sin(angle)
    rows = []
    for i in range(n + 1):
        t = i / n
        w = width * math.sin(math.pi * min(1, t * 1.05)) * 0.5
        d = length * t
        droop = -0.35 * length * t * t
        cx, cy = base[0] + ca * d * math.cos(elev), base[1] + sa * d * math.cos(elev)
        cz = base[2] + d * math.sin(elev) + droop
        px, py = -sa * w, ca * w
        rows.append((bm.verts.new((cx + px, cy + py, cz + 0.15 * w)), bm.verts.new((cx, cy, cz)), bm.verts.new((cx - px, cy - py, cz + 0.15 * w))))
    for i in range(n):
        a, b = rows[i], rows[i + 1]
        bm.faces.new((a[0], b[0], b[1], a[1]))
        bm.faces.new((a[1], b[1], b[2], a[2]))
    return obj_from_bm(name, bm, mat, smooth=True)  # noqa: F821


def plant(tag, px, py, s=1.0):
    """A tall, broad-leafed plant in a stone pot (smaller in the cutaway, so it stays below the cut)."""
    if FULLH < 2:
        s *= 0.62
    ecyl(f"{tag}pot", px, py, 0.17 * s, 0.17 * s, 0.0, 0.42 * s, "stonepot", bevel=0.02)  # noqa: F821
    ecyl(f"{tag}soil", px, py, 0.15 * s, 0.15 * s, 0.4 * s, 0.41 * s, "book2")  # noqa: F821
    x, y = XY(px, py)  # noqa: F821
    for k in range(9):
        ang = k * 2.4
        h = (0.75 + 0.35 * ((k * 37) % 7) / 7) * s
        ecyl(f"{tag}stem{k}", px + math.cos(ang) * 2, py - math.sin(ang) * 2, 0.008, 0.008, 0.4 * s, 0.4 * s + h * 0.85, "stem")  # noqa: F821
        leaf(f"{tag}leaf{k}", (x + math.cos(ang) * 0.02, y + math.sin(ang) * 0.02, 0.4 * s + h * 0.8), ang, math.radians(35 + (k % 3) * 12), 0.42 * s, 0.16 * s)


def pillow(name, px, py, z, w, d, h, mat):
    """A plump, rounded-square cushion standing upright: w across, d thick, h tall (metres), centred at px, py, z."""
    hw, hd = w * 50, d * 50
    box(name, px - hw, py - hd, px + hw, py + hd, z - h / 2, z + h / 2, mat, min(w, d, h) * 0.45, True)


def frame_art(tag, x0, y0, x1, y1, z0, z1, art, wall_axis):
    """A thin black frame with a print, on a wall. wall_axis 'x' means it hangs on a wall of constant x."""
    box(f"{tag}frame", x0, y0, x1, y1, z0, z1, "frameblack", 0.002)  # noqa: F821
    if wall_axis == "x":
        d = 0.6 if x1 > x0 else -0.6
        box(f"{tag}print", x0 + d, y0 + 2, x1 + d, y1 - 2, z0 + 0.03, z1 - 0.03, art, 0.0)  # noqa: F821
    else:
        d = 0.6 if y1 > y0 else -0.6
        box(f"{tag}print", x0 + 2, y0 + d, x1 - 2, y1 + d, z0 + 0.03, z1 - 0.03, art, 0.0)  # noqa: F821


# --------------------------------------------------------------------------------------------------------------------
# Living room
# --------------------------------------------------------------------------------------------------------------------
box("lv_rug", 636, 192, 864, 372, 0.012, 0.03, "wool", 0.006)  # noqa: F821
# Sofa: black legs, upholstered base, separate seat and back cushions, rounded arms.
for lx, ly in ((664, 162), (826, 162), (664, 206), (826, 206)):
    ecyl(f"lv_sofaleg{lx}{ly}", lx, ly, 0.012, 0.012, 0.0, 0.1, "blackmetal2")  # noqa: F821
box("lv_sofabase", 660, 158, 830, 212, 0.1, 0.4, "fabric_beige", 0.03, True)  # noqa: F821
for x0, x1 in ((660, 676), (814, 830)):
    box(f"lv_arm{x0}", x0, 158, x1, 212, 0.1, 0.64, "fabric_beige", 0.06, True)  # noqa: F821
for j in range(3):
    cx0 = 677 + j * 45.7
    box(f"lv_seat{j}", cx0 + 0.6, 177, cx0 + 45.1, 211, 0.4, 0.52, "fabric_beige", 0.05, True)  # noqa: F821
    box(f"lv_back{j}", cx0 + 0.6, 159, cx0 + 45.1, 178, 0.42, 0.86, "fabric_beige", 0.07, True)  # noqa: F821
for k, (cx, mat) in enumerate(((690, "fabric_taupe"), (712, "fabric_cream"), (796, "fabric_cream"), (818, "fabric_taupe"))):
    pillow(f"lv_pillow{k}", cx, 184, 0.66, 0.4, 0.13, 0.38, mat)
# Armchairs, facing each other across the rug.
for tag, x0, x1, bx in (("lv_ac1", 600, 652, (600, 614)), ("lv_ac2", 848, 900, (886, 900))):
    for ly in (240, 308):
        for lx in (x0 + 4, x1 - 4):
            ecyl(f"{tag}leg{lx}{ly}", lx, ly, 0.011, 0.011, 0.0, 0.12, "blackmetal2")  # noqa: F821
    box(f"{tag}base", x0, 234, x1, 314, 0.12, 0.4, "fabric_cream", 0.035, True)  # noqa: F821
    box(f"{tag}back", bx[0], 234, bx[1], 314, 0.38, 0.8, "fabric_cream", 0.06, True)  # noqa: F821
    for ay0, ay1 in ((234, 246), (302, 314)):
        box(f"{tag}arm{ay0}", x0, ay0, x1, ay1, 0.38, 0.6, "fabric_cream", 0.05, True)  # noqa: F821
    box(f"{tag}cush", min(x0, x1) + (14 if bx[0] == x0 else 2), 246, max(x0, x1) - (2 if bx[0] == x0 else 14), 302, 0.4, 0.5, "fabric_cream", 0.045, True)  # noqa: F821
# Round coffee table: warm marble top on a black pedestal, with a few books and a bowl.
ecyl("lv_tabletop", 745, 289, 0.42, 0.42, 0.36, 0.4, "marble", bevel=0.008)  # noqa: F821
ecyl("lv_tablestem", 745, 289, 0.11, 0.11, 0.02, 0.36, "blackmetal2")  # noqa: F821
ecyl("lv_tablefoot", 745, 289, 0.24, 0.24, 0.0, 0.02, "blackmetal2")  # noqa: F821
box("lv_book1", 718, 270, 744, 290, 0.4, 0.425, "book1", 0.002)  # noqa: F821
box("lv_book2", 720, 272, 742, 288, 0.425, 0.445, "book2", 0.002)  # noqa: F821
ecyl("lv_bowl", 765, 300, 0.1, 0.1, 0.4, 0.46, "ceramic2", bevel=0.01)  # noqa: F821
# Wall-hung slatted oak media unit and television, between the two wall lights.
box("lv_media", 676, 404, 816, 421, 0.22, 0.56, "oakjoin", 0.004)  # noqa: F821
for x in range(680, 816, 5):
    box(f"lv_slat{x}", x, 403.4, x + 0.4, 404, 0.24, 0.54, "book2", 0.0)  # noqa: F821
box("lv_tv", 698, 418, 794, 421, 0.9, 1.44, "screen", 0.004)  # noqa: F821
box("lv_tvbezel", 697.5, 420.8, 794.5, 421, 0.895, 1.445, "blackmetal2", 0.0)  # noqa: F821
plant("lv_pl1", 588, 88)
plant("lv_pl2", 912, 88)
frame_art("lv_art", 569, 200, 571, 310, 1.25, 1.85, "art0", "x")
# Hall-side art on the living room's south wall, seen in the hall shot.
frame_art("hl_art1", 660, 439, 740, 441, 1.3, 1.8, "art1", "y")
frame_art("hl_art2", 760, 439, 840, 441, 1.3, 1.8, "art2", "y")

# --------------------------------------------------------------------------------------------------------------------
# Dining
# --------------------------------------------------------------------------------------------------------------------
box("dn_rug", 186, 486, 342, 714, 0.012, 0.028, "wool", 0.006)  # noqa: F821
box("dn_top", 216, 514, 312, 686, 0.72, 0.765, "oakjoin", 0.006)  # noqa: F821
for lx, ly in ((222, 524), (302, 524), (222, 672), (302, 672)):
    box(f"dn_leg{lx}{ly}", lx, ly, lx + 4, ly + 4, 0.0, 0.72, "blackmetal2", 0.002)  # noqa: F821


def dining_chair(tag, x0, y0, x1, y1, back):
    for lx, ly in ((x0 + 2, y0 + 2), (x1 - 4, y0 + 2), (x0 + 2, y1 - 4), (x1 - 4, y1 - 4)):
        box(f"{tag}leg{lx}{ly}", lx, ly, lx + 2, ly + 2, 0.0, 0.44, "oakjoin", 0.0015)  # noqa: F821
    box(f"{tag}seat", x0, y0, x1, y1, 0.44, 0.5, "fabric_taupe", 0.025, True)  # noqa: F821
    bx = {"l": (x0, y0 + 1, x0 + 4, y1 - 1), "r": (x1 - 4, y0 + 1, x1, y1 - 1), "t": (x0 + 1, y0, x1 - 1, y0 + 4), "b": (x0 + 1, y1 - 4, x1 - 1, y1)}[back]
    box(f"{tag}back", *bx, 0.5, 0.86, "fabric_taupe", 0.02, True)  # noqa: F821


for j, y in enumerate((536, 586, 636)):
    dining_chair(f"dn_cl{j}", 192, y, 214, y + 30, "l")
    dining_chair(f"dn_cr{j}", 314, y, 336, y + 30, "r")
dining_chair("dn_ct", 249, 490, 279, 512, "t")
dining_chair("dn_cb", 249, 688, 279, 710, "b")
box("dn_side", 176, 744, 348, 784, 0.14, 0.8, "oakjoin", 0.004)  # noqa: F821
for x in range(180, 346, 5):
    box(f"dn_slat{x}", x, 743.4, x + 0.4, 744, 0.17, 0.77, "book2", 0.0)  # noqa: F821
for lx in (182, 340):
    box(f"dn_sideleg{lx}", lx, 748, lx + 3, 780, 0.0, 0.14, "blackmetal2", 0.0)  # noqa: F821
ecyl("dn_vase", 300, 764, 0.07, 0.07, 0.8, 1.12, "ceramic2", bevel=0.01)  # noqa: F821
for k in range(5):
    ecyl(f"dn_twig{k}", 300 + (k - 2) * 1.5, 764 + (k % 2) * 1.5, 0.003, 0.003, 1.1, 1.55 + k * 0.04, "stem")  # noqa: F821
ecyl("dn_bowl", 264, 600, 0.16, 0.16, 0.765, 0.82, "ceramic2", bevel=0.012)  # noqa: F821
frame_art("dn_art", 180, 409, 340, 411, 1.2, 1.75, "art3", "y")
plant("dn_pl", 112, 430, 0.9)

# --------------------------------------------------------------------------------------------------------------------
# Bedrooms (the second mirrors the first about the living room's centre line)
# --------------------------------------------------------------------------------------------------------------------


def bedroom(tag, mirror):
    X = (lambda x: x) if not mirror else (lambda x: 1500 - x)

    def bx(n, x0, y0, x1, y1, z0, z1, mat, bev=0.004, smooth=False):
        a, b = sorted((X(x0), X(x1)))
        box(f"{tag}{n}", a, y0, b, y1, z0, z1, mat, bev, smooth)  # noqa: F821

    bx("rug", 190, 168, 372, 352, 0.012, 0.03, "wool", 0.006)
    bx("plinth", 156, 192, 318, 328, 0.0, 0.08, "blackmetal2", 0.0)
    bx("base", 150, 186, 322, 334, 0.08, 0.4, "fabric_cream", 0.035, True)
    bx("mattress", 153, 189, 320, 331, 0.4, 0.56, "linen", 0.05, True)
    # Duvet with a soft fold at the top, a taupe throw across the foot.
    bx("duvet", 196, 187, 323, 333, 0.52, 0.6, "duvet", 0.06, True)
    bx("fold", 196, 187, 210, 333, 0.58, 0.62, "linen", 0.04, True)
    bx("throw", 284, 184, 318, 336, 0.6, 0.63, "fabric_taupe", 0.03, True)
    # Channel-tufted headboard, below the window sill.
    for k in range(9):
        y0 = 180 + k * 17.8
        bx(f"head{k}", 141, y0 + 0.4, 151, y0 + 17.4, 0.1, 0.95, "fabric_cream", 0.045, True)
    for k, (yc, mat, sz) in enumerate(((222, "linen", 0.5), (298, "linen", 0.5), (232, "fabric_taupe", 0.4), (288, "fabric_taupe", 0.4))):
        pillow(f"{tag}pillow{k}", X(166 + (9 if sz < 0.5 else 0)), yc, 0.72 + (0.02 if sz < 0.5 else 0), 0.14, sz * 1.25, 0.4 if sz == 0.5 else 0.34, mat)
    # Nightstands with two drawers and brass pulls, a book and a small vase on each.
    for j, (y0, y1) in enumerate(((140, 180), (340, 380))):
        bx(f"stand{j}", 142, y0, 184, y1, 0.0, 0.52, "oakjoin", 0.004)
        for dz in (0.17, 0.35):
            bx(f"standline{j}{dz}", 184, y0 + 2, 184.4, y1 - 2, dz, dz + 0.004, "book2", 0.0)
            bx(f"standpull{j}{dz}", 184.2, (y0 + y1) / 2 - 6, 185.2, (y0 + y1) / 2 + 6, dz + 0.07, dz + 0.085, "brushedbrass", 0.001)
        bx(f"book{j}", 150, y0 + 6, 170, y0 + 22, 0.52, 0.55, "book1" if j else "book2", 0.002)
        ecyl(f"{tag}vase{j}", X(172), y0 + 30, 0.04, 0.04, 0.52, 0.68, "ceramic2", bevel=0.006)  # noqa: F821
    # Full-height oak wardrobe with shadow-gap doors and long black pulls.
    bx("ward", 392, 118, 432, 254, 0.0, FULLH - 0.02, "oakjoin", 0.003)
    for k, y in enumerate((152, 186, 220)):
        bx(f"wardgap{k}", 391.4, y - 0.3, 392, y + 0.3, 0.02, FULLH - 0.04, "book2", 0.0)
        bx(f"wardpull{k}", 391, y - 4, 391.6, y - 2, 0.9, 1.5, "blackmetal2", 0.0)
    # Desk under the window and its chair.
    bx("desk", 298, 108, 374, 152, 0.73, 0.76, "oakjoin", 0.003)
    for lx in (300, 370):
        bx(f"deskleg{lx}", lx, 110, lx + 2.5, 150, 0.0, 0.73, "blackmetal2", 0.0)
    bx("chairseat", 322, 156, 350, 184, 0.45, 0.5, "fabric_taupe", 0.02, True)
    bx("chairback", 322, 180, 350, 184, 0.5, 0.85, "fabric_taupe", 0.02, True)
    for lx, ly in ((324, 158), (346, 158), (324, 180), (346, 180)):
        bx(f"chairleg{lx}{ly}", lx, ly, lx + 2, ly + 2, 0.0, 0.45, "blackmetal2", 0.0)


bedroom("b1", False)
bedroom("b2", True)

# --------------------------------------------------------------------------------------------------------------------
# Bathrooms
# --------------------------------------------------------------------------------------------------------------------


def bathroom(tag, mirror):
    X = (lambda x: x) if not mirror else (lambda x: 1500 - x)

    def bx(n, x0, y0, x1, y1, z0, z1, mat, bev=0.004, smooth=False):
        a, b = sorted((X(x0), X(x1)))
        box(f"{tag}{n}", a, y0, b, y1, z0, z1, mat, bev, smooth)  # noqa: F821

    bx("tubside", 449, 109, 551, 170, 0.0, 0.52, "marble", 0.006)
    bx("tub", 456, 116, 544, 163, 0.3, 0.522, "ceramic2", 0.05, True)
    bx("water", 459, 119, 541, 160, 0.46, 0.505, "water2", 0.04, True)
    ecyl(f"{tag}spout", X(500), 112, 0.012, 0.012, 0.52, 0.62, "brushedbrass")  # noqa: F821
    # Wall-hung oak vanity with a marble top, vessel basin, brass tap and a framed mirror.
    bx("vanity", 512, 262, 551, 326, 0.42, 0.82, "oakjoin", 0.004)
    bx("vtop", 509, 260, 551, 328, 0.82, 0.85, "marble", 0.003)
    ecyl(f"{tag}basin", X(531), 294, 0.16, 0.2, 0.85, 0.97, "ceramic2", bevel=0.02)  # noqa: F821
    ecyl(f"{tag}basinin", X(531), 294, 0.13, 0.17, 0.92, 0.971, "water2", bevel=0.01)  # noqa: F821
    ecyl(f"{tag}tap", X(546), 294, 0.012, 0.012, 0.85, 1.1, "brushedbrass")  # noqa: F821
    bx("mirror", 549, 266, 551, 322, 1.05, 1.75, "mirror", 0.0)
    bx("mirrorframe", 550, 264, 551.4, 324, 1.03, 1.77, "blackmetal2", 0.0)
    # Wall-hung WC with a concealed cistern and a brass flush plate.
    bx("cistern", 443, 196, 451, 222, 0.0, 1.1, "plaster", 0.0)
    ecyl(f"{tag}wc", X(470), 210, 0.19, 0.17, 0.3, 0.42, "ceramic2", bevel=0.03)  # noqa: F821
    bx("flush", 451, 205, 451.6, 215, 0.95, 1.05, "brushedbrass", 0.0)
    # Brass towel rail with a linen towel.
    bx("rail", 444, 236, 446, 256, 1.1, 1.13, "brushedbrass", 0.0)
    bx("towel", 446, 236, 449, 256, 0.75, 1.12, "linen", 0.01, True)


bathroom("ba1", False)
bathroom("ba2", True)

# --------------------------------------------------------------------------------------------------------------------
# Kitchen: taupe joinery with shadow-gap doors and brass pulls, marble worktops, an oak-clad island.
# --------------------------------------------------------------------------------------------------------------------


def run_doors(tag, x0, y0, x1, y1, along_x, front, z0=0.1, z1=0.86, width=60):
    """Individual door fronts with 4 mm shadow gaps along a run, and a brass pull on each."""
    span = (x1 - x0) if along_x else (y1 - y0)
    n = max(1, round(span / width))
    step = span / n
    for k in range(n):
        if along_x:
            a, b = x0 + k * step + 0.2, x0 + (k + 1) * step - 0.2
            box(f"{tag}door{k}", a, front - 2, b, front, z0, z1, "cabinet", 0.002)  # noqa: F821
            box(f"{tag}pull{k}", (a + b) / 2 - 8, front - 2.8, (a + b) / 2 + 8, front - 2, z1 - 0.07, z1 - 0.055, "brushedbrass", 0.001)  # noqa: F821
        else:
            a, b = y0 + k * step + 0.2, y0 + (k + 1) * step - 0.2
            box(f"{tag}door{k}", front, a, front + 2, b, z0, z1, "cabinet", 0.002)  # noqa: F821
            box(f"{tag}pull{k}", front - 0.8, (a + b) / 2 - 8, front, (a + b) / 2 + 8, z1 - 0.07, z1 - 0.055, "brushedbrass", 0.001)  # noqa: F821


box("kt_runR", 1310, 572, 1371, 791, 0.1, 0.86, "cabinet", 0.0)  # noqa: F821
box("kt_runRplinth", 1314, 572, 1371, 791, 0.0, 0.1, "blackmetal2", 0.0)  # noqa: F821
run_doors("kt_R", 1308, 574, 1310, 789, False, 1308)
box("kt_topR", 1304, 568, 1371, 791, 0.86, 0.9, "marble", 0.003)  # noqa: F821
box("kt_runB", 1000, 731, 1308, 791, 0.1, 0.86, "cabinet", 0.0)  # noqa: F821
box("kt_runBplinth", 1000, 735, 1308, 791, 0.0, 0.1, "blackmetal2", 0.0)  # noqa: F821
run_doors("kt_B", 1002, 731, 1306, 731, True, 731)
box("kt_topB", 996, 727, 1308, 791, 0.86, 0.9, "marble", 0.003)  # noqa: F821
box("kt_sink", 1318, 634, 1362, 690, 0.78, 0.901, "steel2", 0.008)  # noqa: F821
ecyl("kt_tap", 1366, 662, 0.014, 0.014, 0.9, 1.22, "brushedbrass")  # noqa: F821
box("kt_spout", 1350, 659, 1367, 665, 1.19, 1.215, "brushedbrass", 0.003)  # noqa: F821
# Tall oak column housing the fridge, full height with shadow gaps.
box("kt_tall", 770, 720, 848, 791, 0.0, FULLH - 0.02, "oakjoin", 0.003)  # noqa: F821
box("kt_tallgap", 770, 719.4, 848, 720, 0.9, 0.904, "book2", 0.0)  # noqa: F821
box("kt_tallpull", 840, 718.6, 842, 719.4, 0.6, 1.6, "brushedbrass", 0.0)  # noqa: F821
# Island: oak cladding, marble top with waterfall ends, black glass hob.
box("kt_island", 1014, 616, 1171, 706, 0.0, 0.88, "oakjoin", 0.003)  # noqa: F821
box("kt_itop", 1004, 606, 1181, 716, 0.88, 0.92, "marble", 0.003)  # noqa: F821
for x0 in (1004, 1177):
    box(f"kt_fall{x0}", x0, 606, x0 + 4, 716, 0.0, 0.88, "marble", 0.002)  # noqa: F821
box("kt_hob", 1020, 620, 1082, 702, 0.92, 0.926, "blackglass", 0.002)  # noqa: F821
for cx, cy in ((1036, 638), (1064, 638), (1036, 684), (1064, 684)):
    ecyl(f"kt_ring{cx}{cy}", cx, cy, 0.08, 0.08, 0.926, 0.928, "frame")  # noqa: F821
box("kt_board", 1110, 640, 1150, 668, 0.92, 0.94, "oakjoin", 0.004)  # noqa: F821
ecyl("kt_bowl", 1158, 690, 0.12, 0.12, 0.92, 0.98, "ceramic2", bevel=0.01)  # noqa: F821
for k, (dx, dy) in enumerate(((-4, -3), (4, -2), (0, 4))):
    ball(f"kt_fruit{k}", 1158 + dx, 690 + dy, 1.0, 0.04, 0.04, 0.04, "leaf2" if k % 2 else "kraft")  # noqa: F821
for x in (1044, 1092, 1140):
    ecyl(f"kt_stool{x}", x, 594, 0.19, 0.19, 0.66, 0.72, "fabric_taupe", bevel=0.02)  # noqa: F821
    for dx, dy in ((-10, -10), (10, -10), (-10, 10), (10, 10)):
        ecyl(f"kt_stleg{x}{dx}{dy}", x + dx, 594 + dy, 0.009, 0.009, 0.0, 0.66, "blackmetal2")  # noqa: F821
    for dy in (-10, 10):
        box(f"kt_strest{x}{dy}", x - 10, 594 + dy - 0.6, x + 10, 594 + dy + 0.6, 0.24, 0.25, "blackmetal2", 0.0)  # noqa: F821

# --------------------------------------------------------------------------------------------------------------------
# Entrance, store and hall
# --------------------------------------------------------------------------------------------------------------------
# The distribution board, on the entrance wall where the drawing puts it.
box("en_db", 469.5, 640, 477, 706, 1.0, 1.42, "ceramic2", 0.004)  # noqa: F821
box("en_dbdoor", 476.8, 644, 477.4, 702, 1.04, 1.38, "frameblack", 0.0)  # noqa: F821
box("en_bench", 470, 548, 508, 618, 0.36, 0.42, "oakjoin", 0.003)  # noqa: F821
for ly in (552, 612):
    box(f"en_benchleg{ly}", 472, ly, 506, ly + 2, 0.0, 0.36, "blackmetal2", 0.0)  # noqa: F821
box("en_mat", 534, 756, 598, 786, 0.012, 0.028, "wool", 0.004)  # noqa: F821
box("hl_runner", 520, 461, 1040, 499, 0.012, 0.024, "wool", 0.004)  # noqa: F821
plant("hl_pl", 1074, 512, 0.8)
box("st_shelf", 622, 546, 652, 786, 0.0, FULLH - 0.05, "oakjoin", 0.003)  # noqa: F821
box("st_washer", 684, 734, 744, 792, 0.0, 0.85, "ceramic2", 0.01)  # noqa: F821
ecyl("st_washerdoor", 714, 792, 0.17, 0.004, 0.25, 0.6, "blackglass")  # noqa: F821

# --------------------------------------------------------------------------------------------------------------------
# Skirting: a slim painted skirting along the inside face of every wall run (doorways are already gaps in the runs).
# --------------------------------------------------------------------------------------------------------------------


def _inside(px, py):
    """Point-in-polygon against the building footprint (plan px)."""
    poly_ = FOOTPRINT  # noqa: F821
    inside = False
    for k in range(len(poly_)):
        (x1, y1), (x2, y2) = poly_[k], poly_[(k + 1) % len(poly_)]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1:
            inside = not inside
    return inside


if FULL:  # noqa: F821
    hw = T * 100 / 2  # noqa: F821
    for i, (x0, y0, x1, y1) in enumerate(WALLS):  # noqa: F821
        horiz = y0 == y1
        lo, hi = (min(x0, x1), max(x0, x1)) if horiz else (min(y0, y1), max(y0, y1))
        if hi - lo < 4:
            continue
        for side in (-1, 1):
            off = side * (hw + 0.75)
            mid = (lo + hi) / 2
            if horiz and not _inside(mid, y0 + off * 2):
                continue
            if not horiz and not _inside(x0 + off * 2, mid):
                continue
            if horiz:
                box(f"sk{i}{side}", lo - hw, y0 + off - 0.75, hi + hw, y0 + off + 0.75, 0.0, 0.08, "linen", 0.0)
            else:
                box(f"sk{i}{side}", x0 + off - 0.75, lo - hw, x0 + off + 0.75, hi + hw, 0.0, 0.08, "linen", 0.0)
    # Door leaves, standing open as the drawing shows them: oak-veneered with brass levers.
    for i, (a, b, o) in enumerate(DOORS):  # noqa: F821
        w = math.hypot(b[0] - a[0], b[1] - a[1]) - 4
        ex, ey = a[0] + o[0] * w, a[1] + o[1] * w
        if o[0]:
            box(f"dr{i}", min(a[0], ex), a[1] - 2, max(a[0], ex), a[1] + 2, 0.0, 2.08, "oakjoin", 0.002)  # noqa: F821
            lx = ex - o[0] * 6
            box(f"drh{i}", lx - 0.5, a[1] - 3.5, lx + 0.5, a[1] + 3.5, 1.0, 1.02, "brushedbrass", 0.0)  # noqa: F821
        else:
            box(f"dr{i}", a[0] - 2, min(a[1], ey), a[0] + 2, max(a[1], ey), 0.0, 2.08, "oakjoin", 0.002)  # noqa: F821
            ly = ey - o[1] * 6
            box(f"drh{i}", a[0] - 3.5, ly - 0.5, a[0] + 3.5, ly + 0.5, 1.0, 1.02, "brushedbrass", 0.0)  # noqa: F821
