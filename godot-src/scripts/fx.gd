class_name FX
extends RefCounted
## Small drawn pieces: health bars, slashes, sparks, damage numbers, the chest and the temple decorations.

## A rounded bar that slides to its new value.
class Bar extends Control:
	var value := 1.0
	var shown := 1.0
	var color := Color("#3a8f5e")
	var back := Color("#d9ccb2")
	func _init(v := 1.0, c := Color("#3a8f5e")) -> void:
		value = clampf(v, 0, 1)
		shown = value
		color = c
		custom_minimum_size = Vector2(40, 10)
		mouse_filter = Control.MOUSE_FILTER_IGNORE
	func set_value(v: float) -> void:
		value = clampf(v, 0, 1)
		var tw := create_tween()
		tw.tween_property(self, "shown", value, 0.35)
		tw.parallel().tween_callback(queue_redraw).set_delay(0.0)
	func _process(_d: float) -> void:
		queue_redraw()
	func _draw() -> void:
		var r := Rect2(Vector2.ZERO, size)
		draw_style_box(_sb(back), r)
		if shown > 0.001:
			draw_style_box(_sb(color), Rect2(Vector2.ZERO, Vector2(maxf(size.y, size.x * shown), size.y)))
	func _sb(c: Color) -> StyleBoxFlat:
		var s := StyleBoxFlat.new()
		s.bg_color = c
		s.set_corner_radius_all(int(size.y / 2))
		return s

## A sword trail that sweeps across a fighter.
class Slash extends Control:
	var c := Color.WHITE
	var prog := 0.0
	var alpha := 1.0
	var big := false
	func _draw() -> void:
		var L := size.x * (1.5 if big else 1.3) * prog
		var h := 10.0 if big else 6.0
		var x0 := size.x * (-0.25 if big else -0.15)
		var y := size.y * 0.4
		var cols := [Color(c, 0), c, Color.WHITE, c, Color(c, 0)]
		for i in 4:
			var a := x0 + L * i / 4.0
			var b := x0 + L * (i + 1) / 4.0
			var ca: Color = cols[i]
			var cb: Color = cols[i + 1]
			ca.a *= alpha
			cb.a *= alpha
			var th := h * (0.5 if i == 0 or i == 3 else 1.0)
			draw_polygon(PackedVector2Array([Vector2(a, y - th / 2), Vector2(b, y - th / 2), Vector2(b, y + th / 2), Vector2(a, y + th / 2)]), PackedColorArray([ca, cb, cb, ca]))
		draw_line(Vector2(x0, y), Vector2(x0 + L, y), Color(c, 0.25 * alpha), h * 3)
	func _set_p(v: float) -> void:
		prog = v
		queue_redraw()
	func _set_a(v: float) -> void:
		alpha = v
		queue_redraw()

static func slash(host: Control, c: Color, ang: float, big := false) -> void:
	var s := Slash.new()
	s.c = c
	s.big = big
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	host.add_child(s)
	s.set_anchors_preset(Control.PRESET_FULL_RECT)
	s.size = host.size
	s.pivot_offset = host.size / 2
	s.rotation = deg_to_rad(ang)
	s.z_index = 4
	var tw := s.create_tween()
	tw.tween_method(s._set_p, 0.0, 1.0, 0.16)
	tw.tween_method(s._set_a, 1.0, 0.0, 0.29)
	tw.tween_callback(s.queue_free)

## Sparks flying out from the middle of a node.
class Burst extends Control:
	var parts: Array = []
	var t := 0.0
	func _process(d: float) -> void:
		t += d
		if t > 0.95:
			queue_free()
		queue_redraw()
	func _draw() -> void:
		var k := clampf(t / 0.9, 0, 1)
		var e := 1.0 - pow(1.0 - k, 3)
		for p in parts:
			var pos: Vector2 = size / 2 + p["v"] * e
			var r := 4.0 * (1.0 - 0.8 * e)
			draw_circle(pos, r * 2.2, Color(p["c"], 0.25 * (1 - k)))
			draw_circle(pos, r, Color(p["c"], 1 - k))

static func burst(host: Control, c: Color, n: int) -> void:
	var b := Burst.new()
	b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for i in n:
		var a := randf() * TAU
		var d := 50 + randf() * 100
		b.parts.append({"v": Vector2(cos(a), sin(a)) * d, "c": c})
	host.add_child(b)
	b.set_anchors_preset(Control.PRESET_FULL_RECT)
	b.size = host.size
	b.z_index = 5

