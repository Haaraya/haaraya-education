/* Haaraya homework on screen: spelling homework (SH-) and grammar homework (GH-)
   for the 12 demo SPaG weeks, one week per demo book.
   Source: HAARAYA_BOOK_UNIT_BUILD_v1_4 (books/b*.py "splhw" and "gphw"), answers from
   spag-demo.js. Wording is the sheet's own; tick, circle and write-in-boxes become tap,
   choose and type on screen. Loaded before homework-data.js, which joins it in. */
window.HL_HW_SPAG = {
/* ---------- Level 1 · SPL-P1-W01 · S-01-06 ---------- */
"SH-S-01-06": { book:"S-01-06", kind:"Spelling homework", week:"SPL-P1-W01", title:"Spelling: pan, tin, tip, pin, sat", level:1,
 pics:{"pan":"WS-S-01-06-01","tin":"WS-S-01-06-03","safety pin":"WS-S-01-06-08"}, acts:[
 {n:1, marks:3, q:"Say each picture. Write its word, one sound at a time.",
  items:[{t:"fill", q:"", blanks:[{pic:"pan",a:["pan"]},{pic:"tin",a:["tin"]},{pic:"safety pin",a:["pin"]}], key:"pan, tin, pin."}]},
 {n:2, marks:5, q:"The spelling words are hiding in the word snake: tippansattinpin. Write each word you find.",
  items:[{t:"fields", q:"", row:1, fields:[0,1,2,3,4].map(function(){return {l:"",kw:["tip","pan","sat","tin","pin"],exact:1};}), key:"tip, pan, sat, tin, pin."}]},
 {n:3, marks:1, q:"Write a word that sounds like pin at the end.", items:[{t:"write", q:"", key:"Any real word ending like pin, spelt with taught letters: tin, spin, in."}]},
 {n:4, marks:1, stretch:1, q:"Stretch! Write a word that sounds like sat at the end.", items:[{t:"write", q:"", key:"Any real word ending like sat, spelt with taught letters: pat, at, spat."}]}
]},
"GH-S-01-06": { book:"S-01-06", kind:"Grammar homework", week:"SPL-P1-W01", title:"Grammar: doing words", level:1,
 pics:{"sitting":"WS-S-01-05-02","pan":"WS-S-01-06-01","child napping":"WS-S-01-06-07","tin":"WS-S-01-06-03"}, acts:[
 {n:1, marks:2, q:"Tap the pictures that show someone doing something.",
  items:[{t:"pick", q:"", pic:1, lines:[{o:["sitting","pan","child napping","tin"],a:[0,2]}], key:"The children sitting and the child napping. Not the pan or the tin."}]},
 {n:2, marks:1, q:"Tap the doing word.", items:[{t:"choose", q:"", o:["Sit.","a pan"], a:0, key:"Sit."}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Draw yourself doing something. Copy the doing word: sit, nap or spin.",
  items:[{t:"draw", q:"", labelPre:"The doing word", key:"Any drawing that matches the doing word copied: sit, nap or spin."}]}
]},
/* ---------- Level 2 · SPL-P1-W13 · H-02-02 ---------- */
"SH-H-02-02": { book:"H-02-02", kind:"Spelling homework", week:"SPL-P1-W13", title:"Spelling: puff, bell, mess, buzz, pull", level:2,
 pics:{"bell":"WS-S-02-02-02","cuff":"WS-S-02-01-02","doll":"WS-S-02-02-01"}, acts:[
 {n:1, marks:3, q:"Say each picture. Write its word. Two ls make one sound.",
  items:[{t:"fill", q:"", blanks:[{pic:"bell",a:["bell"]},{pic:"cuff",a:["cuff"]},{pic:"doll",a:["doll"]}], key:"bell, cuff, doll."}]},
 {n:2, marks:5, q:"The spelling words are hiding in the word snake: pullbellmessbuzzpuff. Write each word you find.",
  items:[{t:"fields", q:"", row:1, fields:[0,1,2,3,4].map(function(){return {l:"",kw:["pull","bell","mess","buzz","puff"],exact:1};}), key:"pull, bell, mess, buzz, puff."}]},
 {n:3, marks:1, q:"Write a word that sounds like bell at the end.", items:[{t:"write", q:"", key:"Any real word ending like bell: tell, well, sell, fell."}]},
 {n:4, marks:1, stretch:1, q:"Stretch! Write a word that sounds like puff at the end.", items:[{t:"write", q:"", key:"Any real word ending like puff: huff, cuff."}]}
]},
"GH-H-02-02": { book:"H-02-02", kind:"Grammar homework", week:"SPL-P1-W13", title:"Grammar: asking questions", level:2, acts:[
 {n:1, marks:2, q:"Tap the lines that ask.",
  items:[{t:"pick", q:"", lines:[{o:["Is it a big sack?","It is a big sack.","Can Isa pull it?"],a:[0,2]}], key:"Is it a big sack? and Can Isa pull it?"}]},
 {n:2, marks:2, q:"Put a full stop or a question mark at the end.",
  items:[{t:"fill", q:"", bank:[".","?"], blanks:[{pre:"Can Gani help",post:"",a:["?"]},{pre:"Isa can pull it",post:"",a:["."]}], key:"Can Gani help? Isa can pull it."}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Draw Gani with his sack. Copy a question you could ask him: Can Isa pull it? or Is it a big sack?",
  items:[{t:"draw", q:"", labelPre:"Your question", key:"A drawing of Gani with his sack, and one of the two questions copied with its question mark."}]}
]},
/* ---------- Level 3 · SPL-P1-W25 · TF-03-02 ---------- */
"SH-TF-03-02": { book:"TF-03-02", kind:"Spelling homework", week:"SPL-P1-W25", title:"Spelling: stop, jump, frog, nest, rain, tree, night, goat", level:3,
 pics:{"rain":"WS-S-01-04-07","tree":"WS-S-01-03-04","night":"WS-S-01-07-04"}, acts:[
 {n:1, marks:3, q:"Say each picture. Write its word, one sound at a time.",
  items:[{t:"fill", q:"", blanks:[{pic:"rain",a:["rain"]},{pic:"tree",a:["tree"]},{pic:"night",a:["night"]}], key:"rain, tree, night."}]},
 {n:2, marks:5, q:"The spelling words are hiding in the word snake: stopjumpfrognestgoat. Write each word you find.",
  items:[{t:"fields", q:"", row:1, fields:[0,1,2,3,4].map(function(){return {l:"",kw:["stop","jump","frog","nest","goat"],exact:1};}), key:"stop, jump, frog, nest, goat."}]},
 {n:3, marks:1, q:"Write a word that sounds like goat at the end.", items:[{t:"write", q:"", key:"Any real word ending like goat: boat, coat, float."}]},
 {n:4, marks:1, stretch:1, q:"Stretch! Write a word that sounds like night at the end.", items:[{t:"write", q:"", key:"Any real word ending like night: light, right, fight, might."}]}
]},
"GH-TF-03-02": { book:"TF-03-02", kind:"Grammar homework", week:"SPL-P1-W25", title:"Grammar: telling, asking and shouting", level:3, acts:[
 {n:1, marks:2, q:"Tap the lines that ask.",
  items:[{t:"pick", q:"", lines:[{o:["Can Chinasa get the pepper?","It is a fresh melon.","Is it a big bunch?"],a:[0,2]}], key:"Can Chinasa get the pepper? and Is it a big bunch?"}]},
 {n:2, marks:2, q:"Put a full stop, a question mark or an exclamation mark at the end.",
  items:[{t:"fill", q:"", bank:[".","?","!"], blanks:[{pre:"Can Mama spot it",post:"",a:["?"]},{pre:"Stop",post:"",a:["!","."]}], key:"Can Mama spot it? Stop! (accept Stop. too)."}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Write a line Mama can ask Chinasa.", items:[{t:"write", q:"", key:"Any question Mama could ask, with a capital letter and a question mark."}]}
]},
/* ---------- Level 4 · SPL-P2-W07 · TP-04-01 ---------- */
"SH-TP-04-01": { book:"TP-04-01", kind:"Spelling homework", week:"SPL-P2-W07", title:"Spelling: magic e, and y at the end", level:4, acts:[
 {n:1, marks:3, q:"Add an e to the end. Read the new word. Write it.",
  items:[{t:"fields", q:"", fields:[{l:"kit",kw:["kite"],exact:1},{l:"hop",kw:["hope"],exact:1},{l:"tub",kw:["tube"],exact:1}], key:"kite, hope, tube."}]},
 {n:2, marks:5, q:"The spelling words are hiding in the word snake: caketimeropehomehappy. Write each word you find.",
  items:[{t:"fields", q:"", row:1, fields:[0,1,2,3,4].map(function(){return {l:"",kw:["cake","time","rope","home","happy"],exact:1};}), key:"cake, time, rope, home, happy."}]},
 {n:3, marks:1, q:"Write a word that sounds like cake at the end.", items:[{t:"write", q:"", key:"Any real word ending like cake: make, bake, lake, take."}]},
 {n:4, marks:1, stretch:1, q:"Stretch! Write a word that sounds like home at the end.", items:[{t:"write", q:"", key:"Any real word ending like home: dome."}]}
]},
"GH-TP-04-01": { book:"TP-04-01", kind:"Grammar homework", week:"SPL-P2-W07", title:"Grammar: describing words; and or but", level:4, acts:[
 {n:1, marks:2, q:"Add a describing word.",
  items:[{t:"fill", q:"", blanks:[{pre:"the",post:"kite",a:null},{pre:"the",post:"dog",a:null}], key:"Any describing word that fits: the big kite, the wet dog."}]},
 {n:2, marks:2, q:"Put and or but in the gap.",
  items:[{t:"fill", q:"", bank:["and","but"], blanks:[{pre:"It is wet,",post:"we are snug.",a:["but"]},{pre:"The kite is big",post:"it is red.",a:["and"]}], key:"It is wet, but we are snug. The kite is big and it is red."}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Make the line bigger. Use two describing words.", items:[{t:"write", q:"", lead:"the cat", key:"Two describing words before cat, for example the big, black cat."}]}
]},
/* ---------- Level 5 · SPL-P2-W16 · TFT-05-01 ---------- */
"SH-TFT-05-01": { book:"TFT-05-01", kind:"Spelling homework", week:"SPL-P2-W16", title:"Spelling: a vowel at the end of a beat says its name", level:5, acts:[
 {n:1, marks:3, q:"Split each word into its two beats. Write the two parts.",
  items:[{t:"table", q:"", allRows:1, cols:["Word","First beat","Second beat"], rows:[["paper",{kw:["pa"]},{kw:["per"]}],["robot",{kw:["ro"]},{kw:["bot"]}],["spider",{kw:["spi"]},{kw:["der"]}]], key:"pa | per, ro | bot, spi | der."}]},
 {n:2, marks:5, q:"The spelling words are hiding in the word snake: openhotelpaperrobotbaby. Write each word you find.",
  items:[{t:"fields", q:"", row:1, fields:[0,1,2,3,4].map(function(){return {l:"",kw:["open","hotel","paper","robot","baby"],exact:1};}), key:"open, hotel, paper, robot, baby."}]},
 {n:3, marks:1, q:"Write another word where o says its name, like open.", items:[{t:"write", q:"", key:"Any word where o says its name: go, no, so, hotel, robot."}]},
 {n:4, marks:1, stretch:1, q:"Stretch! Write a line with two of your spelling words.", items:[{t:"write", q:"", key:"Any line using two spelling words correctly."}]}
]},
"GH-TFT-05-01": { book:"TFT-05-01", kind:"Grammar homework", week:"SPL-P2-W16", title:"Grammar: was and were", level:5, acts:[
 {n:1, marks:2, q:"Put was or were in the gap.",
  items:[{t:"fill", q:"", bank:["was","were"], blanks:[{pre:"The animals",post:"eating.",a:["were"]},{pre:"Dog",post:"sitting by the tree.",a:["was"]}], key:"The animals were eating. Dog was sitting by the tree."}]},
 {n:2, marks:1, q:"Write the line again to show what Dog was doing.",
  items:[{t:"write", q:"", lead:"Dog jumped.", kwAll:[["was jumping"]], key:"Dog was jumping."}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Write a line to show what Tortoise was doing.", items:[{t:"write", q:"", key:"Any line with was and an -ing word about Tortoise."}]}
]},
/* ---------- Level 6 · SPL-P2-W35 · TD-06-01 ---------- */
"SH-TD-06-01": { book:"TD-06-01", kind:"Spelling homework", week:"SPL-P2-W35", title:"Spelling: looking back over Level 6", level:6, acts:[
 {n:1, marks:4, q:"Some words have mistakes. Write each line again with the right spellings.",
  items:[{t:"write", q:"", lead:"The munkey ate my bred.", kwAll:[["monkey"],["bread"]], key:"The monkey ate my bread."},
         {t:"write", q:"", lead:"My frend had a fone.", kwAll:[["friend"],["phone"]], key:"My friend had a phone."}]},
 {n:2, marks:4, q:"Write the tricky part of each word.",
  items:[{t:"fields", q:"", fields:[{l:"wheel"},{l:"giant"},{l:"city"},{l:"metal"}], key:"wh (wheel), g (giant), c (city), al (metal); accept other sensible parts."}]},
 {n:3, marks:2, stretch:1, q:"Extra! Make two lines with three spelling words.", items:[{t:"write", q:"", rows:2, key:"Two lines using three spelling words correctly."}]}
]},
"GH-TD-06-01": { book:"TD-06-01", kind:"Grammar homework", week:"SPL-P2-W35", title:"Grammar: full sentences", level:6, acts:[
 {n:1, marks:2, q:"Tap the full sentences.",
  items:[{t:"pick", q:"", lines:[{o:["Momotaro gave the bird a dumpling.","the big gate","They went home."],a:[0,2]}], key:"Momotaro gave the bird a dumpling. and They went home."}]},
 {n:2, marks:2, q:"Make each part into a full sentence.",
  items:[{t:"write", q:"", lead:"the big gate", key:"Any full sentence, for example The big gate was shut."},
         {t:"write", q:"", lead:"a bag of dumplings", key:"Any full sentence, for example He had a bag of dumplings."}]},
 {n:3, marks:1, stretch:1, q:"Extra! Make a sentence and a part of a sentence. Say which is which.", items:[{t:"write", q:"", rows:2, key:"One sentence and one part, each labelled correctly."}]}
]},
/* ---------- Level 7 · SPL-P3-W10 · SN-07-01 ---------- */
"SH-SN-07-01": { book:"SN-07-01", kind:"Spelling homework", week:"SPL-P3-W10", title:"Spelling: ch says k or sh; the prefix un-", level:7, acts:[
 {n:1, marks:6, q:"Sort the words. Put each one in the right box.",
  items:[{t:"sort", q:"", words:["chorus","chef","echo","machine","chemist","brochure"], bins:["ch says k","ch says sh"], a:[0,1,0,1,0,1], key:"ch says k: chorus, echo, chemist. ch says sh: chef, machine, brochure."}]},
 {n:2, marks:3, q:"Add un. Write what the new word means.",
  items:[{t:"fields", q:"", fields:[{l:"un + kind ="},{l:"un + lock ="},{l:"un + tie ="}], key:"unkind: not kind. unlock: open the lock. untie: undo the knot."}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Write a line with two un words.", items:[{t:"write", q:"", key:"A line using two un words correctly."}]}
]},
"GH-SN-07-01": { book:"SN-07-01", kind:"Grammar homework", week:"SPL-P3-W10", title:"Grammar: group words; keeping to the past", level:7, acts:[
 {n:1, marks:3, q:"Fill each gap with a group word: army, herd or flock.",
  items:[{t:"fill", q:"", bank:["army","herd","flock"], blanks:[{pre:"a",post:"of birds",a:["flock"]},{pre:"an",post:"of warriors",a:["army"]},{pre:"a",post:"of goats",a:["herd"]}], key:"a flock of birds, an army of warriors, a herd of goats."}]},
 {n:2, marks:2, q:"Write the line again so it stays in the past.",
  items:[{t:"write", q:"", lead:"Amina leads her army and she raised a wall.", kwAll:[["led"],["raised"]], key:"Amina led her army and she raised a wall."}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Write two lines that use train in two ways.", items:[{t:"write", q:"", rows:2, key:"Two lines, one with each meaning of train."}]}
]},
/* ---------- Level 8 · SPL-P3-W15 · SP-08-01 ---------- */
"SH-SP-08-01": { book:"SP-08-01", kind:"Spelling homework", week:"SPL-P3-W15", title:"Spelling: ere and eer; o-e that says oo", level:8, acts:[
 {n:1, marks:6, q:"Sort the words. Put each one in the right box.",
  items:[{t:"sort", q:"", words:["deer","here","move","cheer","lose","sphere"], bins:["ere","eer","o-e says oo"], a:[1,0,2,1,2,0], key:"ere: here, sphere. eer: deer, cheer. o-e says oo: move, lose."}]},
 {n:2, marks:2, q:"Some words are spelt wrong. Write each line again the right way.",
  items:[{t:"write", q:"", lead:"The deer is buzy.", kwAll:[["busy"]], key:"The deer is busy."},
         {t:"write", q:"", lead:"Whoze hat is that?", kwAll:[["whose"]], key:"Whose hat is that?"}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Write a line with three spelling words.", items:[{t:"write", q:"", key:"A line using three spelling words correctly."}]}
]},
"GH-SP-08-01": { book:"SP-08-01", kind:"Grammar homework", week:"SPL-P3-W15", title:"Grammar: has and have", level:8, acts:[
 {n:1, marks:2, q:"Fill each gap with has or have.",
  items:[{t:"fill", q:"", bank:["has","have"], blanks:[{pre:"I",post:"seen a deer.",a:["have"]},{pre:"Kemi",post:"run to the gate.",a:["has"]}], key:"I have seen a deer. Kemi has run to the gate."}]},
 {n:2, marks:2, q:"Fill in the missing word.",
  items:[{t:"table", q:"", allRows:1, cols:["Today I","Yesterday I","I have"], rows:[["jump",{kw:["jumped"]},"jumped"],["sit","sat",{kw:["sat"]}]], key:"jump, jumped, jumped. sit, sat, sat."}]},
 {n:3, marks:1, stretch:1, q:"Stretch! Write two lines. Use has seen and have run.", items:[{t:"write", q:"", rows:2, key:"Two lines, one with has seen and one with have run."}]}
]},
/* ---------- Level 9 · SPL-P3-W35 · SF-09-01 ---------- */
"SH-SF-09-01": { book:"SF-09-01", kind:"Spelling homework", week:"SPL-P3-W35", title:"Spelling: words from Level 9", level:9, acts:[
 {n:1, marks:6, q:"Sort the words. Put each one in the right box.",
  items:[{t:"sort", q:"", words:["camel","young","pour","pencil","touch","board"], bins:["el or il","ou, as in young","our or oar"], a:[0,1,2,0,1,2], key:"el or il: camel, pencil. ou: young, touch. our or oar: pour, board."}]},
 {n:2, marks:3, q:"Add the ending. Write the new word.",
  items:[{t:"fields", q:"", fields:[{l:"enjoy + able =",kw:["enjoyable"],exact:1},{l:"paint + er =",kw:["painter"],exact:1},{l:"pay + ment =",kw:["payment"],exact:1}], key:"enjoyable, painter, payment."}]},
 {n:3, marks:2, stretch:1, q:"Stretch! Write a short paragraph with four spelling words.", items:[{t:"write", q:"", rows:2, key:"A short paragraph using four spelling words correctly."}]}
]},
"GH-SF-09-01": { book:"SF-09-01", kind:"Grammar homework", week:"SPL-P3-W35", title:"Grammar: joining lines; whole sentences", level:9, acts:[
 {n:1, marks:2, q:"Join the lines with because, so or but.",
  items:[{t:"write", q:"", lead:"Mayomi kept the tin by the window. It got the morning sun.", key:"Mayomi kept the tin by the window because it got the morning sun (or ..., so it got ...)."}]},
 {n:2, marks:4, q:"Find the mistakes. Write the note again the right way.",
  items:[{t:"write", q:"", rows:2, lead:"okon called me last night he can see the leaf", key:"Okon called me last night. He can see the leaf. (Okon, full stop, He, full stop.)"}]},
 {n:3, marks:2, stretch:1, q:"Stretch! Write a short diary for Mayomi on the day the new leaf came.", items:[{t:"write", q:"", rows:3, key:"A short diary entry in the past tense."}]}
]},
/* ---------- Level 10 · SPL-P4-W15 · TN-10-02 ---------- */
"SH-TN-10-02": { book:"TN-10-02", kind:"Spelling homework", week:"SPL-P4-W15", title:"Spelling: silent letters; inter and super", level:10, acts:[
 {n:1, marks:4, q:"Write the silent letter in each word.",
  items:[{t:"table", q:"", allRows:1, cols:["Word","Silent letter"], rows:[["thumb",{kw:["b"]}],["lamb",{kw:["b"]}],["island",{kw:["s"]}],["thistle",{kw:["t"]}]], key:"thumb (b), lamb (b), island (s), thistle (t)."}]},
 {n:2, marks:3, q:"Add inter or super to the front. Write the new word.",
  items:[{t:"fields", q:"", fields:[{l:"star",kw:["superstar"],exact:1},{l:"national",kw:["international"],exact:1},{l:"hero",kw:["superhero"],exact:1}], key:"superstar, international, superhero."}]},
 {n:3, marks:2, stretch:1, q:"Stretch! Write a short news report. Use four spelling words.", items:[{t:"write", q:"", rows:2, key:"A short news report using four spelling words correctly."}]}
]},
"GH-TN-10-02": { book:"TN-10-02", kind:"Grammar homework", week:"SPL-P4-W15", title:"Grammar: verbs that agree; formal and chatty", level:10, acts:[
 {n:1, marks:2, q:"Fill each gap with the right verb.",
  items:[{t:"fill", q:"", blanks:[{pre:"The rocks",post:"smooth. (is, are)",a:["are"]},{pre:"A rainbow",post:"in the spray. (shine, shines)",a:["shines"]}], key:"The rocks are smooth. A rainbow shines in the spray."}]},
 {n:2, marks:2, q:"Write this chatty line again in a formal style.",
  items:[{t:"write", q:"", lead:"You have to see the falls, they are so cool!", key:"Any formal version, for example The falls are well worth a visit."}]},
 {n:3, marks:2, stretch:1, q:"Stretch! Write one formal line and one chatty line about the falls.", items:[{t:"write", q:"", rows:2, key:"One formal and one chatty line about the falls."}]}
]},
/* ---------- Level 11 · SPL-P4-W19 · TN-11-01 ---------- */
"SH-TN-11-01": { book:"TN-11-01", kind:"Spelling homework", week:"SPL-P4-W19", title:"Spelling: -ation; anti and auto", level:11, acts:[
 {n:1, marks:3, q:"Add ation. Write the new word.",
  items:[{t:"fields", q:"", fields:[{l:"sense + ation =",kw:["sensation"],exact:1},{l:"inform + ation =",kw:["information"],exact:1},{l:"create + ation =",kw:["creation"],exact:1}], key:"sensation, information, creation."}]},
 {n:2, marks:2, q:"Write anti or auto to finish each word.",
  items:[{t:"fields", q:"", fields:[{l:"… graph",kw:["autograph","auto"],exact:1},{l:"… septic",kw:["antiseptic","anti"],exact:1}], key:"autograph, antiseptic."}]},
 {n:3, marks:2, stretch:1, q:"Stretch! Write the steps of a process. Use three spelling words.", items:[{t:"write", q:"", rows:2, key:"The steps of a process using three spelling words correctly."}]}
]},
"GH-TN-11-01": { book:"TN-11-01", kind:"Grammar homework", week:"SPL-P4-W19", title:"Grammar: question tags; must, should, might", level:11, acts:[
 {n:1, marks:2, q:"Add a question tag.",
  items:[{t:"fill", q:"", blanks:[{pre:"Chocolate is sweet,",post:"?",a:["isn't it","isn’t it"]},{pre:"The farmers work hard,",post:"?",a:["don't they","don’t they"]}], key:"Chocolate is sweet, isn't it? The farmers work hard, don't they?"}]},
 {n:2, marks:2, q:"Fill each gap with must, should or might.",
  items:[{t:"fill", q:"", bank:["must","should","might"], blanks:[{pre:"It",post:"rain today.",a:["might"]},{pre:"You",post:"wash your hands first.",a:["must","should"]}], key:"It might rain today. You must (or should) wash your hands first."}]},
 {n:3, marks:2, stretch:1, q:"Stretch! Write the steps for making a drink at home. Use first, then and at last.", items:[{t:"write", q:"", rows:2, key:"Steps for making a drink that use first, then and at last."}]}
]},
/* ---------- Level 12 · SPL-P5-W31 · SN-12-01 ---------- */
"SH-SN-12-01": { book:"SN-12-01", kind:"Spelling homework", week:"SPL-P5-W31", title:"Spelling: geo, therm, tele, photo; -ous and -ible", level:12, acts:[
 {n:1, marks:4, q:"Finish each word with geo, therm, tele or photo.",
  items:[{t:"fields", q:"", fields:[{l:"… graph",kw:["photograph","telegraph","photo","tele"],exact:1},{l:"… ometer",kw:["thermometer","therm"],exact:1},{l:"… phone",kw:["telephone","tele"],exact:1},{l:"… logy",kw:["geology","geo"],exact:1}], key:"photograph (or telegraph), thermometer, telephone, geology."}]},
 {n:2, marks:2, q:"Add the suffix. Write the new word.",
  items:[{t:"fields", q:"", fields:[{l:"enorm + ous =",kw:["enormous"],exact:1},{l:"vis + ible =",kw:["visible"],exact:1}], key:"enormous, visible."}]},
 {n:3, marks:3, stretch:1, q:"Stretch! Write a paragraph that explains something. Use five spelling words.", items:[{t:"write", q:"", rows:3, key:"A paragraph that explains something, using five spelling words correctly."}]}
]},
"GH-SN-12-01": { book:"SN-12-01", kind:"Grammar homework", week:"SPL-P5-W31", title:"Grammar: the passive; although", level:12, acts:[
 {n:1, marks:2, q:"Write this line again in the passive.",
  items:[{t:"write", q:"", lead:"Hot rock heats the water.", kwAll:[["is heated"],["by hot rock"]], key:"The water is heated by hot rock."}]},
 {n:2, marks:2, q:"Join with although.",
  items:[{t:"write", q:"", lead:"The springs meet. The water does not mix.", kwAll:[["although"]], key:"Although the springs meet, the water does not mix."}]},
 {n:3, marks:3, stretch:1, q:"Stretch! Write a short paragraph that explains why the springs do not mix.", items:[{t:"write", q:"", rows:3, key:"A short paragraph explaining why the springs do not mix."}]}
]}
};
