extends Node
## All fixed game data: classes, items, chests, boons, bosses, events.
## Same numbers as the browser version of Samurai Rank.

const NS := 35        # stages in a run
const BE := 7         # a boss every 7 stages
const LATE := 0.004   # late-game enemy scaling

var ARM := ["#a3262a", "#2e4a8a", "#2f6b4f", "#4a4a52", "#7a4fa0", "#c27a2c", "#1b6f8a", "#d4af37", "#e8e4d8", "#4d5d73", "#2a2a30"]
var ACC := ["#d9b24c", "#e8e4d8", "#1c1c24", "#c0462e", "#5fb3b3", "#b87333", "#8f1d2c", "#2d6a4f", "#f4d35e"]
var SKIN := ["#f1d2b3", "#d9a679", "#8d5a3b"]

## Earned luxuries: unlocked by reaching a level (lv) or an ascension (asc).
var UL := [
	{"k": "mt", "v": 1, "n": "Mantle", "lv": 5},
	{"k": "cr", "v": 1, "n": "Gold crescent crest", "lv": 8},
	{"k": "bs", "v": 1, "n": "Twin back swords", "lv": 11},
	{"k": "fn", "v": 1, "n": "Gilded finish", "lv": 14},
	{"k": "cr", "v": 2, "n": "Dragon crest", "lv": 16},
	{"k": "sun", "v": 1, "n": "Red sun halo", "asc": 1},
	{"k": "au", "v": 1, "n": "Spirit aura", "asc": 3},
	{"k": "fn", "v": 2, "n": "Obsidian finish", "asc": 5},
]

var PRE := [
	{"n": "Indigo Ashigaru", "a": "#4d5d73", "c": "#1c1c24", "h": 0, "m": 0, "x": 0, "o": 2},
	{"n": "Crimson Shogun", "a": "#a3262a", "c": "#d9b24c", "h": 2, "m": 1, "x": 0, "o": 2},
	{"n": "Rain Ronin", "a": "#2a2a30", "c": "#c0462e", "h": 3, "m": 0, "x": 1, "o": 1},
]

var GN := ["Kenji", "Haru", "Raiden", "Goro", "Tomoe", "Ayame", "Shiro", "Masa"]
var FN := ["Takeda", "Oda", "Mori", "Sanada", "Date", "Hattori", "Kuroda", "Ishida"]

var CL := {
	"ronin": {"n": "Ronin", "d": "+20% attack, +1 attack per level, +5% critical chance", "atk": 1.2, "hp": 1.0, "def": 1.0, "gold": 1.0, "crit": 0.05, "pa": 1, "ph": 0},
	"bushi": {"n": "Bushi", "d": "+30% health, +20% defense, +8% attack, +4 health per level", "atk": 1.08, "hp": 1.3, "def": 1.2, "gold": 1.0, "crit": 0.0, "pa": 0, "ph": 4},
	"merchant": {"n": "Merchant", "d": "+50% gold (+2% per level), +25% dojo income, +15% health, +12% attack, +10% defense", "atk": 1.12, "hp": 1.15, "def": 1.1, "gold": 1.5, "crit": 0.0, "pa": 0, "ph": 0, "idle": 1.25, "gpl": 0.02},
}

var RN := ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"]
var RC := ["#8d97a6", "#3fae68", "#3b8fe0", "#a24bd6", "#e8891c", "#e0405f"]
var RMU := [0.5, 0.8, 1.2, 1.8, 2.7, 4.0]
var SELLB := [6, 15, 40, 110, 300, 800]

var WN := [
	["Bamboo Sword", "Rusty Katana", "Iron Tanto", "Hunter’s Blade", "Dull Wakizashi"],
	["Steel Katana", "Fine Wakizashi", "Ashigaru Blade", "Temple Sword", "Hunter’s Odachi"],
	["Folded-Steel Katana", "Mountain Cleaver", "Crane Blade", "Storm Tachi", "Heron Odachi"],
	["Thunder Katana", "Oni Slayer", "Frostfang Blade", "Shadow Wakizashi", "Heron Tachi"],
	["Kusanagi", "Dragon-Tooth Katana", "Phoenix Blade", "Muramasa’s Echo", "Moonlit Tachi"],
	["Masamune", "Amaterasu’s Edge", "Void Katana", "Celestial Tachi", "Kitsune Fang"],
]
var AN := [
	["Straw Cloak", "Cloth Robe", "Hemp Vest", "Padded Jacket", "Wanderer’s Garb"],
	["Leather Do", "Hide Vest", "Ashigaru Armour", "Cotton Haori", "Bamboo Plate"],
	["Lamellar Armour", "Iron Do", "Temple Guard Plate", "Sentinel Harness", "Mountain Mail"],
	["Samurai Do", "Oni Plate", "Crane Armour", "Thunder Lamellar", "Shadow Garb"],
	["Dragon Plate", "Phoenix Armour", "Moonlit Do", "Daimyo’s Harness", "Jade Lamellar"],
	["Shogun Plate", "Celestial Armour", "Amaterasu Do", "Void Harness", "Kitsune Garb"],
]

