// GLOAMHARVEST content tables: 3 gardeners, 48 cards, 19 foes, 14 relics,
// 6 preserves (potions), 8 orchard events, 12 feats. All original.
export const HEROES = [
  { id:'wren', name:'Wren', role:'THE ORCHARD WITCH', hp:72, gold:99, art:'witch',
    passive:'First Light — the first card you play each turn ripens instantly if it was Fresh (×1.6).',
    blurb:'She prunes by moonlight and bargains with crows. Balanced sickle-and-seed deck.',
    deck:['sickle','sickle','sickle','sickle','bramble','bramble','bramble','bramble','seedscatter','dew'] },
  { id:'bram', name:'Bram', role:'THE BEEKEEPER', hp:84, gold:79, art:'beekeeper',
    passive:'Honeycomb — start every battle with 8 Block and a jar of Honey (heal 10).',
    blurb:'Armoured in wax and patience. Outlasts everything, then stings all at once.',
    deck:['sickle','sickle','sickle','bramble','bramble','bramble','bramble','bramble','hiveguard','sting'] },
  { id:'pell', name:'Pell', role:'THE FUNGAL FRIAR', hp:64, gold:119, art:'friar',
    passive:'Rot Saint — Rotten cards no longer bite you, and composting a card poisons ALL foes for 3.',
    blurb:'He composts his sins and his enemies alike. Weak body, terrifying patience.',
    deck:['sickle','sickle','sickle','bramble','bramble','bramble','spore','spore','rotfeast','dew'] },
];

