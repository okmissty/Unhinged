// game content
// everything the player reads lives here. to change any dialogue, i only need this file

// the courses of a date. i get one move per course, and the last one is the check
const COURSES = ["Drinks", "Appetizer", "Main Course", "Second Glass", "Dessert", "The Check"];
// the order monsters show up in the hunter's guide and the make your move menu
const MONSTER_ORDER = ["vampire", "werewolf", "witch", "banshee", "siren", "human"];
// every monster: its name, what kills it, its color, and its tells
const MONSTERS = {
  vampire:  { name: "Vampire",  counter: "wooden stake",  color: "#e0303a", tells: ["Won't touch garlic", "No reflection, camera-shy", "Compelled to count spilled salt or seeds", "Avoids running water", "Can't come in unless invited"] },
  werewolf: { name: "Werewolf", counter: "silver bullet", color: "#f2a33a", tells: ["Burned by silver", "Restless near the full moon", "Craves meat, the rawer the better", "Dogs howl at them"] },
  witch:    { name: "Witch",    counter: "salt circle",   color: "#6fd08c", tells: ["Keeps black cats as familiars", "Can't cross a line of salt", "Tracks the moon's phases exactly", "Always floats in water", "Can lift (or cast) bad luck"] },
  banshee:  { name: "Banshee",  counter: "iron bell",     color: "#9fc4ff", tells: ["Sings or hums mournful songs", "Knows when someone will die", "Always combing their hair", "Hates saying goodbye"] },
  siren:    { name: "Siren",    counter: "wax earplugs",  color: "#4fd1c5", tells: ["Irresistible singing voice", "Always near the water", "Only eats seafood", "Hair is somehow always damp"] },
  // not a monster: this is how i clear a date. two of the five matches are human
  human:    { name: "Human",    counter: "polite goodbye", color: "#e8d9c7", tells: ["Every odd answer has a normal explanation", "Reacts like a believer: scared of bad luck, not hurt by it", "Clues point at different monsters instead of one"] },
};
// every move i can make on a date
// kind: a test gives me a clue but raises suspicion, a charm lowers it
// sus: how much suspicion goes up (or down if it's negative)
// short: the clue's name in my notes
// label: the button text
// say: what i say or do
const ACTIONS = {
  garlic:   { kind: "test", sus: 10, short: "Garlic bread", label: "Order garlic bread to share", say: "Wanna split the garlic bread? My treat." },
  mirror:   { kind: "test", sus: 14, short: "Mirror selfie", label: "Suggest a mirror selfie", say: "Okay, that mirror has insane lighting. Selfie?" },
  salt:     { kind: "test", sus: 12, short: "Spilled salt", label: "'Accidentally' knock over the salt", say: "(You bump the salt shaker. It goes everywhere.) Oop. My bad." },
  silver:   { kind: "test", sus: 20, short: "Silver ring", label: "Show off your silver ring", say: "This was my grandma's ring. Real silver. Wanna see?" },
  moon:     { kind: "test", sus: 8,  short: "Full moon", label: "Mention the full moon", say: "Did you see the moon on the way here? Pretty sure it's full tonight." },
  steak:    { kind: "test", sus: 5,  short: "Steak order", label: "Recommend the steak", say: "Everyone says the steak here is crazy good. How do you like yours?" },
  pets:     { kind: "test", sus: 4,  short: "Pets", label: "Ask about pets", say: "Okay, important question. Cat person or dog person?" },
  umbrella: { kind: "test", sus: 16, short: "Umbrella indoors", label: "Open an umbrella indoors", say: "(You pop your umbrella open. Indoors. The waiter stares.) ...Just checking it works." },
  song:     { kind: "test", sus: 5,  short: "Favorite song", label: "Ask about their favorite song", say: "Real question. What's your go-to song?" },
  river:    { kind: "test", sus: 8,  short: "River walk", label: "Suggest a walk by the river after", say: "Wanna walk by the river after this?" },
  compliment: { kind: "charm", sus: -15, label: "Compliment them", say: "Not gonna lie, you have really nice eyes." },
  joke:     { kind: "charm", sus: -12, label: "Tell a joke", say: "Why don't skeletons go on dates? No body to go with." },
  job:      { kind: "charm", sus: -10, label: "Ask about their job", say: "So what do you do when you're not on here?" },
};
// which moves are tests and which are charms. each turn offers 2 random tests and 1 charm
const TEST_IDS = ["garlic", "mirror", "salt", "silver", "moon", "steak", "pets", "umbrella", "song", "river"];
const CHARM_IDS = ["compliment", "joke", "job"];