## A damage number that floats up and fades.
static func num(host: Control, t: String, c: Color, big := false) -> void:
	var l := Label.new()
	l.text = t
	l.add_theme_color_override("font_color", c)
	l.add_theme_color_override("font_outline_color", Color.BLACK)
	l.add_theme_constant_override("outline_size", 6)
	l.add_theme_font_size_override("font_size", 34 if big else 24)
	l.add_theme_font_override("font", UITheme.bold)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.z_index = 6
	host.add_child(l)
	l.reset_size()
	l.position = Vector2(host.size.x / 2 - l.size.x / 2, host.size.y * 0.18)
	var tw := l.create_tween()
	tw.tween_property(l, "position:y", l.position.y - 56, 0.9).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(l, "modulate:a", 0.0, 0.9)
	tw.tween_callback(l.queue_free)

## A coloured flash over a node.
static func flash(host: Control, c: Color, dur := 0.5) -> void:
	var r := ColorRect.new()
	r.color = c
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.z_index = 7
	host.add_child(r)
	r.set_anchors_preset(Control.PRESET_FULL_RECT)
	r.size = host.size
	var tw := r.create_tween()
	tw.tween_property(r, "modulate:a", 0.0, dur)
	tw.tween_callback(r.queue_free)

## Shakes a node about its place.
static func quake(n: Control) -> void:
	var p := n.position
	var tw := n.create_tween()
	for o in [Vector2(-7, 3), Vector2(7, -3), Vector2(-4, 2), Vector2(3, -1), Vector2.ZERO]:
		tw.tween_property(n, "position", p + o, 0.06)

## The treasure chest (120 x 100 drawing units), with a lid that swings open.
class Chest extends Control:
	var a := Color("#b87333")
	var d := Color("#7a4a22")
	var lid := 0.0       # 0 shut, 1 open
	func _draw() -> void:
		var k := size.x / 120.0
		draw_set_transform(Vector2(0, size.y - 100 * k), 0, Vector2(k, k))
		var gold := Color("#ffd166")
		draw_style_box(_rr(a, 5), Rect2(15, 45, 90, 45))
		draw_rect(Rect2(15, 62, 90, 6), d)
		draw_style_box(_rr(gold, 2), Rect2(54, 54, 12, 16))
		if lid > 0.05:
			draw_rect(Rect2(19, 40, 82, 7), Color(1, 0.93, 0.6, minf(1.0, lid * 1.5)))
		var ang := deg_to_rad(-28.0 * lid)
		var piv := Vector2(15, 45)
		var t := Transform2D(0.0, Vector2(0, size.y - 100 * k)) * Transform2D(0.0, Vector2(k, k), 0.0, Vector2.ZERO) * Transform2D(0.0, piv) * Transform2D(ang, Vector2(-6.0 * lid, -30.0 * lid)) * Transform2D(0.0, -piv)
		draw_set_transform_matrix(t)
		var pts := PackedVector2Array([Vector2(15, 45), Vector2(15, 32)])
		pts.append_array(P.quad(Vector2(15, 32), Vector2(15, 8), Vector2(60, 8), 8))
		pts.append_array(P.quad(Vector2(60, 8), Vector2(105, 8), Vector2(105, 32), 8))
		pts.append(Vector2(105, 45))
		draw_colored_polygon(pts, d)
		draw_rect(Rect2(54, 36, 12, 12), gold)
	func _rr(c: Color, r: int) -> StyleBoxFlat:
		var s := StyleBoxFlat.new()
		s.bg_color = c
		s.set_corner_radius_all(r)
		return s
	func set_lid(v: float) -> void:
		lid = v
		queue_redraw()

## A soft round glow (for the chest aura).
static func glow_texture(c: Color) -> GradientTexture2D:
	var g := Gradient.new()
	g.set_color(0, c)
	g.set_color(1, Color(c, 0))
	g.set_offset(1, 0.65)
	var t := GradientTexture2D.new()
	t.gradient = g
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(1.0, 0.5)
	t.width = 256
	t.height = 256
	return t