// fx keys: dmg,hits,block,draw,energy,poison,weak,vuln,str,dex,heal,gold,aoe,
// exhaust,self (self damage),seed (Sprout tokens to hand),thorns,regen,maxhp,
// cleanse,ripeDmg/ripeBlock/ripeDraw (bonus when Ripe or Rotten),compost (draw per composted this turn)
export const CARDS = [
 // ---- basics & commons (18) ----
 {id:'sickle',name:'Harvest Sickle',cost:1,type:'Attack',rarity:'common',icon:'🌙',hue:42,text:'Deal <b>{dmg}</b> damage.',fx:{dmg:6}},
 {id:'bramble',name:'Bramble Guard',cost:1,type:'Skill',rarity:'common',icon:'🌿',hue:110,text:'Gain <b>{block}</b> Block.',fx:{block:5}},
 {id:'seedscatter',name:'Seed Scatter',cost:1,type:'Attack',rarity:'common',icon:'🌰',hue:35,text:'Deal <b>{dmg}</b> damage twice.',fx:{dmg:3,hits:2}},
 {id:'dew',name:'Morning Dew',cost:0,type:'Skill',rarity:'common',icon:'💧',hue:200,text:'Gain <b>{block}</b> Block. Draw 1 card.',fx:{block:3,draw:1}},
 {id:'spore',name:'Spore Puff',cost:1,type:'Attack',rarity:'common',icon:'🍄',hue:280,text:'Apply <b>{poison}</b> Poison.',fx:{poison:4}},
 {id:'sting',name:'Bee Sting',cost:0,type:'Attack',rarity:'common',icon:'🐝',hue:48,text:'Deal <b>{dmg}</b> damage.',fx:{dmg:4}},
 {id:'hiveguard',name:'Hive Guard',cost:1,type:'Skill',rarity:'common',icon:'🍯',hue:40,text:'Gain <b>{block}</b> Block. Gain 1 Thorns.',fx:{block:6,thorns:1}},
 {id:'prune',name:'Pruning Shears',cost:1,type:'Attack',rarity:'common',icon:'✂️',hue:150,text:'Deal <b>{dmg}</b> damage. If Ripe, draw 1.',fx:{dmg:7,ripeDraw:1}},
 {id:'water',name:'Watering Can',cost:1,type:'Skill',rarity:'common',icon:'🪣',hue:210,text:'Draw 2 cards. Gain <b>{block}</b> Block.',fx:{draw:2,block:2}},
 {id:'sunbeam',name:'Last Sunbeam',cost:1,type:'Attack',rarity:'common',icon:'🌇',hue:25,text:'Deal <b>{dmg}</b> damage. If Ripe, +<b>{ripeDmg}</b> more.',fx:{dmg:5,ripeDmg:5}},
 {id:'mulch',name:'Mulch Bed',cost:1,type:'Skill',rarity:'common',icon:'🪵',hue:28,text:'Gain <b>{block}</b> Block. Heal <b>{heal}</b>.',fx:{block:4,heal:2}},
 {id:'thistlejab',name:'Thistle Jab',cost:1,type:'Attack',rarity:'common',icon:'🌵',hue:130,text:'Deal <b>{dmg}</b> damage. Apply 1 Weak.',fx:{dmg:5,weak:1}},
 {id:'graft',name:'Grafting Knife',cost:1,type:'Attack',rarity:'common',icon:'🔪',hue:0,text:'Deal <b>{dmg}</b> damage. Apply 1 Vulnerable.',fx:{dmg:5,vuln:1}},
 {id:'sprout',name:'Sprout',cost:0,type:'Attack',rarity:'common',icon:'🌱',hue:95,text:'Deal <b>{dmg}</b> damage. Exhaust.',fx:{dmg:3,exhaust:1},token:1},
 {id:'planting',name:'Planting Day',cost:1,type:'Skill',rarity:'common',icon:'🫘',hue:80,text:'Add 2 Sprouts to your hand.',fx:{seed:2}},
 {id:'cider',name:'Hard Cider',cost:0,type:'Skill',rarity:'common',icon:'🍺',hue:36,text:'Gain 1 Energy. Exhaust.',fx:{energy:1,exhaust:1}},
 {id:'hedge',name:'Hedge Wall',cost:2,type:'Skill',rarity:'common',icon:'🌳',hue:120,text:'Gain <b>{block}</b> Block.',fx:{block:11}},
 {id:'pitchfork',name:'Pitchfork',cost:2,type:'Attack',rarity:'common',icon:'🔱',hue:45,text:'Deal <b>{dmg}</b> damage.',fx:{dmg:13}},
 // ---- uncommons (18) ----
 {id:'rotfeast',name:'Rot Feast',cost:1,type:'Attack',rarity:'uncommon',icon:'🪱',hue:275,text:'Deal <b>{dmg}</b> damage. Heal <b>{heal}</b>.',fx:{dmg:6,heal:3}},
 {id:'compostheap',name:'Compost Heap',cost:1,type:'Skill',rarity:'uncommon',icon:'♻️',hue:100,text:'Gain <b>{block}</b> Block. Draw 1 per card composted this battle (max 3).',fx:{block:5,compost:1}},
 {id:'overripe',name:'Overripe Plum',cost:1,type:'Attack',rarity:'uncommon',icon:'🫐',hue:265,text:'Deal <b>{dmg}</b> damage to ALL foes.',fx:{dmg:7,aoe:1}},
 {id:'pollinate',name:'Pollination',cost:1,type:'Skill',rarity:'uncommon',icon:'🦋',hue:320,text:'Gain 1 Strength. Draw 1.',fx:{str:1,draw:1}},
 {id:'barkskin',name:'Barkskin',cost:1,type:'Power',rarity:'uncommon',icon:'🪵',hue:30,text:'Gain 1 Dexterity. Gain <b>{block}</b> Block.',fx:{dex:1,block:4}},
 {id:'swarm',name:'Angry Swarm',cost:2,type:'Attack',rarity:'uncommon',icon:'🐝',hue:50,text:'Deal <b>{dmg}</b> damage 3 times.',fx:{dmg:4,hits:3}},
 {id:'moonwater',name:'Moonwater',cost:1,type:'Skill',rarity:'uncommon',icon:'🌕',hue:230,text:'Heal <b>{heal}</b>. Cleanse Weak & Vulnerable.',fx:{heal:6,cleanse:1}},
 {id:'scarecrow',name:'Scarecrow Decoy',cost:1,type:'Skill',rarity:'uncommon',icon:'🎃',hue:32,text:'Gain <b>{block}</b> Block. Foes lose 1 Strength.',fx:{block:7,foeStr:-1}},
 {id:'harvestmoon',name:'Harvest Moon',cost:2,type:'Power',rarity:'uncommon',icon:'🌕',hue:44,text:'Gain 2 Strength.',fx:{str:2}},
 {id:'vinedance',name:'Vine Dance',cost:1,type:'Attack',rarity:'uncommon',icon:'🌀',hue:140,text:'Deal <b>{dmg}</b> damage. Draw 1.',fx:{dmg:6,draw:1}},
 {id:'preserves',name:'Winter Preserves',cost:1,type:'Skill',rarity:'uncommon',icon:'🫙',hue:350,text:'Heal <b>{heal}</b>. Exhaust.',fx:{heal:9,exhaust:1}},
 {id:'nightshade',name:'Nightshade',cost:1,type:'Attack',rarity:'uncommon',icon:'🫐',hue:290,text:'Apply <b>{poison}</b> Poison. Apply 1 Weak.',fx:{poison:5,weak:1}},
 {id:'trellis',name:'Iron Trellis',cost:2,type:'Skill',rarity:'uncommon',icon:'🪜',hue:160,text:'Gain <b>{block}</b> Block. Gain 2 Thorns.',fx:{block:9,thorns:2}},
 {id:'goldenapple',name:'Golden Apple',cost:0,type:'Skill',rarity:'uncommon',icon:'🍎',hue:46,text:'Gain <b>{gold}</b> Gold. Draw 1. Exhaust.',fx:{gold:18,draw:1,exhaust:1}},
 {id:'quickripen',name:'Quick Ripen',cost:0,type:'Skill',rarity:'uncommon',icon:'⏩',hue:55,text:'Every card in hand ripens one stage. Exhaust.',fx:{ripenAll:1,exhaust:1}},
 {id:'cellar',name:'Root Cellar',cost:1,type:'Skill',rarity:'uncommon',icon:'🥔',hue:26,text:'Gain <b>{block}</b> Block. Next turn, +1 Energy.',fx:{block:6,nextEnergy:1}},
 {id:'foxglove',name:'Foxglove',cost:2,type:'Attack',rarity:'uncommon',icon:'🌸',hue:330,text:'Deal <b>{dmg}</b> damage. Apply <b>{poison}</b> Poison.',fx:{dmg:8,poison:4}},
 {id:'secondharvest',name:'Second Harvest',cost:1,type:'Skill',rarity:'uncommon',icon:'🧺',hue:38,text:'Draw 2. If Ripe, gain 1 Energy.',fx:{draw:2,ripeEnergy:1}},
 // ---- rares (12) ----
 {id:'kingsfall',name:"Orchard King's Fall",cost:3,type:'Attack',rarity:'rare',icon:'👑',hue:45,text:'Deal <b>{dmg}</b> damage.',fx:{dmg:24}},
 {id:'motherearth',name:'Mother Earth',cost:2,type:'Power',rarity:'rare',icon:'🌍',hue:120,text:'Gain 2 Strength and 2 Dexterity. Heal <b>{heal}</b>.',fx:{str:2,dex:2,heal:5}},
 {id:'blightstorm',name:'Blight Storm',cost:2,type:'Attack',rarity:'rare',icon:'⛈️',hue:260,text:'Deal <b>{dmg}</b> damage and <b>{poison}</b> Poison to ALL foes.',fx:{dmg:9,poison:4,aoe:1}},
 {id:'eternalorchard',name:'Eternal Orchard',cost:2,type:'Power',rarity:'rare',icon:'🌸',hue:340,text:'Regenerate 3 HP each turn. Cards ripen twice as fast.',fx:{regen:3,fastRipen:1}},
 {id:'scythe',name:'Dusk Scythe',cost:2,type:'Attack',rarity:'rare',icon:'⚔️',hue:220,text:'Deal <b>{dmg}</b> damage to ALL foes. Draw 1.',fx:{dmg:11,aoe:1,draw:1}},
 {id:'heartwood',name:'Heartwood',cost:2,type:'Skill',rarity:'rare',icon:'💚',hue:110,text:'Gain <b>{block}</b> Block. +4 Max HP.',fx:{block:12,maxhp:4}},
 {id:'timefruit',name:'Timefruit',cost:1,type:'Skill',rarity:'rare',icon:'⏳',hue:190,text:'Gain 2 Energy. Draw 2. Exhaust.',fx:{energy:2,draw:2,exhaust:1}},
 {id:'rotqueen',name:"Rot Queen's Kiss",cost:2,type:'Attack',rarity:'rare',icon:'💋',hue:300,text:'Apply <b>{poison}</b> Poison. Double its Poison.',fx:{poison:6,doublePoison:1}},
 {id:'sunandmoon',name:'Sun & Moon',cost:2,type:'Attack',rarity:'rare',icon:'☯️',hue:50,text:'Deal <b>{dmg}</b> damage. Gain <b>{block}</b> Block. Heal <b>{heal}</b>.',fx:{dmg:10,block:8,heal:4}},
 {id:'wildgrowth',name:'Wild Growth',cost:1,type:'Skill',rarity:'rare',icon:'🌻',hue:52,text:'Add 3 Sprouts to hand. They arrive Ripe.',fx:{seed:3,seedRipe:1}},
 {id:'gloamreaper',name:'Gloam Reaper',cost:3,type:'Attack',rarity:'rare',icon:'💀',hue:270,text:'Deal <b>{dmg}</b> damage. If this kills, gain 2 Energy and draw 2.',fx:{dmg:18,killBonus:1}},
 {id:'firstfrost',name:'First Frost',cost:2,type:'Skill',rarity:'rare',icon:'❄️',hue:200,text:'ALL foes: 2 Weak, 2 Vulnerable. Gain <b>{block}</b> Block.',fx:{weak:2,vuln:2,aoe:1,block:6}},
];
export const CARD = Object.fromEntries(CARDS.map(c=>[c.id,c]));