var AB_NAMES := {"crit": "Critical chance", "leech": "Lifesteal", "pierce": "Armour piercing", "dodge": "Evasion", "gold": "Gold find", "wis": "Wisdom", "mend": "Mending"}
## Which abilities each kind of gear can roll.
var ABP := {"w": ["crit", "leech", "pierce"], "a": [], "k": ["crit", "dodge", "mend"], "o": ["gold", "wis", "crit", "leech", "dodge", "mend", "pierce"]}
var SN := {"w": "Weapon", "a": "Armour", "k": "Helmet", "o": "Charm"}
var SLOTS := ["w", "a", "k", "o"]
var KN := [
	["Straw Jingasa", "Cloth Hachimaki", "Wicker Hat", "Bamboo Cap", "Leather Headband"],
	["Iron Jingasa", "Ashigaru Helm", "Padded Hood", "Lacquered Cap", "Riveted Helm"],
	["Steel Kabuto", "Crested Helm", "Mountain Helm", "Temple Guard Helm", "Heron Kabuto"],
	["Oni Mask Helm", "Thunder Kabuto", "Crane Crest", "Shadow Hood", "Frost Kabuto"],
	["Dragon Kabuto", "Phoenix Crest", "Moonlit Helm", "Daimyo’s Kabuto", "Jade Mempo"],
	["Shogun’s Kabuto", "Celestial Crest", "Amaterasu Helm", "Void Mempo", "Kitsune Mask"],
]
var ON := [
	["Paper Omamori", "Wooden Bead", "River Stone", "Cord Knot", "Rice Charm"],
	["Silk Omamori", "Fox Bell", "Pine Token", "Prayer Beads", "Copper Coin"],
	["Shrine Omamori", "Crane Talisman", "Jade Bead", "Lucky Daruma", "Wind Bell"],
	["Oni Ward", "Thunder Seal", "Moon Rabbit Charm", "Koi Talisman", "Tengu Feather"],
	["Dragon Pearl", "Phoenix Feather", "Inari’s Key", "Golden Maneki", "Mirror Shard"],
	["Magatama of Dawn", "Celestial Seal", "Amaterasu’s Tear", "Void Pearl", "Nine-Tail Charm"],
]
var BRB := ["His second takes your silver and waters his sake.", "A servant loosens the lacing on his armour.", "His cook is paid to make the rice very heavy tonight.", "A pickpocket lifts his lucky charm."]

var CH := [
	{"n": "Bronze chest", "p": 70, "w": [60, 28, 9, 3, 0, 0], "u": 1},
	{"n": "Silver chest", "p": 240, "w": [30, 38, 22, 9, 1, 0], "u": 1},
	{"n": "Gold chest", "p": 800, "w": [10, 25, 35, 22, 7, 1], "u": 6},
	{"n": "Jade chest", "p": 3200, "w": [0, 10, 30, 35, 20, 5], "u": 15},
	{"n": "Dragon chest", "p": 12000, "w": [0, 0, 15, 35, 35, 15], "u": 24},
]
var CC := ["#b87333", "#b8c0cc", "#e0b84a", "#3fb58a", "#c0392b"]
var CD := ["#7a4a22", "#7d8794", "#a8842a", "#26785a", "#7a1f1f"]

var GOD := {
	"hach": {"n": "Hachiman", "t": "War", "c": "#d9503f"},
	"rai": {"n": "Raijin", "t": "Thunder", "c": "#e0b82e"},
	"fuj": {"n": "Fujin", "t": "Wind", "c": "#2fb5a0"},
	"sus": {"n": "Susanoo", "t": "Storm", "c": "#4a90e2"},
	"ama": {"n": "Amaterasu", "t": "Sun", "c": "#ef8f2a"},
	"tsu": {"n": "Tsukuyomi", "t": "Moon", "c": "#a95bd8"},
	"ina": {"n": "Inari", "t": "Fortune", "c": "#6fb34a"},
}