## The temple roof edge and red lantern at the top of the page.
class Header extends Control:
	func _draw() -> void:
		var w := size.x
		var k := w / 800.0
		var dark := Color("#1c1210")
		var gold := Color("#c9a227")
		var red := Color("#7a1512")
		var roof := PackedVector2Array([Vector2(0, 0), Vector2(w, 0), Vector2(w, 22)])
		roof.append_array(P.quad(Vector2(w, 22), Vector2(w - 10 * k, 30), Vector2(w - 20 * k, 34), 6))
		roof.append(Vector2(20 * k, 34))
		roof.append_array(P.quad(Vector2(20 * k, 34), Vector2(10 * k, 30), Vector2(0, 22), 6))
		draw_colored_polygon(roof, dark)
		draw_rect(Rect2(0, 30, w, 5), gold)
		draw_rect(Rect2(0, 35, w, 11), red)
		draw_line(Vector2(0, 40), Vector2(w, 40), Color(gold, 0.6), 1)
		# lantern (84 x 130 units) hanging in the middle
		var lx := w / 2 - 42
		var ly := 30.0
		draw_set_transform(Vector2(lx, ly + 6), 0, Vector2.ONE)
		draw_rect(Rect2(36, 0, 12, 14), Color(0, 0, 0, 0.0))
		draw_set_transform(Vector2(lx, ly), 0, Vector2.ONE)
		draw_rect(Rect2(36, 0, 12, 14), dark)
		draw_rect(Rect2(18, 12, 48, 9), dark)
		var body := PackedVector2Array()
		body.append_array(P.quad(Vector2(14, 22), Vector2(42, 12), Vector2(70, 22), 8))
		body.append_array(P.quad(Vector2(70, 22), Vector2(82, 66), Vector2(70, 108), 10))
		body.append_array(P.quad(Vector2(70, 108), Vector2(42, 118), Vector2(14, 108), 8))
		body.append_array(P.quad(Vector2(14, 108), Vector2(2, 66), Vector2(14, 22), 10))
		draw_colored_polygon(body, Color("#d42a1e"))
		for row in [[22, 12, 22], [40, 30, 40], [66, 56, 66], [92, 82, 92], [108, 98, 108]]:
			var xs := 14.0 if row[0] in [22, 108] else (12.0 if row[0] in [40, 92] else 10.0)
			draw_polyline(P.quad(Vector2(xs, row[0]), Vector2(42, row[1]), Vector2(84 - xs, row[2]), 10), red, 1.3, true)
		draw_rect(Rect2(18, 104, 48, 12), dark)
		draw_rect(Rect2(38, 116, 8, 14), gold)
		var f: Font = UITheme.title
		for i in 2:
			var ch: String = ["雷", "門"][i]
			var sz := 20
			var ws := f.get_string_size(ch, HORIZONTAL_ALIGNMENT_LEFT, -1, sz)
			draw_string(f, Vector2(42 - ws.x / 2, 46 + 28 * i), ch, HORIZONTAL_ALIGNMENT_LEFT, -1, sz, dark)

## A side pagoda silhouette (150 x 300 units).
class Pagoda extends Control:
	func _draw() -> void:
		var k := size.y / 300.0
		draw_set_transform(Vector2.ZERO, 0, Vector2(k, k))
		var dk := Color("#1c1210")
		var r1 := Color("#8d1a14")
		var r2 := Color("#a81d17")
		var gold := Color("#c9a227")
		draw_rect(Rect2(72, 0, 6, 40), dk)
		draw_colored_polygon(PackedVector2Array([Vector2(75, 36), Vector2(45, 60), Vector2(105, 60)]), dk)
		draw_colored_polygon(PackedVector2Array([Vector2(75, 60), Vector2(41, 68), Vector2(109, 68)]), dk)
		draw_colored_polygon(PackedVector2Array([Vector2(30, 68), Vector2(120, 68), Vector2(132, 82), Vector2(18, 82)]), dk)
		draw_rect(Rect2(42, 82, 66, 26), r1)
		draw_colored_polygon(PackedVector2Array([Vector2(26, 108), Vector2(124, 108), Vector2(138, 124), Vector2(12, 124)]), dk)
		draw_rect(Rect2(38, 124, 74, 28), r2)
		draw_colored_polygon(PackedVector2Array([Vector2(20, 152), Vector2(130, 152), Vector2(146, 170), Vector2(4, 170)]), dk)
		draw_rect(Rect2(34, 170, 82, 30), r1)
		draw_colored_polygon(PackedVector2Array([Vector2(14, 200), Vector2(136, 200), Vector2(150, 220), Vector2(0, 220)]), dk)
		draw_rect(Rect2(28, 220, 94, 80), r2)
		draw_colored_polygon(PackedVector2Array([Vector2(8, 220), Vector2(142, 220), Vector2(150, 232), Vector2(0, 232)]), dk)
		for rc in [Rect2(50, 90, 8, 12), Rect2(92, 90, 8, 12), Rect2(46, 132, 8, 14), Rect2(96, 132, 8, 14), Rect2(66, 260, 18, 40)]:
			draw_rect(rc, gold)
