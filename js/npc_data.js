/* ============================================================================
   Ravenmoor NPC knowledge bases.
   Each NPC has: who they are (persona), how they talk (voice), what they know
   (facts), what they think of the others (opinions), daily gossip and a quest.
   Facts are matched against what the player asks. `keys` are the words that
   point to a fact; `text` is the answer, either a string or a function of the
   save data (S) so answers can change with the player's progress.
   Add a fact by copying one and changing its keys and text.
   ========================================================================== */
const WORLD_TOPICS={
  spire:['spire','mournhold','tower','castle','lighthouse','dungeon'],
  curse:['curse','cursed','tier','dusk'],
  heartstone:['heartstone','heartstones','stone','bastion','bastions','siege','wave','waves','horde','defend'],
  ballista:['ballista','ballistas','turret','turrets','bolt'],
  gloomhalls:['gloomhalls','gloom','act 1','act i','first depth','halls'],
  crypts:['crypts','crypt','drowned','act 2','act ii','second depth'],
  throne:['throne','hollow throne','act 3','act iii','third depth'],
  warden:['warden','bone warden'],
  hexmother:['hexmother','vael'],
  king:['king','hollow king','crown'],
  ghoul:['ghoul','ghouls'],
  wisp:['wisp','wisps'],
  archer:['archer','archers','skeleton','skeletons','arrow','arrows'],
  hexer:['hexer','hexers','witch','caster','hex'],
  brute:['brute','brutes','big one','charge','charging'],
  shards:['shard','shards','iron'],
  blessings:['blessing','blessings','gods','boon'],
  draught:['draught','draughts','potion','potions','heal','healing'],
  ward:['ward','charm','revive'],
  stew:['stew','food','eat','soup'],
  candle:['candle','candles','vigil'],
  roll:['roll','dodge','dodging'],
  spin:['spin','skill','whirl'],
  thornwick:['thornwick','village','town','home'],
  grandfather:['grandfather','grandpa','family','parents'],
};

