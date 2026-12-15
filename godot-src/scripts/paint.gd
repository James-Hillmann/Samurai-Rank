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
var face: Dictionary = {}     # face.json: the visible face in each frame (from tools/face_points.py)

func _ready() -> void:
	var f := FileAccess.open("res://art/painted/paint.json", FileAccess.READ)
	info = JSON.parse_string(f.get_as_text())
	fw = info["fw"]
	fh = info["fh"]
	if FileAccess.file_exists("res://art/face.json"):
		var ff := FileAccess.open("res://art/face.json", FileAccess.READ)
		var fj = JSON.parse_string(ff.get_as_text())
		if fj is Dictionary:
			face = fj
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

# ---------- facial hair and makeup ----------
## Facial hair ("fh"): 0 none, 1 stubble, 2 moustache, 3 goatee, 4 full beard, 5 long beard, 6 grey long beard.
## Makeup ("mk"): 0 none, 1 red lips, 2 rosy cheeks, 3 lips and cheeks, 4 white powder (oshiroi) with red lips.
## Drawn on the part of the face that shows under the hat, frame by frame, in frame pixels.
func face_front(ci: CanvasItem, pl: Dictionary, a: String, f: int) -> void:
	var l: Dictionary = pl["l"]
	var fh := int(l.get("fh", 0))
	var mk := int(l.get("mk", 0)) if not int(l.get("m", 0)) else 0
	if (fh == 0 and mk == 0) or not face.has(a):
		return
	var fr: Array = face[a]
	if f < 0 or f >= fr.size() or not (fr[f] is Dictionary):
		return
	var F: Dictionary = fr[f]
	var b: Array = F["b"]
	var d := float(F["d"])
	var c := Vector2(float(F["c"][0]) + 0.5, float(F["c"][1]) + 0.5)
	var y0 := float(b[1])
	var h := float(b[3]) - y0 + 1.0
	var w := float(b[2]) - float(b[0]) + 1.0
	var poly := _face_poly(F["r"])
	if poly.size() < 3:
		return
	var hc := Color("#cfc9c0") if fh == 6 else Color("#2b1f22")
	var edge := Color(0.08, 0.05, 0.06, 0.85)
	if mk == 4:
		ci.draw_colored_polygon(poly, Color(0.98, 0.96, 0.93, 0.92))
	if mk == 2 or mk == 3 or mk == 4:
		var ch := c + Vector2(-d * 3.5 - (0.0 if d != 0.0 else 4.0), -h * 0.45)
		for k in 5:
			var rr := 5.5 - k * 1.0
			ci.draw_colored_polygon(ellipse(ch, rr * 1.2, rr * 0.8, 18), Color(1.0, 0.4, 0.5, 0.16 * (0.7 if mk == 4 else 1.0)))
		if d == 0.0:
			var ch2 := ch + Vector2(8.0, 0)
			for k in 5:
				var rr := 5.5 - k * 1.0
				ci.draw_colored_polygon(ellipse(ch2, rr * 1.2, rr * 0.8, 18), Color(1.0, 0.4, 0.5, 0.16))
	if mk == 1 or mk == 3 or mk == 4:
		var lp := c + Vector2(d * 1.0, -maxf(3.0, h * 0.3))
		var lw := 3.4 if mk != 4 else 2.4
		ci.draw_colored_polygon(ellipse(lp, lw, 1.8, 18), Color("#b5162f"))
		ci.draw_colored_polygon(ellipse(lp + Vector2(-0.4, -0.5), lw * 0.5, 0.6, 12), Color(1, 0.6, 0.65, 0.6))
		ci.draw_line(lp + Vector2(-lw * 0.8, 0.1), lp + Vector2(lw * 0.8, 0.1), Color("#5c0a17"), 0.9, true)
	if fh == 0:
		return
	# each column of the face: its top and its jaw
	var lo := {}
	var hi := {}
	for r in F["r"]:
		for k in int(r[2]):
			var x := int(r[0]) + k
			lo[x] = maxi(int(lo.get(x, -1)), int(r[1]))
			hi[x] = mini(int(hi.get(x, 9999)), int(r[1]))
	var xs := lo.keys()
	xs.sort()
	# a band along the jaw: thickness up the face, hang below it (both by distance from the chin)
	var band := func(th0: float, hang0: float, tufts: bool) -> PackedVector2Array:
		var top := PackedVector2Array()
		var bot := PackedVector2Array()
		for x in xs:
			var dist := absf(float(x) + 0.5 - c.x)
			var colh := float(lo[x] - hi[x] + 1)
			var th := minf(colh * 0.6, maxf(1.5, th0 - dist * 0.12))
			var hg := maxf(0.8, hang0 - dist * 0.45)
			if tufts and int(x) % 3 == 0:
				hg += 1.2
			top.append(Vector2(float(x) + 0.5, float(lo[x]) + 1.0 - th))
			bot.append(Vector2(float(x) + 0.5, float(lo[x]) + 1.0 + hg))
		bot.reverse()
		top.append_array(bot)
		return top
	if xs.size() < 2:
		return
	if fh == 1:
		ci.draw_colored_polygon(band.call(3.5, 0.6, false), Color(hc, 0.32))
		return
	if fh >= 4:
		var bd: PackedVector2Array = band.call(4.5, 6.5, true)
		if fh >= 5:
			var tip := c + Vector2(d * 3.0, 24.0)
			var lb := PackedVector2Array([c + Vector2(-6.0, -1.0)])
			lb.append_array(quad(c + Vector2(-6.0, -1.0), c + Vector2(-5.5 + d * 1.0, 12.0), tip + Vector2(-1.5, 0), 10))
			lb.append_array(PackedVector2Array([tip + Vector2(-1.5, 0), tip + Vector2(-0.3, -2.2), tip + Vector2(0.6, 1.0), tip + Vector2(1.6, -1.6)]))
			lb.append_array(quad(tip + Vector2(1.6, -1.6), c + Vector2(5.5 + d * 1.0, 12.0), c + Vector2(6.0, -1.0), 10))
			var mg := Geometry2D.merge_polygons(bd, lb)
			bd = mg[0] if mg.size() > 0 else lb
		if Geometry2D.triangulate_polygon(bd).size() > 0:
			shape(ci, bd, hc, edge, 0.9)
		var sc := Color(hc.lightened(0.3), 0.5) if fh != 6 else Color(hc.darkened(0.3), 0.55)
		var n := 3
		var ln := 20.0 if fh >= 5 else 5.0
		for k in n:
			var x0 := (k - 1) * 2.4
			ci.draw_line(c + Vector2(x0, 1.0), c + Vector2(x0 * 0.5 + d * 2.0, ln), sc, 0.7, true)
	if fh == 3:
		var tp := PackedVector2Array([c + Vector2(-3.6, -2.0), c + Vector2(3.6, -2.0)])
		tp.append_array(quad(c + Vector2(3.6, -2.0), c + Vector2(2.5 + d, 6.0), c + Vector2(d * 1.5, 11.0), 6))
		tp.append_array(quad(c + Vector2(d * 1.5, 11.0), c + Vector2(-2.5 + d, 6.0), c + Vector2(-3.6, -2.0), 6))
		shape(ci, tp, hc, edge, 1.0)
	# moustache with every style but stubble, just above the mouth
	var mo := c + Vector2(d * 1.0, -maxf(3.0, h * 0.3) - 1.6)
	for side in [-1.0, 1.0]:
		var ln2 := 4.5 if side == d or d == 0.0 else 2.6
		var ms := PackedVector2Array([
			mo + Vector2(0, -0.9), mo + Vector2(side * ln2 * 0.6, -1.0), mo + Vector2(side * ln2, 0.4),
			mo + Vector2(side * (ln2 + 0.6), 3.2), mo + Vector2(side * ln2 * 0.7, 1.2), mo + Vector2(0, 0.9)])
		shape(ci, ms, hc, edge, 0.7)

## The outline of the visible face, from its pixel runs.
func _face_poly(runs: Array) -> PackedVector2Array:
	var rows := {}
	for r in runs:
		var y := int(r[1])
		var x0 := float(r[0])
		var x1 := float(r[0]) + float(r[2])
		if rows.has(y):
			rows[y] = Vector2(minf(rows[y].x, x0), maxf(rows[y].y, x1))
		else:
			rows[y] = Vector2(x0, x1)
	var ys := rows.keys()
	ys.sort()
	var left := PackedVector2Array()
	var right := PackedVector2Array()
	for y in ys:
		left.append(Vector2(rows[y].x, y)); left.append(Vector2(rows[y].x, y + 1))
		right.append(Vector2(rows[y].y, y)); right.append(Vector2(rows[y].y, y + 1))
	right.reverse()
	left.append_array(right)
	return left