// move kinds: atk, atk2 (multi), block, buff (str), debuff (weak), poison, steal, summonless charge (big atk telegraphed)
export const FOES = [
 {id:'crow',name:'Thieving Crow',art:'crow',hp:26,moves:[['atk',6],['steal',8],['atk',8]]},
 {id:'mole',name:'Tunnel Mole',art:'mole',hp:32,moves:[['atk',7],['block',8],['atk',9]]},
 {id:'moth',name:'Dusk Moth',art:'moth',hp:24,moves:[['debuff',1],['atk',7],['atk',7]]},
 {id:'frog',name:'Pond Bullfrog',art:'frog',hp:38,moves:[['atk',8],['atk2',4],['block',10]]},
 {id:'snail',name:'Iron Snail',art:'snail',hp:44,moves:[['block',12],['atk',10],['block',12],['atk',13]]},
 {id:'beetle',name:'Stag Beetle',art:'beetle',hp:36,moves:[['atk',9],['buff',2],['atk',9]]},
 {id:'fox',name:'Orchard Fox',art:'fox',hp:40,moves:[['atk2',5],['steal',12],['atk',11]]},
 {id:'wasp',name:'Paper Wasp',art:'wasp',hp:30,moves:[['poison',3],['atk',8],['atk2',4]]},
 {id:'goat',name:'Bramble Goat',art:'goat',hp:48,moves:[['charge',0],['atk',16],['atk',9]]},
 {id:'badger',name:'Honey Badger',art:'badger',hp:52,moves:[['atk',10],['atk',12],['buff',2]]},
 {id:'owl',name:'Barn Owl',art:'owl',hp:42,moves:[['debuff',1],['atk2',6],['atk',12]]},
 {id:'spider',name:'Hedgerow Spider',art:'spider',hp:46,moves:[['poison',4],['atk',10],['block',10]]},
 {id:'scare',name:'Straw Revenant',art:'scarecrow',hp:56,moves:[['atk',11],['debuff',1],['atk',14]]},
 {id:'boar',name:'Rooting Boar',art:'boar',hp:60,moves:[['charge',0],['atk',18],['atk',10],['block',10]]},
 // elites
 {id:'stag',name:'ELITE · Gloam Stag',art:'stag',hp:82,elite:1,moves:[['atk',14],['buff',2],['atk2',8],['atk',16]]},
 {id:'queen',name:'ELITE · Wasp Queen',art:'queen',hp:76,elite:1,moves:[['poison',5],['atk2',7],['buff',2],['atk',15]]},
 {id:'bear',name:'ELITE · Orchard Bear',art:'bear',hp:100,elite:1,moves:[['atk',15],['block',14],['charge',0],['atk',22]]},
 // bosses
 {id:'king',name:'THE HARVEST KING',art:'king',hp:118,boss:1,moves:[['atk',15],['debuff',1],['atk2',8],['buff',2],['charge',0],['atk',24]]},
 {id:'mother',name:'MOTHER OF ROT',art:'mother',hp:135,boss:1,moves:[['poison',6],['atk',16],['block',16],['atk2',9],['buff',2],['charge',0],['atk',26]]},
];
export const FOE = Object.fromEntries(FOES.map(f=>[f.id,f]));

