extends Node
## Loads the ByteBox samurai strips and works out how each look recolours and gears them.

const PG := {"DARK": 1, "MAIN": 2, "ROBE": 3, "SKIN": 4, "HAT": 5, "TAN": 6, "BELT": 7, "FX": 8, "CAP": 9, "FACE": 10}
const ANIMS := ["idle", "attack1", "attack2", "attack3", "block"]
const SHADER := preload("res://shaders/recolor.gdshader")

var info: Dictionary = {}     # paint.json: ref colours, frame size, per-animation frames and hat positions
var tex: Dictionary = {}      # anim -> strip texture
var gtex: Dictionary = {}     # anim -> group map texture
var fw := 453.0
var fh := 300.0

func _ready() -> void:
	var f := FileAccess.open("res://art/painted/paint.json", FileAccess.READ)
	info = JSON.parse_string(f.get_as_text())
	fw = info["fw"]
	fh = info["fh"]
	for a in ANIMS:
		tex[a] = load("res://art/painted/%s.webp" % a)
		gtex[a] = load("res://art/painted/%s_g.webp" % a)

func anim(a: String) -> Dictionary:
	return info["anims"][a]

static func hex(h) -> Color:
	return Color.html(str(h if h != null else "#888888"))

static func mixc(a: Color, b: Color, t: float) -> Color:
	return Color(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t)

static func mulc(a: Color, k: float) -> Color:
	return Color(a.r * k, a.g * k, a.b * k)

static func c8(r: int, g: int, b: int) -> Color:
	return Color8(r, g, b)

func outfit_of(l: Dictionary, cls: String) -> String:
	var ou := int(l.get("o", 0))
	return ["ronin", "bushi", "merchant"][ou - 1] if ou else (cls if cls != "" else "ronin")

## What colour each part of the samurai becomes for a look.
func plan(l: Dictionary, cls: String) -> Dictionary:
	var ot := outfit_of(l, cls)
	var A := hex(l.get("a", "#a3262a"))
	var C := hex(l.get("c", "#d9b24c"))
	var Sk := hex(l.get("s", "#f1d2b3"))
	var h := int(l.get("h", 3))
	var HATS = [c8(34, 30, 38), c8(104, 112, 128), c8(104, 112, 128), null]
	var T := {}
	T[PG.MAIN] = A
	T[PG.FX] = A
	T[PG.ROBE] = mixc(C, c8(150, 140, 140), 0.25)
	T[PG.SKIN] = Sk
	T[PG.FACE] = c8(70, 70, 82) if int(l.get("m", 0)) else Sk
	T[PG.BELT] = mulc(mixc(A, C, 0.5), 0.55)
	T[PG.CAP] = C
	if HATS[h] != null:
		T[PG.HAT] = HATS[h]
	if ot == "bushi":
		T[PG.TAN] = c8(122, 130, 144)
		T[PG.ROBE] = mixc(A, c8(40, 40, 48), 0.45)
	if ot == "merchant":
		T[PG.ROBE] = mixc(C, c8(230, 220, 200), 0.3)
		T[PG.BELT] = c8(201, 154, 46)
	var fn := int(l.get("fn", 0))
	if fn == 1:
		T[PG.ROBE] = mixc(T[PG.ROBE], c8(242, 201, 76), 0.55)
		T[PG.HAT] = mixc(T.get(PG.HAT, c8(115, 81, 48)), c8(242, 201, 76), 0.45)
	if fn == 2:
		T[PG.ROBE] = c8(30, 26, 34)
		T[PG.HAT] = c8(24, 20, 28)
		T[PG.BELT] = c8(150, 30, 50)
	return {"T": T, "ot": ot, "A": A, "C": C, "S": Sk, "h": h, "l": l}

static func luma(c: Color) -> float:
	return (0.3 * c.r + 0.59 * c.g + 0.11 * c.b) * 255.0