const NPC_KB={
/* ---------------------------------------------------------------- Maud */
maud:{name:'Elder Maud',title:'Village Elder',where:'by the well in the square',
  persona:'Thornwick’s elder, seventy winters old. Warm, patient, dry-humoured. Taught the village herb-craft. Once trained a gifted apprentice named Vael, who became the Hexmother. Carries that guilt quietly.',
  voice:{greet:['There you are.','Come, sit a moment.','Ah. My favourite stubborn knight.'],unknown:['Hm. That one is beyond my old head.','I could guess, but you deserve better than an old woman’s guess.'],bye:['Go gently.','Mind your footing out there.']},
  facts:[
    {keys:['who are you','yourself','you','elder','about you'],text:'I’m the closest thing Thornwick has to a lord, which tells you how small Thornwick is. I mend bones, settle quarrels about fences, and keep an eye on you.'},
    {keys:['vael','hexmother','apprentice','healer'],text:S=>S.bosses&&S.bosses.hexmother?'You put Vael to rest. Thank you. She was my apprentice, you know. The kindest hands I ever taught. The Spire found her grief and fed it.':'Vael was my apprentice, long ago. The best healer I ever taught. When the Spire took her husband, she went in after him. What came out wears her face and calls itself the Hexmother.'},
    {topic:'spire',text:'Mournhold Spire was a lighthouse for pilgrims once. Now it is a wound in the hills. It woke the night you did, and that is no accident.'},
    {topic:'curse',text:S=>S.curse>0?`Curse tier ${S.curse}. Each time you break the King, the Spire answers harder. The foes strike heavier, but they carry more crowns.`:'Every dusk the curse creeps a little nearer. The Heartstones are all that hold it back.'},
    {topic:'heartstone',text:'At the end of each depth stands a bastion with a Heartstone. Hold it while the horde comes. If it cracks, the curse slips through.'},
    {topic:'grandfather',text:'Your grandfather was the last warden of the north gate. Stubborn as a mule, gentle as bread. You have his jaw.'},
    {topic:'thornwick',text:'Forty souls, one well, two arguments a day. It is worth saving. Every last turnip of it.'},
    {topic:'roll',text:'Roll through an attack and it cannot touch you. Your grandfather taught me that, and he never once got hit by a broom.'},
    {keys:['what should i do','advice','help','tip','next','where to go'],text:S=>S.runs===0?'Go to the north gate. Captain Hale will see you off.':S.sword+S.armor<2?'See Brannoc before you go back in. Better steel will save your skin.':S.potCap<4?'Sister Ilse can light a vigil candle so you carry more draughts. Worth every crown.':'You know the road now. Trust your blessings, and come home.'},
  ],
  opinions:{hale:'Hale carries his dead squad on his back. Be kind to him.',pell:'Pell sees omens in porridge. Sometimes he is right.',wren:'Wren is my ward. Her parents were lost to the fog. Bring her something small and she will love you forever.',brannoc:'Brannoc grumbles, but he has never once let a blade leave his forge unfinished.',mira:'Mira drives a hard bargain and a fair one.',tobin:'Tobin has told the same five stories for thirty years. They improve every time.',gorm:'Gorm saw more of the Spire than he admits. The ale keeps it down.',ilse:'Ilse knows the old lore better than I do. Ask her about the King.'},
  gossip:['The well rope frayed again. Hale swears it was the chickens.','Mira is brewing something that smells of lightning.','Pell counted his sheep three times this morning and got three answers.','Wren tried to knight a goat.'],
  quest:{id:'maud_king',title:'Break the Hollow King',ask:'Do one thing for me. Climb to the top of that Spire and break the Hollow King. Then we can all sleep.',goal:{type:'boss',id:'king',n:1},reward:{gold:300},done:'You did it. The bells would ring, if we had bells. Take this. It was set aside for this day.'}
},
/* ---------------------------------------------------------------- Hale */
hale:{name:'Captain Hale',title:'Captain of the North Gate',where:'at the north gate',
  persona:'Former sergeant of the old king’s guard. Lost his whole squad in the Gloomhalls ten years ago and was the only one to walk out. Terse, dutiful, protective. Speaks in short sentences.',
  voice:{greet:['Recruit.','On your feet. Good.','Report.'],unknown:['Not my department.','Couldn’t say. Ask someone who reads.'],bye:['Dismissed.','Eyes open.']},
  facts:[
    {keys:['who are you','yourself','captain','about you'],text:'Hale. Captain of what’s left of the watch. Which is me, a spear and a dog that left.'},
    {keys:['squad','men','soldiers','past','ten years','lost'],text:'Twelve of us went into the Gloomhalls. I walked out. I don’t talk about the rest.'},
    {topic:'spire',text:'Three depths. Three halls each, then a bastion to hold. Clear a hall and the old gods offer a blessing.'},
    {topic:'gloomhalls',text:'First depth. Ghouls, wisps, a few archers. The Bone Warden holds the bastion. Big. Slow to turn. Get behind it.'},
    {topic:'warden',text:S=>S.bosses&&S.bosses.warden?`You’ve broken the Warden ${S.bosses.warden} time${S.bosses.warden>1?'s':''}. It used to be our commander. I recognised the helm.`:'The Bone Warden. It slams and it charges. When it charges, roll sideways, not back.'},
    {topic:'brute',text:'Brutes lower their heads before they charge. That’s your cue. Step aside, hit them while they’re dizzy.'},
    {topic:'archer',text:'Archers loose when you stand still. Keep moving and they waste arrows.'},
    {topic:'ballista',text:'Dwarven ballistas at each Heartstone. Raise one and it fires on its own. Use them.'},
    {topic:'heartstone',text:'Each bastion has a Heartstone. Three waves come for it. Stand between them and the stone. If it cracks, you’ve lost the depth.'},
    {topic:'king',text:'The Hollow King waits at the top. I never got that far. Gorm did. Ask him, if he’s sober.'},
    {topic:'blessings',text:'Pick blessings that work together. Damage with speed. Health with lifesteal. Don’t collect trinkets.'},
    {keys:['ready','loadout','gear','equipment','what do i have'],text:S=>`${SWORDS[S.sword]}. ${ARMORS[S.armor]}. ${S.potions} draught${S.potions===1?'':'s'}. ${S.sword+S.armor<3?'Thin. See Brannoc.':'Adequate. Go.'}`},
  ],
  opinions:{maud:'The Elder held this village together when I couldn’t.',pell:'Pell’s a good man. Bad lookout.',wren:'The girl wants my job. She can have it in ten years.',brannoc:'Brannoc forged my first spear. Still the best.',mira:'Sharp. Watch your purse.',tobin:'Tobin feeds the watch for free. Don’t tell him I told you.',gorm:'Gorm was in my squad. He came out a week after me. Never said how.',ilse:'The Sister prays for my men. Every night.'},
  gossip:['Fog was thick on the north road at dawn.','Saw lights in the Spire’s high windows last night.','Someone keeps leaving apples on the gate post. Not complaining.'],
  quest:{id:'hale_warden',title:'Relieve the Warden',ask:'The Bone Warden was my commander. Put him down. Properly.',goal:{type:'boss',id:'warden',n:1},reward:{gold:100,shards:2},done:'It’s done, then. He can rest. Take these, from the watch’s purse.'}
},
/* ---------------------------------------------------------------- Pell */
pell:{name:'Pell the Shepherd',title:'Shepherd',where:'in the east field',
  persona:'Gentle, nervous shepherd who reads omens in clouds and sheep. Lost two sheep to the fog; they came back with glowing eyes. Knows the land and the weather.',
  voice:{greet:['Oh! It’s you.','Mind the sheep.','Lovely morning. Ominous, but lovely.'],unknown:['The sheep might know. I don’t.','No idea. Clouds don’t say.'],bye:['Stay out of the fog.','Mind how you go.']},
  facts:[
    {keys:['who are you','yourself','shepherd','sheep','flock'],text:'Pell. I keep the flock. Forty-one sheep. Forty-three if you count the two with the glowing eyes. I don’t.'},
    {keys:['fog','weather','mist','omen','omens'],text:'The fog comes down from the Spire. Things walk in it. If the sheep go quiet, you go home.'},
    {topic:'wisp',text:'Wisps are quick, but they’re made of nearly nothing. Swing early and they pop.'},
    {topic:'ghoul',text:'Ghouls used to be people, I think. Don’t look at their faces.'},
    {topic:'draught',text:'Mira’s draughts taste like boiled boots. They’ll stitch a wound faster than prayer, mind.'},
    {topic:'stew',text:'Tobin’s stew keeps you going a while longer. Turnip and something. Don’t ask what.'},
  ],
  opinions:{maud:'The Elder fixed my leg. Twice. Same leg.',hale:'Hale frightens the sheep. And me.',wren:'Wren chases my sheep. They like it, I think.',brannoc:'Loud forge. Sheep hate it.',mira:'Mira bought my wool once and sold it back to me as a hat.',tobin:'Good man. Good stew.',gorm:'Gorm sleeps in my barn when Tobin locks him out.',ilse:'The Sister blessed my flock. Two of them glowed after. Unrelated, probably.'},
  gossip:['A crow sat on the well and didn’t move all morning. That’s bad, or good.','The sheep faced north all night.','Found a hoofprint that wasn’t a hoof.'],
  quest:{id:'pell_wisps',title:'Wisps in the Fog',ask:'Wisps have been drifting down to the field at night. Could you thin them out, in the Spire? Say, eight of them?',goal:{type:'kill',id:'wisp',n:8},reward:{gold:60},done:'The field’s been quiet. The sheep slept. Here, it’s not much, but it’s honest.'}
},
/* ---------------------------------------------------------------- Wren */
wren:{name:'Wren',title:'Village Child',where:'running round the square',
  persona:'Nine years old, fearless, wants to be a knight. Lost her parents to the fog; Elder Maud looks after her. Talks fast, asks for souvenirs.',
  voice:{greet:['Hi! Hi! Did you fight anything?','You’re back!','Knight! Over here!'],unknown:['I don’t know! Can I come next time?','Hmm. I’ll ask the chickens.'],bye:['Bye! Bring me something!','Be brave!']},
  facts:[
    {keys:['who are you','yourself','your name','about you'],text:'I’m Wren! I’m going to be a knight. Captain Hale says when I’m taller than the well.'},
    {keys:['parents','mother','father','family'],text:'My mum and dad went into the fog to look for a lost goat. Elder Maud says they’re watching me. I wave sometimes.'},
    {keys:['chicken','chickens'],text:'I can run faster than the chickens. Not the brown one though. The brown one is a menace.'},
    {topic:'archer',text:'Skeleton archers! Bring me back a finger. A small one!'},
    {keys:['knight','sword','fight'],text:'Brannoc let me hold a hammer once. It was SO heavy. Swords must be heavier. I’m practising with a stick.'},
  ],
  opinions:{maud:'Elder Maud makes me eat greens.',hale:'Captain Hale is the best! He’s scary but he’s the best.',pell:'Pell’s sheep are my army.',brannoc:'Brannoc has a beard you could lose a cat in.',mira:'Mira gives me the broken sweets.',tobin:'Tobin tells the best stories. One has a dragon!',gorm:'Gorm sings when he walks. Badly.',ilse:'Sister Ilse lets me light the candles.'},
  gossip:['Gorm fell in the trough!','I saw a bat as big as a dog. Maybe a small dog.','The brown chicken bit Captain Hale.'],
  quest:{id:'wren_finger',title:'A Souvenir for Wren',ask:'Bring me a skeleton finger! You have to beat lots of archers to find a good one. Like six!',goal:{type:'kill',id:'archer',n:6},reward:{gold:30,rapport:3},done:'A finger! It’s perfect. I’m naming it Gerald. Here, you can have my lucky crowns.'}
},
/* ---------------------------------------------------------------- Brannoc */
brannoc:{name:'Brannoc',title:'Blacksmith',where:'at the forge',
  persona:'Gruff blacksmith, trained under dwarven smiths in the hills. Few words, deep pride in his work. Secretly sentimental. Knows metal, weapons and the dwarven ballistas.',
  voice:{greet:['Hm.','You again. Good.','Mind the sparks.'],unknown:['I hit metal. Ask someone who talks.','Don’t know. Don’t care.'],bye:['Keep it sharp.','Hm. Go on.']},
  facts:[
    {keys:['who are you','yourself','smith','blacksmith','about you'],text:'Brannoc. I make things that cut and things that stop cutting. Learned from the hill dwarves. They don’t teach twice.'},
    {topic:'shards',text:'Iron shards. Brutes and elites carry them. Bastion masters drop a fistful. Bring me shards and crowns.'},
    {keys:['upgrade','sword','blade','armor','armour','weapon','forge','steel'],text:S=>S.sword>=5&&S.armor>=5?'Dawnbreaker and the Aegis. Nothing left to make. Proud of those.':S.sword<=S.armor?`Your ${SWORDS[S.sword]} is the weak link. Next is ${SWORDS[S.sword+1]}.`:`Your ${ARMORS[S.armor]} won’t hold. Next is ${ARMORS[S.armor+1]}.`},
    {topic:'ballista',text:'Dwarven work. Wind them up and they find their own targets. I couldn’t make one if I tried. I’ve tried.'},
    {keys:['dwarf','dwarves','dwarven','hills'],text:'Hill dwarves. Short, loud, perfect welds. They closed their gates when the curse came.'},
    {topic:'brute',text:'Brutes have thick hide. Whetted blade helps. Mira sells stones.'},
  ],
  opinions:{maud:'Elder’s alright.',hale:'Hale’s spear was my first good work. He still oils it.',pell:'Shepherd. Nervous.',wren:'The girl. Hm. Made her a little wooden sword. Don’t tell her it was me.',mira:'Mira overcharges for whetstones I could make. I don’t make whetstones.',tobin:'Tobin owes me for a hinge.',gorm:'Gorm could swing a hammer once. Now he swings a mug.',ilse:'The Sister doesn’t like noise. I like noise.'},
  gossip:['Coal’s low. Spire’s smoke is high.','Bent three nails today. Bad omen, or bad nails.'],
  quest:{id:'brannoc_brutes',title:'Hide for the Bellows',ask:'Bellows are torn. Brute hide makes the best leather. Bring down four brutes.',goal:{type:'kill',id:'brute',n:4},reward:{gold:40,shards:3},done:'Good hide. Bellows will sing. Take these shards. Use them here.'}
},
/* ---------------------------------------------------------------- Mira */
mira:{name:'Mira',title:'Merchant',where:'in Mira’s Sundries',
  persona:'Shrewd, quick-witted merchant and alchemist from the river towns. Brews the healing draughts herself. Her younger brother Teo went into the Drowned Crypts and never returned; she keeps his satchel behind the counter.',
  voice:{greet:['Welcome back, best customer.','Browsing or buying?','Ah, coin on legs.'],unknown:['No idea, and I don’t sell ignorance.','That’s not on my shelves.'],bye:['Come back richer.','Pleasure doing business.']},
  facts:[
    {keys:['who are you','yourself','merchant','about you','shop'],text:'Mira, from the river towns. I sell what keeps you alive, at prices that keep me alive.'},
    {topic:'draught',text:'Healing draughts. I brew them myself: river moss, honey, and a secret. The secret is more honey.'},
    {topic:'ward',text:'A Ward Charm lets you rise once if you fall. One use. Don’t waste it on pride.'},
    {keys:['whetstone','whet','sharpen'],text:'A whetstone gives you a quarter more bite for one expedition. Brannoc says he could make them. He doesn’t.'},
    {keys:['brother','teo','satchel'],text:'Teo. My little brother. He went into the Drowned Crypts chasing a cure for the curse. I keep his satchel. In case.'},
    {topic:'crypts',text:'The Drowned Crypts. Hexers there curse the ground. Don’t stand in the purple.'},
    {topic:'spire',text:'The Spire is bad for business and good for business. Mostly good. Everyone who goes in needs draughts.'},
    {topic:'hexer',text:'Hexers raise cursed circles. Step out of them, then hit the hexer while it chants.'},
    {keys:['price','prices','discount','cheap','expensive'],text:S=>S.npc&&S.npc.mira&&S.npc.mira.rapport>=6?'For you? I’ll pretend I didn’t hear that. ...Fine. You’re a good customer.':'Prices are fair. Fair to me.'},
  ],
  opinions:{maud:'The Elder pays on time. Rare.',hale:'Hale bought one draught in ten years. One.',pell:'Pell paid me in wool. I made it work.',wren:'Wren keeps asking for the broken sweets. I keep breaking them.',brannoc:'Brannoc pretends to hate me. He buys my lamp oil.',tobin:'Tobin’s stew is the only thing I don’t sell. Annoying.',gorm:'Gorm owes me nine crowns.',ilse:'Ilse blesses my draughts. Can’t prove it helps. Can’t prove it doesn’t.'},
  gossip:['A river barge brought news: the dwarves’ gates are still shut.','Lamp oil’s dear this week. Blame the Spire.','Someone bought every candle I had. Ilse, probably.'],
  quest:{id:'mira_crypts',title:'Teo’s Trail',ask:'If you reach the Drowned Crypts, look for any sign of Teo. Just get there. That’s all I ask.',goal:{type:'reach',id:2,n:1},reward:{ward:1,gold:40},done:'You made it to the Crypts. No sign of him? ...No. Thank you for looking. Take a Ward Charm. On the house. Don’t tell anyone.'}
},
/* ---------------------------------------------------------------- Tobin */
tobin:{name:'Old Tobin',title:'Innkeeper',where:'at The Drowsy Wyvern',
  persona:'Jovial innkeeper and the village storyteller. Knows every rumour. Cooks the famous stew. Was a travelling bard before settling down.',
  voice:{greet:['Sit, sit!','The hero returns!','Fire’s warm and the stew’s warmer.'],unknown:['Never heard that one. Might steal it for a song.','No idea. But I can make something up.'],bye:['Mind the step.','Come back hungry.']},
  facts:[
    {keys:['who are you','yourself','innkeeper','about you','bard'],text:'Tobin. I sang in every tavern from here to the sea. Then I bought one so I’d stop being thrown out of them.'},
    {topic:'stew',text:'Hearty stew. Twenty-five more health for your next expedition. The secret is love. And lard.'},
    {topic:'hexmother',text:'They say the Hexmother was a healer here once. Folk don’t talk about it. Ask the Elder, gently.'},
    {topic:'king',text:'The Hollow King has no face under that crown. Gorm swears he saw it. Gorm swears a lot of things.'},
    {keys:['rumor','rumour','rumors','rumours','news','story','stories'],text:S=>choice(['There’s a dragon in one of my stories. Not in the Spire. Probably.','A ballista beside the Heartstone fires on its own. Old dwarven work.','Brutes charge in a straight line. Step aside and hit them while they’re dizzy.',`Folk say you’ve put down ${S.kills} horrors so far. I’ve started a song.`])},
  ],
  opinions:{maud:'The Elder taught me to cook. She still corrects my salt.',hale:'Hale drinks one ale and pays for three. Good man.',pell:'Pell brings me lamb. I don’t ask whose.',wren:'Wren sits by the fire for stories. Best audience I ever had.',brannoc:'Brannoc fixed my hinge. I owe him. I’ll pay. Eventually.',mira:'Mira and I have an arrangement. She doesn’t sell stew. I don’t sell draughts.',gorm:'Gorm’s my best customer and my worst.',ilse:'The Sister comes in for tea, never ale. Suspicious.'},
  gossip:['Gorm slept under table three. Again.','The chimney’s been whistling a tune I don’t know.','A pilgrim asked the way to the Spire. I sent him home.'],
  quest:{id:'tobin_ghouls',title:'Ghouls in the Cellar Road',ask:'Ghouls have been sniffing round the cellar road. Clear out a dozen in the Spire and I’ll feed you for free.',goal:{type:'kill',id:'ghoul',n:12},reward:{gold:30,stew:true},done:'Not a sniff all week. Your next stew’s on the house, already in the pot.'}
},
/* ---------------------------------------------------------------- Gorm */
gorm:{name:'Gorm the Drunk',title:'Tavern Regular',where:'at The Drowsy Wyvern',
  persona:'Former soldier in Hale’s squad. The only other survivor. Drinks to forget what he saw at the top of the Spire. Rambling and funny, but now and then says something true and chilling.',
  voice:{greet:['Hic. Hullo.','My friend! My best friend!','Who’s that? Oh. You.'],unknown:['Dunno. Buy me a drink and I’ll make it up.','Hic. What were we talking about?'],bye:['Don’t die. Hic.','Bring ale.']},
  facts:[
    {keys:['who are you','yourself','about you'],text:'Gorm! Soldier. Retired. Very retired. Extremely retired.'},
    {keys:['squad','hale','soldier','past'],text:'I was in Hale’s squad. Twelve went in. Two came out. He walked. I... hic... crawled. For a week.'},
    {topic:'king',text:S=>S.wins>0?'You saw it too, didn’t you. Under the crown. Nothing. Just... looking back at you. Hic. Need another.':'I saw the King. Under the crown there’s no face. There’s a hole, and something in it looks out. ...Hic. Forget I said that.'},
    {topic:'blessings',text:'Moonblade! Get the Moonblade blessing. Shoots a little moon. Lovely.'},
    {topic:'ghoul',text:'The trick with ghouls... hic... is to hit them before they hit you.'},
  ],
  opinions:{maud:'The Elder cut me off once. Once.',hale:'Hale won’t look at me. I don’t blame him.',pell:'Pell’s barn is very comfortable.',wren:'Little Wren! She laughs at my songs. Only one who does.',brannoc:'Brannoc and I arm-wrestled. I lost. Then I lost again.',mira:'I owe Mira... some crowns. Many crowns.',tobin:'Tobin’s a saint. A saint with a tab.',ilse:'The Sister says I can be forgiven. For what, I ask. She just looks at me.'},
  gossip:['Someone stole my hat. I was wearing it.','The ale tastes like rain today. Good rain.'],
},
/* ---------------------------------------------------------------- Ilse */
ilse:{name:'Sister Ilse',title:'Keeper of the Chapel',where:'in the Chapel of First Light',
  persona:'Serene keeper of the chapel and the village’s scholar of the old lore. Knows the history of the Spire, the King and the Heartstones. Gentle, precise, a little mysterious.',
  voice:{greet:['The light remembers you.','Peace be with you.','Welcome, child of the gate.'],unknown:['That is not in the old books I keep.','Some things the light has not shown me.'],bye:['Walk in the light.','Go with grace.']},
  facts:[
    {keys:['who are you','yourself','sister','about you','chapel'],text:'I keep the Chapel of First Light, and its books, and its candles. Mostly the candles.'},
    {topic:'spire',text:'It was a lighthouse for pilgrims. Then a king climbed it and refused to come down, even after he died. His grief became the curse.'},
    {topic:'king',text:'King Aldric of Mournhold. His queen died of fever, and he climbed the Spire to be closer to the stars she loved. He waits there still, hollow, for a dawn that will not come.'},
    {topic:'heartstone',text:'The Heartstones are pieces of the old lighthouse lamp. As long as they shine, the curse cannot pass them.'},
    {topic:'candle',text:'A Vigil Candle lets you carry one more draught. The light makes room for those who carry it.'},
    {topic:'blessings',text:'The blessings are gifts from the old gods of the road. They last until you leave the Spire. Choose ones that sing together.'},
    {keys:['dawn','prayer','dawn prayer'],text:'The Dawn Prayer lets you choose a blessing before your first hall. A small mercy for the road.'},
    {topic:'hexmother',text:'Vael. She tried to heal the King’s grief and took it into herself. Pity her, even as you strike.'},
  ],
  opinions:{maud:'Maud carries a sorrow about Vael. Let her tell you in her time.',hale:'The Captain lights a candle every night. He thinks I do not notice.',pell:'Pell asks me to bless his sheep. I do. It harms no one.',wren:'Wren lights the candles with such care.',brannoc:'Brannoc forged our chapel bell. He will not admit it.',mira:'Mira lights a candle for her brother each week.',tobin:'Tobin’s songs are half true. The true half is lovely.',gorm:'Gorm saw something at the top of the Spire. Pray for him.'},
  gossip:['The candles burned blue last night.','A dove nested in the bell tower.','The old books mention a fourth Heartstone. I cannot find it.'],
  quest:{id:'ilse_vael',title:'Rest for Vael',ask:'Hexmother Vael has suffered long enough. Defeat her, and let her rest.',goal:{type:'boss',id:'hexmother',n:1},reward:{gold:80,candle:1},done:'She is at rest. I felt the candles steady. Let me light one for you, in thanks. Your satchel will hold one more draught.'}
},
};
// interior and village NPC names to knowledge-base ids
const NPC_IDS={'Elder Maud':'maud','Captain Hale':'hale','Pell the Shepherd':'pell','Wren':'wren','Brannoc':'brannoc','Mira':'mira','Old Tobin':'tobin','Gorm the Drunk':'gorm','Sister Ilse':'ilse'};