var PK := {
	"edge": {"g": "hach", "n": "Banner of War", "d": "+8% attack", "m": 5},
	"draw": {"g": "hach", "n": "Iaijutsu", "d": "Your first strike each duel deals double damage", "m": 1},
	"breaker": {"g": "hach", "n": "Armour Breaker", "d": "Your strikes ignore 6% of enemy defense", "m": 3},
	"thun": {"g": "rai", "n": "Thunderclap", "d": "12% chance per strike to call lightning for +50% of your attack", "m": 3},
	"eagle": {"g": "rai", "n": "Storm Eye", "d": "+10% critical hit chance", "m": 3},
	"rage": {"g": "rai", "n": "Thunder Drum", "d": "After you are hit, your next strike deals 25% more damage", "m": 3},
	"wind": {"g": "fuj", "n": "Wind Step", "d": "7% chance to dodge an attack", "m": 3},
	"kaeshi": {"g": "fuj", "n": "Kaeshi", "d": "20% chance to counter-strike when hit", "m": 2},
	"skin": {"g": "sus", "n": "Serpent Hide", "d": "+8% defense", "m": 5},
	"vigor": {"g": "sus", "n": "Iron Body", "d": "+10% health", "m": 5},
	"scales": {"g": "sus", "n": "Orochi Scales", "d": "Take 4% less damage", "m": 3},
	"blood": {"g": "ama", "n": "Sun’s Mercy", "d": "Heal 10% of the damage you deal", "m": 3},
	"resolve": {"g": "ama", "n": "Dawn Renewal", "d": "Recover 15% health after each victory", "m": 3},
	"meditate": {"g": "ama", "n": "Calm Breath", "d": "Rest restores 20% more health", "m": 2},
	"second": {"g": "tsu", "n": "Undying Spirit", "d": "Once per duel, survive a fatal blow at 1 health", "m": 1},
	"luck": {"g": "tsu", "n": "Lucky Charm", "d": "+10% chance a chest item upgrades one rarity", "m": 3},
	"fortune": {"g": "ina", "n": "Merchant’s Eye", "d": "+10% gold from wins", "m": 3},
	"scholar": {"g": "ina", "n": "Scholar of War", "d": "+20% experience from wins", "m": 3},
	"dojo": {"g": "ina", "n": "Dojo Blessing", "d": "+15% dojo income", "m": 4},
}

var LEGD := {
	"tempest": {"g": ["rai", "fuj"], "req": ["thun", "wind"], "n": "Kusanagi’s Tempest", "d": "Every dodge unleashes lightning for 80% of your attack, and Thunderclap triggers 10% more often"},
	"thunderdraw": {"g": ["hach", "rai"], "req": ["draw", "eagle"], "n": "Raijin’s Opening", "d": "Your first strike each duel is a guaranteed critical hit and deals triple damage"},
	"radiance": {"g": ["ama", "hach"], "req": ["blood", "edge"], "n": "Amaterasu’s Radiance", "d": "Lifesteal is doubled, and you deal 15% more damage while above 70% health"},
	"orochi": {"g": ["sus", "fuj"], "req": ["scales", "kaeshi"], "n": "Yamata Coils", "d": "Take 12% less damage and counter-strike 20% more often"},
	"moonveil": {"g": ["tsu", "ama"], "req": ["second", "resolve"], "n": "Moonveil Rebirth", "d": "Undying Spirit revives you at 40% health, and Dawn Renewal heals double"},
	"windfall": {"g": ["ina", "tsu"], "req": ["fortune", "luck"], "n": "Inari’s Windfall", "d": "+25% gold from wins and +15% chance for chest items to upgrade a rarity"},
	"garrison": {"g": ["hach", "ina"], "req": ["breaker", "dojo"], "n": "Hachiman’s Garrison", "d": "+50% dojo income and +10% attack"},
	"maelstrom": {"g": ["sus", "rai"], "req": ["vigor", "thun"], "n": "Susanoo’s Maelstrom", "d": "+25% health, and your lightning heals you for half of its damage"},
}

var TW := {"wound": ["Wounded", "25% less health"], "clumsy": ["Clumsy", "misses 20% of strikes"], "bare": ["Unarmoured", "30% less defense"], "rusty": ["Rusty blade", "20% less attack"]}
var TS := {"plate": ["Plate armour", "40% more defense"], "fury": ["Fury", "25% more attack"], "counter": ["Counter-strike", "25% chance to hit back"], "regen": ["Regeneration", "heals 3% health per turn"], "duelist": ["Duelist", "20% critical hits"], "standfast": ["Stand fast", "survives one fatal blow"]}