## A material that recolours the strips for this plan.
func material_for(pl: Dictionary) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = SHADER
	var tg := PackedVector3Array()
	var has := PackedFloat32Array()
	var rl := PackedFloat32Array()
	tg.resize(11)
	has.resize(11)
	rl.resize(11)
	var ref: Dictionary = info["ref"]
	for g in 11:
		var k := str(g)
		if pl["T"].has(g) and ref.has(k):
			var t: Color = pl["T"][g]
			var lt := luma(t)
			if lt < 55.0:
				var add := (55.0 - lt) * 0.6 / 255.0
				t = Color(t.r + add, t.g + add, t.b + add)
			tg[g] = Vector3(t.r, t.g, t.b)
			has[g] = 1.0
			var rc: Array = ref[k]
			rl[g] = 0.3 * rc[0] + 0.59 * rc[1] + 0.11 * rc[2]
	m.set_shader_parameter("tgt", tg)
	m.set_shader_parameter("has", has)
	m.set_shader_parameter("rl", rl)
	var pat := 1 if pl["ot"] == "bushi" else (2 if pl["ot"] == "merchant" else 0)
	m.set_shader_parameter("pat", pat)
	var lace := mixc(pl["C"], Color.WHITE, 0.15)
	m.set_shader_parameter("lace", Vector3(lace.r, lace.g, lace.b))
	m.set_shader_parameter("fw", fw)
	return m

func shadow_material(c: Color) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = SHADER
	m.set_shader_parameter("silhouette", c)
	return m

# ---------- gear drawing (in frame pixels) ----------
const K := Color(0.102, 0.063, 0.125)

static func quad(p0: Vector2, c: Vector2, p1: Vector2, n := 10) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in range(1, n + 1):
		var t := float(i) / n
		out.append(p0.lerp(c, t).lerp(c.lerp(p1, t), t))
	return out

static func shape(ci: CanvasItem, pts: PackedVector2Array, fill: Color, stroke := K, w := 2.0) -> void:
	if pts.size() >= 3:
		var tri := Geometry2D.triangulate_polygon(pts)
		if tri.size() > 0:
			ci.draw_colored_polygon(pts, fill)
	var closed := pts.duplicate()
	closed.append(pts[0])
	if w > 0:
		ci.draw_polyline(closed, stroke, w, true)

static func ellipse(c: Vector2, rx: float, ry: float, n := 48) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in n + 1:
		var a := TAU * i / n
		out.append(c + Vector2(cos(a) * rx, sin(a) * ry))
	return out

func gear_behind(ci: CanvasItem, pl: Dictionary, m: Dictionary) -> void:
	var l: Dictionary = pl["l"]
	var W: float = m["w"]
	var cx: float = m["cx"]
	var cy: float = m["cy"]
	var nx := cx
	var ny: float = cy if m["d"] else cy + 0.32 * W
	if int(l.get("sun", 0)):
		ci.draw_circle(Vector2(cx, cy + 0.12 * W), 0.66 * W, Color(192 / 255.0, 38 / 255.0, 45 / 255.0, 0.88))
		ci.draw_circle(Vector2(cx, cy + 0.12 * W), 0.5 * W, Color(246 / 255.0, 239 / 255.0, 230 / 255.0, 0.22))
	if int(l.get("au", 0)):
		var ex: float = (m["bx0"] + m["bx1"]) / 2.0
		var ey: float = (m["by0"] + m["by1"]) / 2.0 + 4
		var e := ellipse(Vector2(ex, ey), minf(140, (m["bx1"] - m["bx0"]) / 2.0 + 10), (m["by1"] - m["by0"]) / 2.0 + 6)
		for gw in [[16.0, 0.10], [10.0, 0.16], [6.0, 0.25]]:
			ci.draw_polyline(e, Color(0.56, 0.83, 1.0, gw[1]), gw[0], true)
		ci.draw_polyline(e, Color(0.56, 0.83, 1.0, 0.7), 3.0, true)
	if int(l.get("mt", 0)):
		var colr := mulc(pl["C"], 0.8)
		var bot: float = m["by1"] - 18
		var pts := PackedVector2Array([Vector2(nx + 0.12 * W, ny), Vector2(nx - 0.2 * W, ny - 2)])
		pts.append_array(quad(Vector2(nx - 0.2 * W, ny - 2), Vector2(nx - 0.62 * W, ny + 0.5 * (bot - ny)), Vector2(nx - 0.78 * W, bot)))
		for i in 5:
			pts.append(Vector2(nx - 0.78 * W + (i + 0.5) * 0.15 * W, bot + (-10 if i % 2 else 6)))
		pts.append(Vector2(nx - 0.05 * W, bot - 14))
		shape(ci, pts, colr, K, 2.5)
	if int(l.get("x", 0)):
		var bx := cx - 0.16 * W
		var by := cy + 0.04 * W
		var p0 := Vector2(bx - 0.07 * W, by)
		var pts := PackedVector2Array([p0])
		pts.append_array(quad(p0, Vector2(bx - 0.2 * W, by + 0.3 * W), Vector2(bx - 0.12 * W, by + 0.62 * W)))
		pts.append_array(quad(Vector2(bx - 0.12 * W, by + 0.62 * W), Vector2(bx - 0.02 * W, by + 0.36 * W), Vector2(bx + 0.08 * W, by + 0.02 * W)))
		shape(ci, pts, Color("#231d2a"), K, 2.0)
	if int(l.get("bs", 0)):
		for d in [0.0, 0.09]:
			ci.draw_line(Vector2(cx - 0.02 * W + d * W, cy + 0.6 * W), Vector2(cx - 0.6 * W + d * W, cy - 0.22 * W), Color("#24242b"), 0.055 * W, true)
			ci.draw_line(Vector2(cx - 0.6 * W + d * W, cy - 0.22 * W), Vector2(cx - 0.66 * W + d * W, cy - 0.3 * W), Color("#d9b24c"), 0.07 * W, true)

