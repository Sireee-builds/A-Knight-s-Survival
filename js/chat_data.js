/* Ravenmoor small talk: short, friendly back-and-forth conversations with each villager.
   `talk`  – things you can bring up. You say `you`, they answer `they`, then you pick a reply from `then`
             ([what you say, what they answer]).
   `asks`  – things they bring up themselves when you walk over: they say `they`, you answer from `then`.
   Add a conversation by copying one block. Lines can be functions of the save (S), like the facts. */
const SMALLTALK={
maud:{
  talk:[
    {you:'How are you holding up, Maud?',they:'My knees ache when the fog rolls in, and it rolls in every night. But I’ve buried worse aches than these.',
      then:[['You should rest more.','Rest? At my age, child, every nap is a rehearsal. I’d rather be by the well, counting lamps.'],['Anything I can do?','You already do it. You come home. That’s all an old woman asks.']]},
    {you:'What was Thornwick like when you were young?',they:'Louder. There was a fair every harvest, with pipers and a greased pig nobody ever caught. Your grandfather nearly did, once.',
      then:[['My grandfather chased a pig?','Chased it straight into the well! We fished him out laughing. He never lived it down.'],['Do you miss those days?','I miss the people. The days, I’d like back. Help me get them back, and we’ll have that fair again.']]},
    {you:'What herbs are good for wounds?',they:'Yarrow to stop the bleeding, comfrey to knit it, and a cup of Tobin’s stew to stop the complaining.',
      then:[['The stew is medicine now?','Everything is medicine if you believe in it hard enough. Don’t tell Mira I said so.'],['Could you teach me sometime?','Gladly. Though the Spire seems to be teaching you plenty already.']]},
  ],
  asks:[
    {they:'Have you eaten today? Don’t lie to me. I can always tell.',then:[['Not yet.','Then go to the tavern before anything else. Heroes who skip supper end up as stories.'],['Tobin fed me.','Good. That man’s stew has saved more lives than my herbs.'],['I’m not hungry.','Hm. That’s what your grandfather said, the day he fainted in my garden.']]},
    {they:'You’ve got your grandfather’s frown, you know. Something troubling you?',then:[['Just tired.','Then sleep. The Spire will still be there tomorrow, worse luck.'],['The Spire.','It troubles all of us. But you’re the first one who keeps walking back out of it.'],['Nothing, really.','Mm. Nothing has a way of becoming something. My door is open.']]},
  ]},
hale:{
  talk:[
    {you:'Quiet watch today?',they:'Quiet is when you worry. Loud, at least you know where they are.',
      then:[['Do you ever sleep?','In shifts. Four hours. The dog takes the rest.'],['I’ll keep my eyes open too.','Good. Two pairs of eyes beat one. Even if one pair is green.']]},
    {you:'Where’s your dog?',they:'Ran off chasing a wisp last spring. Came back a week later, fat and pleased with himself. Now he comes and goes.',
      then:[['Sounds like a good dog.','He’s a terrible dog. Best one I ever had.'],['Want me to look for him?','No. He knows the way home. Like you.']]},
    {you:'How did you learn to fight?',they:'Badly, at first. Then a sergeant broke my nose and I learned faster.',
      then:[['That sounds painful.','It was. Lesson stuck, though. Keep your guard up.'],['Will you break my nose?','Not today. Ask me again after you lose a fight you should have won.']]},
  ],
  asks:[
    {they:'You. Did you eat, sleep and fix your armor?',then:[['Yes, Captain.','Good. Now do it again tomorrow.'],['Two out of three.','Two out of three gets you killed one time in three. Go see Brannoc.'],['Do you ask everyone this?','Only the ones I want back alive.']]},
    {they:'Stand straight. Hm. Better than last week.',then:[['Thank you, Captain.','Don’t thank me. Thank whatever you’ve been practising.'],['I’ve been training.','It shows. Keep at it.']]},
  ]},
pell:{
  talk:[
    {you:'How are the sheep today?',they:'Nervous. Bramble keeps staring at the Spire. Clover keeps eating my sleeve. So, normal.',
      then:[['They have names?','All forty-two of them! Well, forty. Two of them went into the fog and came back… different.'],['Clover sounds hungry.','Clover is always hungry. I think she’s part goat.']]},
    {you:'Read any omens in the clouds lately?',they:'This morning a cloud looked like a sword, then like a crown, then like a duck. I don’t know what the duck means.',
      then:[['Maybe it means good luck.','You think? Oh, I hope so. I’ll tell the sheep.'],['Maybe it means lunch.','Ha! Now you sound like Clover.']]},
    {you:'Do you like being a shepherd?',they:'I love it. It’s quiet, mostly. You learn to hear the wind change. And sheep never ask you to be braver than you are.',
      then:[['You seem brave to me.','Me? I hid behind a ewe when the fog came. But… thank you.'],['That sounds peaceful.','It was. It will be again, I think. When you’ve finished up there.']]},
  ],
  asks:[
    {they:'Oh! Hello! Did you see the sky this morning? It was pink. Pink is good. Probably.',then:[['I saw it. Beautiful.','Wasn’t it? I took it as a sign you’d come home safe. And you did!'],['I was asleep.','Next time I’ll knock. You shouldn’t miss a pink sky.']]},
    {they:'Would you… like to hold a lamb? It calms the nerves.',then:[['I’d love to.','Here. Gently. See? Nothing in the Spire can be this soft.'],['Maybe later.','Of course. The offer stands. The lamb isn’t going anywhere. Well, it might.']]},
  ]},
wren:{
  talk:[
    {you:'What are you up to, Wren?',they:'Training! I hit the fence post forty times today. It didn’t hit back, so I win.',
      then:[['Good form, recruit.','RECRUIT? Did you hear that? I’m a recruit now!'],['Poor fence post.','It’s fine. It’s a very brave fence post.']]},
    {you:'Who’s your hero?',they:'You, obviously. And Captain Hale. And Maud, but don’t tell her, she’ll get soppy.',
      then:[['I’m honored.','You should be. I don’t pick just anybody.'],['Your secret’s safe with me.','Pinky swear? Knights keep pinky swears.']]},
    {you:'What do you want to be when you grow up?',they:'A knight! Or a dragon. A knight who rides a dragon. That’s allowed, right?',
      then:[['Anything is possible.','I KNEW it. I’m telling Pell. He said dragons aren’t real.'],['Start with a pony.','Fine. A pony. But a really fierce pony.']]},
  ],
  asks:[
    {they:'Did you bring me a souvenir? A bone? A ghost? A tiny skeleton?',then:[['Not this time.','Next time then! Something with teeth, please.'],['Just this pebble.','Oh. It’s… a great pebble. I’ll put it with my good pebbles.'],['Ghosts don’t fit in pockets.','Then you need bigger pockets. Mira sells those, probably.']]},
    {they:'Is it scary in the Spire? Like, REALLY scary?',then:[['Very scary.','I knew it. I’m going to be so brave about it when it’s my turn.'],['Not when you’re prepared.','Then I’ll prepare! I’ll eat two breakfasts.'],['Only the bosses.','What’s the BIGGEST one? Tell me everything!']]},
  ]},
brannoc:{
  talk:[
    {you:'Busy day at the forge?',they:'Every day’s busy. The Spire doesn’t take holidays, so neither do I.',
      then:[['You should take one anyway.','Hm. Maybe when the King’s dead. I’ll sleep for a week.'],['Thanks for keeping me in steel.','…It’s good steel. Bring it back in one piece.']]},
    {you:'What’s your favourite thing you’ve ever made?',they:'A cradle. Iron and oak. For a family down the river. Didn’t charge them.',
      then:[['That’s kind of you.','Don’t spread it around. Ruins my reputation.'],['A cradle? From you?','Smiths make more than swords. We just get asked for swords more.']]},
    {you:'Do you ever miss the hills?',they:'Every winter. The dwarves sang while they worked. Here, I just hum.',
      then:[['You could sing here.','And scare the chickens? No.'],['I’d like to hear you hum.','…Maybe. When the forge is loud enough that nobody notices.']]},
  ],
  asks:[
    {they:'Let me see that blade. Hm. You’ve been parrying with the flat again.',then:[['Guilty.','Edge for cutting, flat for nothing. Remember that.'],['Is it bad?','Not yet. Bring it by and I’ll true it up.']]},
    {they:'You walk heavier on your left. Armor pinching?',then:[['A little.','Come by. I’ll loosen the strap. Can’t fight well if you’re limping.'],['I hadn’t noticed.','I notice. That’s my job.']]},
  ]},
mira:{
  talk:[
    {you:'How’s business?',they:'Booming, darling. Nothing sells potions like a cursed tower down the road.',
      then:[['That’s a bit grim.','Grim pays the rent. Kindness pays my debts to the gods.'],['Glad someone’s doing well.','Oh, I’d trade every coin for a quiet year. But since nobody’s offering…']]},
    {you:'How do you make the draughts?',they:'Red moss, spring water, a pinch of salt and a secret I will take to my grave. Possibly yours, if you ask again.',
      then:[['I’ll stop asking.','Wise. Very wise. I like you more already.'],['Is the secret love?','…It’s honey. Don’t tell anyone.']]},
    {you:'Where did you live before Thornwick?',they:'The river towns. Barges, markets, thieves on every corner. I miss the noise.',
      then:[['Thornwick must feel quiet.','Too quiet. I talk to the shelves sometimes. They’re good listeners.'],['Will you go back someday?','When I find my brother. Then we’ll see.']]},
  ],
  asks:[
    {they:'You look like someone who’s about to run out of draughts. Am I wrong?',then:[['You’re never wrong.','Flattery! I’ll knock a copper off. Maybe.'],['I’m stocked, thanks.','For now. The Spire has a way of emptying pockets.']]},
    {they:'Did you see anything shiny down there? Gems, trinkets, rings?',then:[['Only bones.','Bones sell too, to the right sort of wizard. Keep that in mind.'],['A few relics.','Keep them. Relics are worth more on you than on my shelf.']]},
  ]},
tobin:{
  talk:[
    {you:'What’s cooking today?',they:'Stew! It’s always stew. Today it’s stew with opinions.',
      then:[['Opinions?','Extra pepper. It argues with your tongue. Wonderful.'],['Save me a bowl.','Already did. It’s got your name carved on the spoon.']]},
    {you:'Sing me something?',they:'Ahem. “The knight went up, the knight came down, the knight came back to Thornwick town…” I’m still working on the second verse.',
      then:[['That’s about me?','Every good song needs a hero. You’re the only one we’ve got!'],['Catchy!','Isn’t it? Gorm’s already sung it wrong three times.']]},
    {you:'How’s the tavern holding up?',they:'Full of tired folk and good smells. Just how I like it.',
      then:[['You keep this place warm.','Somebody has to. The Spire’s cold enough for all of us.'],['Any trouble?','Only Gorm. And Gorm is a cheerful kind of trouble.']]},
  ],
  asks:[
    {they:'There’s my favourite customer! Sit down, sit down. Rough day?',then:[['Very.','Then you get the big bowl. Doctor’s orders. I’m not a doctor.'],['Not bad, actually.','Ha! Then you get the big bowl to celebrate.']]},
    {they:'Settle a bet for me. Can a ghoul swim?',then:[['They sink like stones.','Ha! Gorm owes me a copper.'],['No idea.','Hm. I’ll call it a draw and keep the copper anyway.']]},
  ]},
gorm:{
  talk:[
    {you:'How are you, Gorm?',they:'Wonderful! Terrible! Somewhere in between. Pass the ale.',
      then:[['Maybe drink some water.','Water? Hic. Water is for washing. And for ships.'],['You seem cheerful.','Cheerful is cheaper than sober. Hic.']]},
    {you:'Tell me a war story.',they:'Once, I fought a skeleton for an hour. Turned out it was a coat rack. Very skilled coat rack.',
      then:[['Who won?','The coat rack. It’s still in the tavern. We don’t talk.'],['Is that true?','Every word! Some of the words.']]},
    {you:'Do you and Hale talk much?',they:'Hale talks. I listen. Then I forget. Then he talks again. It’s a good arrangement.',
      then:[['He seems to care about you.','…Yeah. He does. Don’t tell him I said that.'],['Sounds like friendship.','The best kind. The kind that drags you home.']]},
  ],
  asks:[
    {they:'You! You’re the hero! Hic. Buy me a drink and I’ll tell you a secret.',then:[['What secret?','The secret is… hic… I forgot. But it was a good one.'],['No thanks.','Fair. Fair. You’re saving coin for armor. Smart hero.']]},
    {they:'Shhh. Do you hear that? The Spire’s humming again.',then:[['I don’t hear anything.','Good. Lucky you. Stay lucky.'],['I hear it too.','Then we’re both mad. Cheers to that.']]},
  ]},
ilse:{
  talk:[
    {you:'How are you, Sister?',they:'At peace, mostly. The candles keep me company, and so do you, it seems.',
      then:[['It’s calm in here.','It is meant to be. Stay as long as you need.'],['Do you get lonely?','Sometimes. Then someone opens the door, like you just did.']]},
    {you:'Do you ever doubt the Light?',they:'Every night. And every morning, the sun comes up anyway. That’s my answer.',
      then:[['That’s a good answer.','It took me twenty years to find it. Keep it, it’s yours now.'],['I doubt it too.','Then we can doubt together. It’s easier with company.']]},
    {you:'What do you read all day?',they:'Old chronicles. Pilgrim songs. Recipes, sometimes. Even scholars get hungry.',
      then:[['Any good recipes?','Honey cakes. I’ll bake some if the Spire lets us have a quiet week.'],['Anything about the Spire?','More than I’d like. Ask me any time.']]},
  ],
  asks:[
    {they:'You carry a lot on your shoulders. Would you like a moment of quiet?',then:[['Yes, please.','Then breathe. In. Out. There. The Light doesn’t ask for more than that.'],['I’m all right.','Good. The offer is always open.']]},
    {they:'Did you see the stars last night? They were very bright.',then:[['I did.','I like to think they’re watching over you. Old superstition. Comforting, though.'],['I missed them.','There will be more. There always are.']]},
  ]},
};