var BOSS := ["Tomoe the Bandit Queen", "Kuro the Iron Monk", "Oda the Warlord", "Akechi the Shadow", "Shogun Ashikaga"]
var RK := ["Ashigaru", "Samurai", "Hatamoto", "Gokenin", "Taisho", "Karo", "Daimyo", "Bannerman", "Warlord", "Shogun"]
## Dojo students: name, base cost, gold per second.
var DB := [["Training Dummy", 15, 0.07], ["Apprentice", 100, 0.5], ["Sensei", 700, 3.6], ["Shrine Keeper", 5200, 24.0], ["Grandmaster", 40000, 180.0]]
var MS := [10, 25, 50, 100]
var ASC := ["Enemies have 12% more health", "Enemies have 8% more attack", "Enemies have one fewer weakness", "Rest heals 20% instead of 30%", "Enemies hit 10% harder", "Chests cost 25% more", "Bosses gain an extra strength and 25% more health"]
var LG := [
	{"k": "dmg", "n": "Bushido Spirit", "d": "+5% damage per rank", "m": 10},
	{"k": "hp", "n": "Iron Constitution", "d": "+5% health per rank", "m": 10},
	{"k": "gold", "n": "Golden Legacy", "d": "+10% gold per rank", "m": 10},
	{"k": "idle", "n": "Dojo Heritage", "d": "+10% dojo income per rank", "m": 10},
	{"k": "start", "n": "Wealthy Start", "d": "+100 starting gold per rank", "m": 5},
]
var RO := ["", "I", "II", "III", "IV", "V"]
var RAR := ["Common", "Rare", "Epic", "Heroic", "Heroic"]

## Road events: kanji, title, description, and the choices (the outcomes live in game.gd).
var EV := {
	"monk": {"k": "僧", "t": "A wandering monk", "d": "A komusō, his face hidden under a woven basket hat, plays his shakuhachi flute by the road and holds out a begging bowl.", "o": ["Give alms", "Walk past"]},
	"onsen": {"k": "湯", "t": "A hidden hot spring", "d": "Steam curls up from an onsen tucked among mountain rocks. Snow monkeys watch you from the far side.", "o": ["Bathe", "Train on the trail"]},
	"dice": {"k": "賽", "t": "Chō or han", "d": "In a smoky roadside hut, gamblers shake two dice under a bamboo cup. \"Even or odd, samurai? Double or nothing.\"", "o": ["Bet on chō (even)", "Bet on han (odd)", "Leave the table"]},
	"field": {"k": "戦", "t": "An old battlefield", "d": "Torn banners and rusted armour lie in the tall grass where two clans once clashed.", "o": ["Search the fallen", "Bow and pay respects"]},
	"smith": {"k": "鍛", "t": "The village swordsmith", "d": "An old smith at a glowing forge offers to polish and sharpen your blade.", "o": ["Have it sharpened", "Decline"]},
	"kitsune": {"k": "狐", "t": "The white fox", "d": "At a mossy Inari shrine, a white fox sits between the stone guardians and stares at you. Locals say it rewards the generous.", "o": ["Leave an offering", "Bow and leave"]},
	"tea": {"k": "茶", "t": "A tea house on the Tōkaidō", "d": "The tea master invites you to kneel for a quiet ceremony while rain taps the paper screens.", "o": ["Share tea", "Listen to rumours"]},
	"merchant": {"k": "商", "t": "A travelling merchant", "d": "A pack-laden peddler waves you over. Under the oilcloth is one fine piece. He will not wait for you.", "o": ["Buy it", "Haggle", "Walk on"]},
	"ronin": {"k": "浪", "t": "A hungry ronin", "d": "A thin masterless samurai blocks the bridge. \"Pay the toll, or draw your sword.\"", "o": ["Pay him", "Draw your sword"]},
}
var AMB := ["Bandits burst out of the bamboo!", "Arrows hiss from the tree line, and a rider charges!", "A blade flashes from the shadows of a shrine gate!", "Someone leaps from the rooftops above the road!"]

## Every item name with its rarity, for the spinning chest reels.
var POOL: Array = []

func _ready() -> void:
	for i in 6:
		for n in WN[i]:
			POOL.append({"n": n, "r": i})
	for i in 6:
		for n in AN[i]:
			POOL.append({"n": n, "r": i})
	for i in 6:
		for n in KN[i] + ON[i]:
			POOL.append({"n": n, "r": i})

## Retainers: followers hired for one run (RETAINERS_MARK).
var RT := {
	"kag": {"k": "影", "n": "Kagemusha", "r": "Body double"},
	"soh": {"k": "僧", "n": "Sōhei", "r": "Warrior monk"},
	"wak": {"k": "若", "n": "Wakatō", "r": "Squire"},
	"yar": {"k": "槍", "n": "Yari ashigaru", "r": "Spearman"},
	"chu": {"k": "僕", "n": "Chūgen", "r": "Servant"},
	"shi": {"k": "忍", "n": "Shinobi", "r": "Spy"},
}
var RTK := ["kag", "soh", "wak", "yar", "chu", "shi"]