export const RELICS = [
 {id:'lantern2',icon:'🪔',name:'Firefly Jar',text:'Start each battle with 1 extra Energy.'},
 {id:'shears',icon:'✂️',name:'Silver Shears',text:'Attack cards deal +1 damage.'},
 {id:'boots',icon:'🥾',name:'Mud Boots',text:'Gain 4 Block at the start of each turn.'},
 {id:'seedpouch',icon:'👝',name:'Seed Pouch',text:'Start each battle with 2 Sprouts in hand.'},
 {id:'honeypot',icon:'🍯',name:'Honey Pot',text:'Heal 4 HP after every battle.'},
 {id:'moonstone',icon:'🌙',name:'Moonstone',text:'Cards in hand ripen one extra stage at battle start.'},
 {id:'compostbin',icon:'🗑️',name:'Compost Bin',text:'When a card composts, gain 3 Block.'},
 {id:'goldtooth',icon:'🦷',name:'Gold Tooth',text:'Gain 25% more Gold from battles.'},
 {id:'thorncrown',icon:'👑',name:'Thorn Crown',text:'Start each battle with 2 Thorns.'},
 {id:'waterwheel',icon:'🎡',name:'Waterwheel',text:'Draw 1 extra card each turn.'},
 {id:'ripeamulet',icon:'🍑',name:'Ripe Amulet',text:'Ripe and Rotten cards are 15% stronger still.'},
 {id:'gloves',icon:'🧤',name:'Rot Gloves',text:'Rotten cards bite for 1 less HP.'},
 {id:'acorn',icon:'🌰',name:'Old Acorn',text:'+10 Max HP. Heal 10 now.'},
 {id:'bell',icon:'🔔',name:'Orchard Bell',text:'Foes start each battle with 1 Weak.'},
];
export const RELIC = Object.fromEntries(RELICS.map(r=>[r.id,r]));

