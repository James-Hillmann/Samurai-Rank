extends Node
## Music and sound effects (autoload "A"). Every sound is made by tools/make_sounds.py.
## The player's choices are kept in G.M: "mus" (music on) and "sfx" (sound effects on).

const SFX := ["tick", "click", "land0", "land1", "land2", "land3", "land4", "land5", "open", "hit", "hurt", "crit",
	"swish", "coin", "gong", "win", "lose", "level", "ambush"]
const VOL := {"tick": -9.0, "click": -14.0, "coin": -10.0, "swish": -8.0, "open": -4.0, "gong": -3.0, "ambush": -2.0}
const MUSIC_DB := -11.0

var _s := {}
var _pool: Array[AudioStreamPlayer] = []
var _next := 0
var _last := {}
var _mus: AudioStreamPlayer
var _mus_name := ""
var _fade: Tween

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for n in SFX:
		var st = load("res://audio/%s.wav" % n)
		if st:
			_s[n] = st
	for i in 10:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_pool.append(p)
	_mus = AudioStreamPlayer.new()
	_mus.volume_db = MUSIC_DB
	add_child(_mus)
	# every button in the game gives a soft wooden tap
	get_tree().node_added.connect(func(nd):
		if nd is BaseButton and not nd.has_meta("quiet"):
			nd.pressed.connect(func(): play("click")))

## Browsers keep sound locked until the first tap, so start the music again on that tap.
var _unlocked := false
func _input(e: InputEvent) -> void:
	if (e is InputEventMouseButton or e is InputEventScreenTouch) and e.pressed and AudioServer.is_bus_mute(0):
		AudioServer.set_bus_mute(0, false)
	if _unlocked:
		return
	if (e is InputEventMouseButton or e is InputEventScreenTouch) and e.pressed:
		_unlocked = true
		if mus_on() and _mus_name != "" and _mus.stream:
			_mus.stop()
			_mus.play()

func sfx_on() -> bool:
	return int(G.M.get("sfx", 1)) == 1

func mus_on() -> bool:
	return int(G.M.get("mus", 1)) == 1

## Plays an effect. gap (seconds) stops the same sound firing too often, e.g. the reel ticks.
func play(n: String, pitch := 1.0, db := 0.0, gap := 0.0) -> void:
	if not sfx_on() or not _s.has(n):
		return
	var now := Time.get_ticks_msec() / 1000.0
	if gap > 0.0 and now - float(_last.get(n, -10.0)) < gap:
		return
	_last[n] = now
	var p := _pool[_next]
	_next = (_next + 1) % _pool.size()
	p.stream = _s[n]
	p.pitch_scale = pitch
	p.volume_db = float(VOL.get(n, -6.0)) + db
	p.play()

## Starts a music loop ("calm" or "battle"), fading from whatever was playing. "" stops the music.
func music(n: String) -> void:
	if n == _mus_name and (_mus.playing or not mus_on()):
		return
	_mus_name = n
	if not mus_on() or n == "":
		_mus.stop()
		return
	var st = load("res://audio/music_%s.wav" % n)
	if st == null:
		return
	if _fade:
		_fade.kill()
	_mus.stream = st
	_mus.volume_db = -40.0
	_mus.play()
	_fade = create_tween()
	_fade.tween_property(_mus, "volume_db", MUSIC_DB, 1.2)

func set_music(on: bool) -> void:
	G.M["mus"] = 1 if on else 0
	G.save()
	var n := _mus_name
	_mus_name = ""
	if on:
		music(n if n != "" else "calm")
	else:
		_mus.stop()
		_mus_name = n

func set_sfx(on: bool) -> void:
	G.M["sfx"] = 1 if on else 0
	G.save()

# Leaving the browser or the tab silences the game, and coming back brings the sound back.
func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_APPLICATION_PAUSED:
		AudioServer.set_bus_mute(0, true)
	elif what == NOTIFICATION_APPLICATION_FOCUS_IN or what == NOTIFICATION_APPLICATION_RESUMED:
		AudioServer.set_bus_mute(0, false)
