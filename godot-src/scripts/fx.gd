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
## A lacquered treasure box (in the style of a karabitsu): black-lacquer body in the chest's colour,
## gold corner fittings, a round crest plate tied with a red cord, and a lid that lifts away.
class Chest extends Control:
	var a := Color("#b87333")   # main lacquer colour
	var d := Color("#7a4a22")   # deep shade
	var lid := 0.0       # 0 shut, 1 open
	var glow := 0.0      # light spilling out of the open box
	func _draw() -> void:
		var k := size.x / 120.0
		var base := Vector2(0, size.y - 100 * k)
		draw_set_transform(base, 0, Vector2(k, k))
		var gold := Color("#e9c46a")
		var gold_d := Color("#a8842a")
		var ink := Color("#160b09")
		var body_top := a.lerp(Color.WHITE, 0.12)
		var body_bot := d.lerp(ink, 0.35)
		# shadow and legs
		_ellipse(Vector2(60, 95), 52, 6, Color(0, 0, 0, 0.35))
		for x in [20.0, 92.0]:
			draw_colored_polygon(PackedVector2Array([Vector2(x, 84), Vector2(x + 8, 84), Vector2(x + 7, 94), Vector2(x + 1, 94)]), ink)
			draw_rect(Rect2(x, 90, 8, 2), gold_d)
		# body with a lacquer sheen
		var bp := PackedVector2Array([Vector2(12, 50), Vector2(108, 50), Vector2(106, 88), Vector2(14, 88)])
		draw_polygon(bp, PackedColorArray([body_top, body_top, body_bot, body_bot]))
		draw_polygon(PackedVector2Array([Vector2(18, 52), Vector2(40, 52), Vector2(30, 86), Vector2(22, 86)]), PackedColorArray([Color(1, 1, 1, 0.16), Color(1, 1, 1, 0.0), Color(1, 1, 1, 0.0), Color(1, 1, 1, 0.08)]))
		# maki-e waves in faint gold
		for row in 2:
			for i in 6 - row:
				var c := Vector2(22 + i * 16 + row * 8, 80 - row * 7)
				draw_arc(c, 6, PI, TAU, 10, Color(gold, 0.22), 1.0, true)
		# gold bands and corner fittings
		draw_rect(Rect2(12, 50, 96, 3), gold)
		draw_rect(Rect2(14, 85, 92, 3), gold_d)
		for cx in [12.0, 98.0]:
			draw_rect(Rect2(cx, 50, 10, 4), gold)
			draw_rect(Rect2(cx + (0.0 if cx < 50 else 6.0), 50, 4, 12), gold)
			draw_rect(Rect2(cx + (2.0 if cx < 50 else 0.0), 78, 8, 10), gold_d)
		# open-box light
		if lid > 0.02:
			var ga := clampf(lid * 1.4, 0, 1) * (0.7 + 0.3 * glow)
			draw_polygon(PackedVector2Array([Vector2(16, 49), Vector2(104, 49), Vector2(98, 44), Vector2(22, 44)]), PackedColorArray([Color(1, 0.95, 0.7, ga), Color(1, 0.95, 0.7, ga), Color(1, 1, 0.9, ga), Color(1, 1, 0.9, ga)]))
			draw_polygon(PackedVector2Array([Vector2(24, 46), Vector2(96, 46), Vector2(110, -40), Vector2(10, -40)]), PackedColorArray([Color(1, 0.93, 0.6, 0.45 * ga), Color(1, 0.93, 0.6, 0.45 * ga), Color(1, 0.93, 0.6, 0.0), Color(1, 0.93, 0.6, 0.0)]))
		# crest plate with a red cord and tassel
		draw_line(Vector2(60, 46), Vector2(60, 62), Color("#b3261e"), 3)
		_crest(Vector2(60, 64), 9, gold, gold_d, ink)
		var cord := Color("#c0392b")
		draw_polyline(PackedVector2Array([Vector2(56, 70), Vector2(52, 76), Vector2(54, 80)]), cord, 2, true)
		draw_polyline(PackedVector2Array([Vector2(64, 70), Vector2(68, 77), Vector2(66, 81)]), cord, 2, true)
		draw_colored_polygon(PackedVector2Array([Vector2(52, 80), Vector2(56, 80), Vector2(57, 88), Vector2(51, 88)]), cord)
		draw_colored_polygon(PackedVector2Array([Vector2(64, 81), Vector2(68, 81), Vector2(69, 89), Vector2(63, 89)]), cord)
		# lid: lifts and tips back as it opens
		var up := -26.0 * lid
		var squash := 1.0 - 0.55 * lid
		var t := Transform2D(0.0, Vector2(k, k), 0.0, base) * Transform2D(0.0, Vector2(0, 50 + up)) * Transform2D(0.0, Vector2(1.0, squash), 0.0, Vector2.ZERO) * Transform2D(0.0, Vector2(0, -50))
		draw_set_transform_matrix(t)
		var lp := PackedVector2Array([Vector2(8, 50), Vector2(8, 38)])
		lp.append_array(P.quad(Vector2(8, 38), Vector2(10, 28), Vector2(24, 27), 6))
		lp.append_array(P.quad(Vector2(96, 27), Vector2(110, 28), Vector2(112, 38), 6))
		lp.append(Vector2(112, 50))
		var lc := PackedColorArray()
		for q in lp:
			lc.append(body_top.lerp(Color.WHITE, 0.1) if q.y < 34 else d)
		draw_polygon(lp, lc)
		draw_rect(Rect2(8, 47, 104, 3), gold)
		draw_rect(Rect2(14, 30, 92, 2), Color(gold, 0.85))
		for cx in [8.0, 100.0]:
			draw_rect(Rect2(cx, 30, 12, 4), gold)
			draw_rect(Rect2(cx + (0.0 if cx < 50 else 8.0), 30, 4, 18), gold)
		# small kamon on the lid
		draw_circle(Vector2(60, 39), 5, Color(gold, 0.9))
		draw_circle(Vector2(60, 39), 3.2, d)
		for i in 3:
			var ang := TAU * i / 3.0 - PI / 2
			draw_circle(Vector2(60, 39) + Vector2(cos(ang), sin(ang)) * 1.6, 1.1, gold)
	func _crest(c: Vector2, r: float, g: Color, gd: Color, ink: Color) -> void:
		draw_circle(c, r + 1.5, gd)
		draw_circle(c, r, g)
		draw_circle(c, r * 0.62, ink)
		# three-comma crest (mitsudomoe), simplified
		for i in 3:
			var ang := TAU * i / 3.0 + glow * 0.0
			var p := c + Vector2(cos(ang), sin(ang)) * r * 0.3
			draw_circle(p, r * 0.22, g)
			draw_arc(p, r * 0.32, ang + 0.6, ang + 2.2, 6, g, 1.4, true)
	func _ellipse(c: Vector2, rx: float, ry: float, col: Color) -> void:
		var pts := PackedVector2Array()
		for i in 24:
			var t := TAU * i / 24.0
			pts.append(c + Vector2(cos(t) * rx, sin(t) * ry))
		draw_colored_polygon(pts, col)
	func set_lid(v: float) -> void:
		lid = v
		queue_redraw()
	func set_glow(v: float) -> void:
		glow = v
		queue_redraw()