export const POTIONS = [
 {id:'honey',icon:'🍯',name:'Jar of Honey',text:'Heal 12 HP.',fx:{heal:12}},
 {id:'cider2',icon:'🍺',name:'Scrumpy',text:'Gain 2 Energy (battle only).',fx:{energy:2}},
 {id:'nettle',icon:'🌿',name:'Nettle Brew',text:'Gain 12 Block (battle only).',fx:{block:12}},
 {id:'venom',icon:'🧪',name:'Foxglove Venom',text:'Apply 8 Poison to a random foe.',fx:{poison:8}},
 {id:'jam',icon:'🍓',name:'Strength Jam',text:'Gain 2 Strength (battle only).',fx:{str:2}},
 {id:'elixir',icon:'✨',name:'Gloam Elixir',text:'Draw 3 cards (battle only).',fx:{draw:3}},
];
export const POTION = Object.fromEntries(POTIONS.map(p=>[p.id,p]));

export const EVENTS = [
 {id:'well',icon:'🕳️',title:'The Wishing Well',body:'Coins glint far below. Something down there is humming your name, backwards.',
  choices:[{t:'🪙 Throw 30 gold — draw up a relic',fx:{gold:-30,relic:1}},{t:'💧 Drink deep — heal 14, take a curse of Weak next battle',fx:{heal:14}},{t:'🚶 Walk on',fx:{}}]},
 {id:'fox',icon:'🦊',title:'The Orchard Fox',body:'"Trade you," says the fox, laying three shining cards on a stump. "One of yours for one of mine. No peeking at the teeth."',
  choices:[{t:'🃏 Trade a random card for a Rare',fx:{tradeRare:1}},{t:'🍎 Feed it an apple — heal 8, gain 20 gold',fx:{heal:8,gold:20}},{t:'🚶 Walk on',fx:{}}]},
 {id:'shrine',icon:'⛩️',title:'Shrine of First Frost',body:'A stone gardener, frost on her lashes, holds out empty hands. The air smells of iron and apples.',
  choices:[{t:'🙏 Offer 8 HP — gain 6 Max HP',fx:{hp:-8,maxhp:6}},{t:'🌸 Leave flowers — upgrade a random card',fx:{upgrade:1}},{t:'🚶 Walk on',fx:{}}]},
 {id:'bees',icon:'🐝',title:'The Hollow Tree',body:'A wild hive drips gold in the dark. The bees are watching. The bees are always watching.',
  choices:[{t:'🍯 Reach in — heal 16, lose 6 HP to stings',fx:{heal:16,hp:-6}},{t:'🧺 Smoke them out — gain a potion & 35 gold',fx:{potion:1,gold:35}},{t:'🚶 Walk on',fx:{}}]},
 {id:'market',icon:'🧙',title:'The Dusk Pedlar',body:'"Preserves! Relics! Second-hand destinies!" Her cart has no wheels and casts no shadow.',
  choices:[{t:'💰 Buy a relic for 90 gold',fx:{gold:-90,relic:1}},{t:'🫙 Buy preserves for 25 gold (heal 18)',fx:{gold:-25,heal:18}},{t:'🚶 Walk on',fx:{}}]},
 {id:'grave',icon:'🪦',title:"Gardener's Grave",body:'Here lies Old Tam, who held every card one turn too long. His spade still leans on the stone, waiting.',
  choices:[{t:'⛏️ Dig — gain a Rare card, lose 7 HP',fx:{rare:1,hp:-7}},{t:'🌷 Plant a rose — gain 40 gold from grateful ghosts',fx:{gold:40}},{t:'🚶 Walk on',fx:{}}]},
 {id:'pond',icon:'🌊',title:'The Mirror Pond',body:'Your reflection is holding cards you do not own, and smiling a half-second too late.',
  choices:[{t:'🪞 Reach in — copy your best card into the deck',fx:{copyBest:1}},{t:'💧 Wash your face — remove Weak/Vuln, heal 10',fx:{heal:10}},{t:'🚶 Walk on',fx:{}}]},
 {id:'storm',icon:'⛈️',title:'Blight Storm',body:'Purple rain. The orchard screams softly as fruit swells, splits, and whispers.',
  choices:[{t:'🌧️ Stand in it — every deck card upgrades, lose 10 HP',fx:{upgradeAll:1,hp:-10}},{t:'🏃 Run — gain 30 gold of fallen fruit',fx:{gold:30}},{t:'🚶 Walk on',fx:{}}]},
];