// the five matches
// id, name, age, bio, interests: what's on their profile (the id also names their art files)
// active: the line under their name, like when they were online and how far away
// monster: a key from MONSTERS, or human for a decoy
// lines: intro, warn (at 55%), snap (at 100%), win, wrong (%s becomes the monster or weapon i guessed)
// reactions: one per test, as [what they say, my note, their face, what the clue points to]
// points to: their own type for a real tell, human for normal behavior, or none for a red herring
// only clues that point to my answer count as proof
// charms: one line per charm move
// every date needs a reaction for every test and a line for every charm, or it breaks
// small talk stays normal so tells only slip out when i test them
const DATES = [
  {
    id: "dorian", name: "Dorian", age: 29, monster: "vampire",
    bio: "Night owl. Ranked grind till sunrise. I train MMA (yes, that's where the scar's from).",
    interests: ["Gaming", "MMA", "Late nights"],
    active: "Active at 2 AM · 3 miles away",
    lines: {
      intro: "Hey. You're even cuter than your pictures. I'll be on my best behavior.",
      warn: "You've got a lot of questions. I like curious, but damn.",
      snap: "Alright- I know what you are. Guess I can stop being nice.",
      win: "A stake? Damn. Very old school. ... *he bears his fangs launching himself at you but you finish the job*",
      wrong: "A %s? Wow. I was just starting to like you- nice try but not even close. My turn.",
    },
    reactions: {
      garlic: ["Nah, I'm good. Ate before I came. Go for it though.", "passed on it way too fast", "sus", "vampire"],
      mirror: ["I'll pass on that one. Cameras hate me, I always look chopped. Trust me, I'm way better in person.", "dodged the camera completely", "sus", "vampire"],
      salt: ["I got it. One, two, three... sorry, hold on. Forty-one, forty-two...", "started counting the grains. could NOT stop", "sus", "vampire"],
      silver: ["Nice- I'm more of a gold guy, but it looks good on you.", "no reaction", "neutral", "none"],
      moon: ["Didn't notice, honestly. I was up gaming till 5 AM last night. Days and nights kinda blur.", "doesn't care, games till 5 AM", "happy", "none"],
      steak: ["Rare. Like, barely cooked. Gotta get that protein for training.", "wants it very rare", "happy", "none"],
      pets: ["Neither. Animals don't really vibe with me.", "animals don't like him", "neutral", "none"],
      umbrella: ["Bold move... I've survived way worse luck than that, trust me.", "unbothered", "neutral", "none"],
      song: ["Castltania soundtracks for sure, no shame. Peak 4 AM music.", "plays Castltania at 4 AM", "happy", "none"],
      river: ["The river? Nah. We could just go back to yours instead- If you're inviting me, I mean.", "dodged the river, angling for an invite", "sus", "vampire"],
    },
    charms: {
      compliment: "Yeah? Keep looking, I don't mind.",
      joke: "Pffft okay, that got me. I haven't laughed like that in a long time.",
      job: "I coach a late-night MMA class. The scar? Sparring. You should see the other guy trust.",
    },
  },
  {
    id: "marilyn", name: "Marilyn", age: 26, monster: "human",
    bio: "ER nurse on nights, so I'm basically nocturnal. Will make you listen to true crime podcasts. Looking for someone who's fine with 3am breakfast.",
    interests: ["True crime", "Horror movies", "Night shifts"],
    active: "Active at 4 AM · 1 mile away",
    lines: {
      intro: "Hey. Sorry if I'm a little slow, I just woke up. This is basically my breakfast.",
      warn: "Hey, you okay? These are some really specific questions...",
      snap: "I'm gonna head out. I hope you're okay, genuinely, but this is too weird for me. Consider therapy!",
      win: "This was really nice. Text me when you get home, okay? I mean it.",
      wrong: "Is that a %s?? Put it down. Slowly. I'm calling security, and honestly? Consider therapy!",
    },
    reactions: {
      garlic: ["Can't, I'm allergic. Like, actually EpiPen allergic. But get some for you!", "said no, says she's allergic", "neutral", "none"],
      mirror: ["Okay, yes. Let me fix my lipstick. ...Okay, perfect.", "happily took the selfie", "happy", "human"],
      salt: ["Oh no. Throw some over your left shoulder. Please. Humor me, my grandma raised me on this stuff.", "freaked out, threw salt over her shoulder", "sus", "human"],
      silver: ["Pretty. I wear silver every day, it goes with literally all black.", "wears silver every day", "happy", "human"],
      moon: ["Ugh, full moons at work are the worst. I feel like The ER gets chaotic.", "says full moons make the ER crazy", "neutral", "none"],
      steak: ["Medium well, sorry. I see enough blood at work.", "medium well, squeamish about blood?", "neutral", "human"],
      pets: ["A Dog, his name is Biscuit. He's tiny, scared of everything, and I'd die for him.", "has a dog who loves her", "happy", "none"],
      umbrella: ["Close it, please, close it. Seven years of bad luck. I'm not risking it.", "genuinely scared of the bad luck", "sus", "human"],
      song: ["Mostly darkwave. And true crime podcasts, if those count.", "darkwave and true crime podcasts", "happy", "none"],
      river: ["Sure, but after sunset? I burn sooo easily.", "only after dark, says she burns easily", "neutral", "none"],
    },
    charms: {
      compliment: "Oh. Thank you. That's... really sweet, actually.",
      joke: "Ha. Okayy, that's going in the break room joke jar pal.",
      job: "ER nurse, nights. Long shifts, but somebody's gotta hold people's hands at 3 AM.",
    },
  },
  {
    id: "remy", name: "Remy", age: 27, monster: "werewolf",
    bio: "Personal trainer, trail runner, steak enthusiast. I swim laps at dawn. Busy one weekend a month, no exceptions.",
    interests: ["Hiking", "BBQ", "Swimming"],
    active: "Active 3 days ago · 6 miles away",
    lines: {
      intro: "Yo, hey! Sorry, I'm starving. You mind if we order, like, right now?",
      warn: "Dude. Why are you being so weird about everything?",
      snap: "Okay, I can smell the silver on you. You picked the wrong night.",
      win: "Silver.... Of course it's silver. I knew should've stayed home tonight. *Remy transforms too late*",
      wrong: "A %s?! Bro. Do I look like a %s? You know what- actually, don't answer that.",
    },
    reactions: {
      garlic: ["Garlic bread? Get two, honestly.", "ate it, no problem", "happy", "none"],
      mirror: ["Sure. Ugh, wait, I look so scruffy. I literally just shaved this morning too.", "fine on camera, complained about stubble", "neutral", "none"],
      salt: ["Whoops- Want me to grab the waiter?", "no reaction", "neutral", "none"],
      silver: ["Ow! Static, I guess? Weird. Can you put that away though?", "flinched like it burned him", "sus", "werewolf"],
      moon: ["Wait, tonight? For real? I mean, cool. Cool cool. What time is it?", "panicked and checked the time", "sus", "werewolf"],
      steak: ["Can they just... not cook it? Like, wave it near the grill.", "wants it basically raw", "happy", "werewolf"],
      pets: ["Dogs love me! Like, they lose it when I walk by. Howling and everything. Green flag amright?", "dogs howl when he walks by", "neutral", "werewolf"],
      umbrella: ["Ha, alrightt, superstituous rebel I'm kinda into it.", "unbothered", "happy", "none"],
      song: ["Anything I can scream along to in the car at full volume.", "car-karaoke guy", "happy", "none"],
      river: ["Love the river, I swim there at sunrise, burns off energy.", "loves swimming", "happy", "none"],
    },
    charms: {
      compliment: "Oh- Okay. Usually I'm the one doing the chasing.",
      joke: "LMAOOO. Okay, you're kinda funny.",
      job: "Personal trainer. Big on cardio. Chasing stuff. By that I mean Running!",
    },
  },
  {
    id: "theo", name: "Theo", age: 30, monster: "human",
    bio: "Dog trainer and amateur astronomer. Very hairy, very friendly. Ask me about my telescope. Ask me about my dogs. Please.",
    interests: ["Dogs", "Stargazing", "Camping"],
    active: "Active 1 hr ago · 2 miles away",
    lines: {
      intro: "Hey! Sorry if I smell like dog. Five of them and it was a Long day ahaha.",
      warn: "Wait, is this a quiz? Am I failing?",
      snap: "Okay, I don't know what this is, but I'm gonna go walk my dogs.",
      win: "That was fun! Same time next week? *happy smiles*",
      wrong: "Whoa, whoa, whoa! Put the %s down! I'm just a chill guy I swear!",
    },
    reactions: {
      garlic: ["Oh, absofluffinglutely. Extra garlic please.", "ate it, no problem", "happy", "human"],
      mirror: ["Hold on, beard check. Okay. Dang, we look good.", "fine with the mirror", "happy", "human"],
      salt: ["Oops. Is that bad luck? I can never remember which ones count.", "barely noticed", "neutral", "human"],
      silver: ["Nice. I'm more of a meteorite guy, honestly. Here, hold mine.", "held the silver, no problem", "neutral", "human"],
      moon: ["Almost! Full on Thursday. I'm bringing the telescope out, it's gonna be sick.", "knows the exact moon phase", "happy", "none"],
      steak: ["Rare, please. I grill a lot in my mansion btw", "likes it rare", "happy", "none"],
      pets: ["Dog person- Five dogs and They howl every time I leave the house, it's tragic.", "his dogs howl at him", "happy", "none"],
      umbrella: ["Is it raining in here or something??", "unbothered", "neutral", "none"],
      song: ["Campfire stuff I'd say. I also do a pretty solid wolf howl, wanna hear?", "offered to do a wolf howl, might be a furry?", "happy", "none"],
      river: ["The river is great! I camp out there most weekends.", "camps by the river a lot", "happy", "none"],
    },
    charms: {
      compliment: "Me? Really? *twirls hair* I'm like eighty percent beard.",
      joke: "Haha, okay, I'm stealing that one.",
      job: "I train dogs for a living. Big and small ones. They're all very good boys",
    },
  },
  {
    id: "hazel", name: "Hazel", age: 31, monster: "witch",
    bio: "Herbalist, tarot reader, terrible influence. Cat mom of three, all judgmental. Bring a good book or a better opinion.",
    interests: ["Tea", "Tarot", "Foraging"],
    active: "Active now · 4 miles away",
    lines: {
      intro: "There you are! I ordered us a bottle of wine. I hope you like it, because I'm not sharing the drink menu.",
      warn: "So many questions unrelated to our future together. I'm either being flattered or interviewed.",
      snap: "Darling, I clocked you at hello. Did you really think I wouldn't?",
      win: "A salt circle. How painfully basic. ...And effective *she burns*",
      wrong: "A %s? Oh, sweetheart. Do your homework.",
    },
    reactions: {
      garlic: ["Garlic's lovely, keeps all sorts of things away. Not me, though, clearly-.", "ate it, made a joke", "happy", "none"],
      mirror: ["Go on, then. Let me fix my hair. ...There. We look pretty cute *she blushes*.", "no problem with the mirror", "happy", "none"],
      salt: ["Would you mind sweeping that up? I'd rather not reach across it. Old shoulder injury. It a very long boring story.", "wouldn't reach across the salt", "sus", "witch"],
      silver: ["Lovely. My grandmother had one just like it, until I melted... misplaced it. Misplaced.", "no real reaction", "neutral", "none"],
      moon: ["Almost. It's full on Thursday, a little after three in the morning. Not that I keep track.", "knows the exact moon phase", "neutral", "witch"],
      steak: ["The wild mushroom risotto- I'd forage them myself, but the chef gets territorial.", "vegetarian, forages mushrooms", "neutral", "none"],
      pets: ["Cats for sure- three, all black voids. Better company than most people, and they tell me everything.", "three black cats that 'tell her things'", "happy", "witch"],
      umbrella: ["Oh, dear- Hold still. *She flicks her fingers at you.* There. Your luck's fine now. You're welcome.", "'fixed' the bad luck with a flick", "happy", "witch"],
      song: ["I hum while I cook, mostly old folk songs. My grandmother's taught me plenty", "hums old folk songs while she cooks", "neutral", "none"],
      river: ["Only if there's a picnic involved. And don't worry I never had any issues with sinking in water.", "says she's never sunk", "neutral", "witch"],
    },
    charms: {
      compliment: "I know... but it's sweet of you to notice.",
      joke: "That was utterly terrible- I love it. *she giggles*",
      job: "Herbalist. Teas, tinctures, the occasional remedy. Tarot on weekends, for the drama.",
    },
  },
];