## One slot-machine reel: item names whirl down past a window until stop_on() lands it on the prize.
class Reel extends Control:
	signal landed
	var pool := []        # [text, colour] pairs to whirl through
	var la: Label
	var lb: Label
	var off := 0.0
	var speed := 1500.0
	var fin := []
	var stage := 0        # 0 spinning, 1 prize queued, 2 prize showing, 3 landed
	func _init() -> void:
		clip_contents = true
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		la = _mk()
		lb = _mk()
	func _mk() -> Label:
		var l := Label.new()
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		l.add_theme_font_size_override("font_size", 13)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(l)
		return l
	var fsz := 13
	var running := false  # set true when the chest opens
	func _ready() -> void:
		for l in [la, lb]:
			l.add_theme_font_size_override("font_size", fsz)
		la.text = "?"
		la.add_theme_color_override("font_color", Color("#c9a227"))
		la.add_theme_font_size_override("font_size", 30)
		la.size = size
		resized.connect(func():
			if stage == 0 and not running:
				la.size = size)
		lb.text = ""
	func _fill(l: Label) -> void:
		if pool.is_empty():
			return
		var x: Array = pool.pick_random()
		l.text = str(x[0])
		l.add_theme_color_override("font_color", x[1])
	func stop_on(text: String, c: Color) -> void:
		if stage == 0:
			fin = [text, c]
			stage = 1
	func now() -> void:
		## Lands at once (for Skip).
		if stage >= 3:
			return
		fin = fin if not fin.is_empty() else ["", Color.WHITE]
		la.text = str(fin[0])
		la.add_theme_color_override("font_color", fin[1])
		la.modulate.a = 1
		off = 0
		stage = 3
		_lay()
		landed.emit()
	func _process(delta: float) -> void:
		if stage >= 3 or size.y <= 0 or not running:
			return
		if la.text == "?":
			la.add_theme_font_size_override("font_size", fsz)
			_fill(la)
			_fill(lb)
		off += speed * delta
		if stage >= 1:
			speed = maxf(520.0, speed - 2600.0 * delta)
		while off >= size.y and stage < 3:
			off -= size.y
			la.text = lb.text
			la.add_theme_color_override("font_color", lb.get_theme_color("font_color"))
			if stage == 2:
				# the prize has reached the window
				off = 0
				stage = 3
				_lay()
				var tw := create_tween()
				la.position.y = 10
				tw.tween_property(la, "position:y", 0.0, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
				landed.emit()
				return
			if stage == 1:
				lb.text = str(fin[0])
				lb.add_theme_color_override("font_color", fin[1])
				stage = 2
			else:
				_fill(lb)
		_lay()
	func _lay() -> void:
		for l in [la, lb]:
			l.size = size
		la.position = Vector2(0, off)
		lb.position = Vector2(0, off - size.y)
		var blur := 0.65 if stage < 3 else 1.0
		la.modulate.a = blur
		lb.modulate.a = blur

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