export const FEATS = [
 {id:'firstblood',icon:'🌱',name:'First Harvest',text:'Win a battle'},
 {id:'ripe',icon:'🍑',name:'Perfectly Ripe',text:'Play a Ripe card'},
 {id:'rotten',icon:'🍄',name:'Sweet Rot',text:'Play a Rotten card'},
 {id:'compost',icon:'♻️',name:'Composter',text:'Let a card compost'},
 {id:'elite',icon:'👑',name:'Elite Slayer',text:'Defeat an elite'},
 {id:'rich',icon:'💰',name:'Orchard Rich',text:'Hold 250 gold'},
 {id:'deck20',icon:'🃏',name:'Deep Roots',text:'Grow a 20-card deck'},
 {id:'flawless',icon:'✨',name:'Untouched',text:'Win a battle at full HP'},
 {id:'big',icon:'💥',name:'Harvest Blow',text:'Deal 40+ damage with one card'},
 {id:'boss',icon:'🌕',name:'Kingfall',text:'Defeat a boss'},
 {id:'win',icon:'🏆',name:'Gloamharvest',text:'Complete the run'},
 {id:'poison',icon:'🧪',name:'Venom Garden',text:'Stack 20 Poison on a foe'},
];
export const BIOMES = [
 {name:'ACT I · THE LOW ORCHARD', sky:['#2a1e5a','#7a3a6e','#e87a4a'], hill:'#241640', hill2:'#180f30', ground:'#120a24'},
 {name:'ACT II · THE HEDGEROW MAZE', sky:['#14224a','#2a5a6e','#e8a04a'], hill:'#12283a', hill2:'#0c1a28', ground:'#08121e'},
 {name:'ACT III · THE GLOAM CROWN', sky:['#1a0e3a','#5a1e6e','#d84a7a'], hill:'#2a1240', hill2:'#1a0a2c', ground:'#10061e'},
];