// the field notes on the app screen. the actual rules are in how to play in index.html
const FIELD_NOTES = [
  "3 of these 5 matches are monsters. The other 2 are just very superstitious humans.",
  "Read the bios before you go. Real tells hide next to red herrings.",
  "Subtle tests barely raise suspicion. Save the risky ones for when you're close.",
  "Charm them right after a risky test, before the meter gets out of hand.",
  "Scared of bad luck isn't the same as hurt by it. Humans panic. Monsters can't help themselves.",
  "One odd answer proves nothing. Wait until two clues match the same tell.",
];

// things i can click in my room after putting the phone down
// x, y: where it sits on the room picture in % (0, 0 is top left)
// label: the name that shows on hover
// text: what my hunter thinks when i click it
const ROOM_SPOTS = [
  { x: 12, y: 44, label: "Computer", text: "This handler sucks. First day on the job and all they did was send me a guide and memes." },
  { x: 40, y: 20, label: "Detective board", text: "The rise of the supernatural lately has been worrying." },
  { x: 81, y: 65, label: "Bed", text: "I'd do anything to just stay home tonight, but the pay is a little too good. I mean, free dinner, hot people, and try not to die. What's the worst that can happen?" },
];

// the message in matches once every case is closed
const ENDING = "All 5 cases closed. 3 monsters down, 2 humans safe. You can delete the app now.";