func gear_front(ci: CanvasItem, pl: Dictionary, m: Dictionary, base: Transform2D) -> void:
	var l: Dictionary = pl["l"]
	var W: float = m["w"]
	var cr := int(l.get("cr", 0))
	if not (pl["h"] == 2 or cr):
		return
	var t := Transform2D()
	if m["d"]:
		t = Transform2D(0.0, Vector2(m["cx"], m["cy"]))
	else:
		t = Transform2D(deg_to_rad(m["a"]), Vector2(m["px"], m["py"] + 0.06 * W))
	ci.draw_set_transform_matrix(base * t)
	var s: float = 0.55 * W if m["d"] else 0.42 * W
	if pl["h"] == 2:
		for sd in [-1.0, 1.0]:
			var p0 := Vector2(sd * 0.06 * s, 0)
			var pts := PackedVector2Array([p0])
			pts.append_array(quad(p0, Vector2(sd * 0.55 * s, -0.15 * s), Vector2(sd * 0.62 * s, -0.85 * s)))
			pts.append_array(quad(Vector2(sd * 0.62 * s, -0.85 * s), Vector2(sd * 0.4 * s, -0.3 * s), Vector2(sd * 0.02 * s, -0.12 * s)))
			shape(ci, pts, pl["C"], K, 2.2)
	if cr == 1:
		var p0 := Vector2(-0.34 * s, -0.05 * s)
		var pts := PackedVector2Array([p0])
		pts.append_array(quad(p0, Vector2(0, -0.75 * s), Vector2(0.34 * s, -0.05 * s)))
		pts.append_array(quad(Vector2(0.34 * s, -0.05 * s), Vector2(0, -0.42 * s), Vector2(-0.34 * s, -0.05 * s)))
		pts.remove_at(pts.size() - 1)
		shape(ci, pts, Color("#f2c94c"), K, 2.2)
	if cr == 2:
		var red := Color("#e0405f")
		shape(ci, PackedVector2Array([Vector2(0, -0.08 * s), Vector2(-0.12 * s, -0.62 * s), Vector2(0, -0.4 * s), Vector2(0.12 * s, -0.62 * s)]), red, K, 2.2)
		shape(ci, PackedVector2Array([Vector2(-0.12 * s, -0.04 * s), Vector2(-0.4 * s, -0.48 * s), Vector2(-0.1 * s, -0.24 * s)]), red, K, 2.2)
		shape(ci, PackedVector2Array([Vector2(0.12 * s, -0.04 * s), Vector2(0.4 * s, -0.48 * s), Vector2(0.1 * s, -0.24 * s)]), red, K, 2.2)
	ci.draw_set_transform_matrix(base)
