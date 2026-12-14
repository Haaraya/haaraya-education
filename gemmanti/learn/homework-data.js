/* Haaraya homework on screen: the Home Link Sheet for each demo book.
   Source: HAARAYA_BOOK_UNIT_BUILD_v1_4 (books/b*.py, the "hl" sheet and its hl_answers).
   Wording is the sheet's own; "tick", "circle" and "draw a line" become "tap" and "choose" on screen.
   Item types are the worksheet ones (see worksheets-a.js). Each activity carries its marks;
   a stretch never counts against the child and can only add marks. */
window.HL_HW = {
"HL-S-01-06": { book:"S-01-06", title:"Nana's Pan", level:1, acts:[
 {n:1, marks:4, q:"Say each picture to yourself. Can you hear n in the middle? Tap the pictures where you can.",
  items:[{t:"pick", q:"", pic:1, lines:[{o:["sandal","banana","window","socks"],a:[0,1,2]}], key:"Tap sandal, banana and window. Not socks."}]},
 {n:2, marks:2, q:"Read it. Draw it.",
  items:[{t:"draw", q:"a pin in a tin", labelPre:"Word (if you want)", key:"A drawing of a pin in a tin. Mark the meaning, not the drawing."},
         {t:"draw", q:"a nap in a pan", labelPre:"Word (if you want)", key:"A drawing of a nap in a pan. Mark the meaning, not the drawing."}]},
 {n:3, marks:3, q:"Read each word. Choose its picture.",
  items:[{t:"match", q:"", left:["snip","in","sit"], right:["sitting","scissors","cat in a box"], picR:1, a:[1,2,0], key:"snip to the scissors; in to the cat in a box; sit to the children sitting."}]},
 {n:4, marks:1, q:"Write n. Start at the top: down, back up, over and down. Write four n.",
  items:[{t:"draw", q:"", labelPre:"Type n four times", key:"Four n written: down, back up, over and down."}]},
 {n:5, marks:5, stretch:1, q:"Stretch! Use these letters to make real words: s n a p i t. How many can you make? Write them.",
  items:[{t:"write", q:"", rows:2, key:"Any real words, such as pan, pin, tin, nap, spin, sit, tap, pat, snap, spit."}]}
]},
"HL-H-02-02": { book:"H-02-02", title:"Pull, Gani, Pull!", level:2, acts:[
 {n:1, marks:2, q:"Read it. Draw it.",
  items:[{t:"draw", q:"Pull the cap off.", labelPre:"Word (if you want)", key:"A cap being pulled off. Mark the meaning, not the drawing."},
         {t:"draw", q:"Pull a log up a hill.", labelPre:"Word (if you want)", key:"A log pulled up a hill. Mark the meaning, not the drawing."}]},
 {n:2, marks:3, q:"Read each line. Put pull or put in the gap.",
  items:[{t:"fill", q:"", bank:["pull","put"], blanks:[{pre:"",post:"the pen in the cup.",a:["put"]},{pre:"",post:"the rug off the bed.",a:["pull"]},{pre:"",post:"the cap on.",a:["put"]}], key:"put, pull, put."}]},
 {n:3, marks:1, q:"Write pull twice. Start each l at the top.",
  items:[{t:"fields", q:"", row:1, fields:[{l:"1.",kw:["pull"],exact:1},{l:"2.",kw:["pull"],exact:1}], key:"pull, pull."}]},
 {n:4, marks:3, stretch:1, q:"Stretch! The letters are mixed up. Write each word the right way.",
  items:[{t:"fields", q:"", fields:[{l:"l u p l",kw:["pull"],exact:1},{l:"t u p",kw:["put"],exact:1},{l:"p u",kw:["up"],exact:1}], key:"pull, put, up."}]}
]},
"HL-TF-03-02": { book:"TF-03-02", title:"Chinasa at the Market", level:3, acts:[
 {n:1, marks:3, q:"Mama has a new list: tomato, melon, fish. Read it. Tap the things on the list.",
  items:[{t:"pick", q:"", pic:1, lines:[{o:["tomato","melon","fish","okra","lemons","pepper"],a:[0,1,2]}], key:"The tomato, the melon and the fish. Not the okra, lemons or pepper."}]},
 {n:2, marks:4, q:"Read it. Is it right?",
  items:[{t:"yesno", q:"", lines:["Chinasa got okra.","Mama got the melon.","Chinasa got pepper at the end.","Chinasa did not get lemons."], a:[true,false,true,false], key:"Right, not right, right, not right. (She got okra, page 8. Mama got nothing. She got pepper at the end, page 15. She did get lemons, page 7.)"}]},
 {n:3, marks:1, q:"Draw a bunch of something you can get at the market. Write its name.",
  items:[{t:"draw", q:"", labelPre:"Its name", key:"A drawing of a bunch of one thing (bananas, peppers, keys, flowers) with its name written. Judge the bunch, not the drawing."}]},
 {n:4, marks:2, stretch:1, q:"Stretch! Chinasa is off to the market. Write two fresh things she can get.",
  items:[{t:"fields", q:"", row:1, fields:[{l:"1."},{l:"2."}], key:"Any two fresh things from a market, such as fish, yam, eggs, okra."}]}
]},
"HL-TP-04-01": { book:"TP-04-01", title:"Sun, Then Rain", level:4, acts:[
 {n:1, marks:1, q:"Here is a new poem. Read it. Tap the line where the weather turns.",
  items:[{t:"choose", q:"", o:["The sun is up, the sand is hot.","We skip and hop, we run a lot.","Then the wind comes, and the drops fall.","We run inside, and that is all."], a:2, key:"Then the wind comes, and the drops fall."}]},
 {n:2, marks:2, q:"Read the lines. Fill each gap with a word from the box.",
  items:[{t:"fill", q:"", bank:["bright","wet"], blanks:[{pre:"The sun is up, it is",post:".",a:["bright"]},{pre:"The rain is down, the mud is",post:".",a:["wet"]}], key:"bright, then wet."}]},
 {n:3, marks:1, q:"Snug is warm and safe. Draw a snug place in your home. Write a word for it.",
  items:[{t:"draw", q:"", labelPre:"A word for it", key:"A drawing of a warm, safe place at home (a bed, a mat by the door, a lap) with a word for it."}]},
 {n:4, marks:2, stretch:1, q:"Stretch! Make a line about the wind.",
  items:[{t:"fill", q:"", blanks:[{pre:"The wind is",post:",",a:null},{pre:"the trees are",post:".",a:null}], key:"Two words that fit the wind and the trees, such as: The wind is strong, the trees are bent."}]}
]},
"HL-TFT-05-01": { book:"TFT-05-01", title:"Clever Tortoise", level:5, acts:[
 {n:1, marks:3, q:"Who said it? Choose Goat, Dog or Tortoise for each line.",
  items:[{t:"match", q:"", left:["“I will get it!”","“Let me!”","“A clever mind beats a big back.”"], right:["Tortoise","Goat","Dog"], picR:1, a:[1,2,0], key:"I will get it! Goat. Let me! Dog. A clever mind beats a big back. Tortoise."}]},
 {n:2, marks:3, q:"Tortoise has a new problem. His hat is stuck in a thorn bush. Put his plan in order.",
  items:[{t:"order", q:"", items:["He tugs the hat out.","He ties a hook to a long stick.","He pokes the stick into the bush."], a:[1,2,0], key:"He ties a hook to a long stick 1. He pokes the stick into the bush 2. He tugs the hat out 3."}]},
 {n:3, marks:2, q:"Feast means a big meal for a lot of people. Draw a feast. Write the names of two things to eat.",
  items:[{t:"draw", q:"", labelPre:"Two things to eat", key:"A feast with lots of food and two things to eat named, such as rice, yam, fish, suya."}]},
 {n:4, marks:2, stretch:1, q:"Stretch! Write the lesson of the tale in your own words.",
  items:[{t:"write", q:"", rows:2, key:"Any wording of the moral: thinking beats strength; being small does not mean being weak."}]}
]},
"HL-TD-06-01": { book:"TD-06-01", title:"Momotaro, the Peach Boy", level:6, acts:[
 {n:1, marks:3, q:"Brave, kind or clever? Read each one. Fill in the best word.",
  items:[{t:"fill", q:"", bank:["brave","kind","clever"], blanks:[{pre:"Titi gave her lunch to a girl who had no lunch.",post:"",a:["kind"]},{pre:"Emeka stood up to the big boys who took his ball.",post:"",a:["brave"]},{pre:"Nosa fixed the gate with a bit of string.",post:"",a:["clever"]}], key:"Titi: kind. Emeka: brave. Nosa: clever."}]},
 {n:2, marks:3, q:"Match each word to the word that means the same.",
  items:[{t:"match", q:"", left:["brave","sad","quick"], right:["speedy","not scared","unhappy"], a:[1,2,0], key:"brave to not scared; sad to unhappy; quick to speedy."}]},
 {n:3, marks:2, q:"Make a bargain like the one the animals made.",
  items:[{t:"fields", q:"", fields:[{l:"Give me"},{l:"and I will"}], key:"A bargain in the animals' pattern, such as: Give me a mango, and I will carry your bag."}]},
 {n:4, marks:2, stretch:1, q:"Extra! A gift, even a little one, can win you friends. Tell about a time a small gift helped someone.",
  items:[{t:"write", q:"", rows:3, key:"A short account of a small gift that helped someone. Judge the idea, not the spelling."}]}
]},
"HL-SN-07-01": { book:"SN-07-01", title:"Queen Amina of Zazzau", level:7, acts:[
 {n:1, marks:4, q:"Long ago or today? Read each line. Fill in long ago or today.",
  items:[{t:"fill", q:"", bank:["long ago","today"], blanks:[{pre:"Traders came with cloth and salt.",post:"",a:["long ago"]},{pre:"Schools bear her name.",post:"",a:["today"]},{pre:"Her army camped by a wall of earth.",post:"",a:["long ago"]},{pre:"People take photos of the walls.",post:"",a:["today"]}], key:"long ago, today, long ago, today."}]},
 {n:2, marks:3, q:"Fill each gap with a time word from the box.",
  items:[{t:"fill", q:"", bank:["Even as a child","When her time came","Today"], blanks:[{pre:"",post:", she loved to watch the warriors train.",a:["Even as a child"]},{pre:"",post:", Amina rose up to rule.",a:["When her time came"]},{pre:"",post:", her walls still stand.",a:["Today"]}], key:"Even as a child; When her time came; Today."}]},
 {n:3, marks:3, q:"Make a fact file about Queen Amina.",
  items:[{t:"fields", q:"", fields:[{l:"Name:",kw:["amina"]},{l:"Lived in:",kw:["zazzau","zaria"]},{l:"Famous for:"}], key:"Name: Queen Amina. Lived in: Zazzau (Zaria). Famous for: leading armies, or her walls."}]},
 {n:4, marks:3, stretch:1, q:"Stretch! You are going to see Amina's walls. Fill in three things you would like to see or ask.",
  items:[{t:"fields", q:"", fields:[{l:"1."},{l:"2."},{l:"3."}], key:"Three sensible things to see or ask about the walls."}]}
]},
"HL-SP-08-01": { book:"SP-08-01", title:"Feel My Heart", level:8, acts:[
 {n:1, marks:3, q:"Read it. Tap every heart and every eyes.",
  items:[{t:"pick", q:"", lines:[{o:"Kemi shut her eyes. Her heart went thump. She had run to the gate and back. Then she sat still, and her heart went slow.".split(" "), a:[3,5,22]}], key:"heart twice; eyes once."}]},
 {n:2, marks:3, q:"Fill each gap with heart or eyes.",
  items:[{t:"fill", q:"", bank:["heart","eyes"], blanks:[{pre:"Emeka had sand in his",post:".",a:["eyes"]},{pre:"A drum can sound like a",post:".",a:["heart"]},{pre:"Shut your",post:"and count to ten.",a:["eyes"]}], key:"eyes; heart; eyes."}]},
 {n:3, marks:2, q:"Write a note to Tari. Tell her how to feel her heart.",
  items:[{t:"write", q:"", rows:3, key:"A note that tells Tari to put a hand flat on her chest, run, then rest, and feel the thumps."}]},
 {n:4, marks:2, stretch:1, q:"Stretch! Heart breaks the rules. Write how the rules would make you say it.",
  items:[{t:"write", q:"", rows:2, key:"The rules would say heart like hurt or heat; it is learnt whole."}]}
]},
"HL-SF-09-01": { book:"SF-09-01", title:"Something That Keeps Growing", level:9, acts:[
 {n:1, marks:3, q:"Add able to each root. Write the new word and what it means.",
  items:[{t:"table", q:"", allRows:1, cols:["Root","New word","What it means"], rows:[["enjoy",{kw:["enjoyable"]},{}],["break",{kw:["breakable"]},{}],["wash",{kw:["washable"]},{}]], key:"enjoyable: you can enjoy it; breakable: it can break; washable: you can wash it."}]},
 {n:2, marks:2, q:"Write a clue that shows how someone feels, without naming the feeling.",
  items:[{t:"write", q:"", rows:2, key:"A clue that shows a feeling without naming it, such as her lip shook."}]},
 {n:3, marks:3, q:"Write a short message to someone who lives far away.",
  items:[{t:"write", q:"", rows:4, key:"A short message to someone far away, with a greeting and one piece of news."}]},
 {n:4, marks:2, stretch:1, q:"Stretch! What could Mayomi send Okon a year later? Explain why.",
  items:[{t:"write", q:"", rows:3, key:"Something Mayomi could send a year later, with a reason."}]}
]},
"HL-TN-10-02": { book:"TN-10-02", title:"The Falls That Roar", level:10, acts:[
 {n:1, marks:3, q:"Add inter or super to each word. Write what the new word means.",
  items:[{t:"table", q:"", allRows:1, cols:["Word","New word","What it means"], rows:[["national",{kw:["international"]},{}],["market",{kw:["supermarket"]},{}],["star",{kw:["superstar"]},{}]], key:"international: between nations; supermarket: a very big shop; superstar: a very famous star."}]},
 {n:2, marks:3, q:"Write three words for the sound of water.",
  items:[{t:"fields", q:"", row:1, fields:[{l:"1."},{l:"2."},{l:"3."}], key:"Three sound words for water, such as splash, drip, roar, gurgle."}]},
 {n:3, marks:2, q:"Write a short guide for visitors to Gurara Falls. Say when to come and what to bring.",
  items:[{t:"write", q:"", rows:4, key:"A short guide that says when to come and what to bring."}]},
 {n:4, marks:2, stretch:1, q:"Stretch! Compare Gurara Falls with a river or stream you know. How are they the same? How are they different?",
  items:[{t:"write", q:"", rows:3, key:"Same and different, with one point each."}]}
]},
"HL-TN-11-01": { book:"TN-11-01", title:"From Pod to Chocolate", level:11, acts:[
 {n:1, marks:3, q:"Add ation to each word. Write the new word.",
  items:[{t:"fields", q:"", fields:[{l:"inform + ation =",kw:["information"],exact:1},{l:"admire + ation =",kw:["admiration"],exact:1},{l:"prepare + ation =",kw:["preparation"],exact:1}], key:"information, admiration, preparation."}]},
 {n:2, marks:2, q:"What do anti and auto mean? Write each meaning.",
  items:[{t:"fields", q:"", fields:[{l:"anti means",kw:["against"]},{l:"auto means",kw:["self"]}], key:"anti: against; auto: self."}]},
 {n:3, marks:2, q:"Write two glossary entries for words from the book.",
  items:[{t:"fields", q:"", fields:[{l:"1.",rows:1},{l:"2.",rows:1}], key:"Two entries in glossary style: the word, then a short meaning."}]},
 {n:4, marks:2, stretch:1, q:"Stretch! Write a letter to a cocoa farmer. Ask two questions.",
  items:[{t:"write", q:"", rows:5, key:"A letter with a greeting, two real questions and a sign-off."}]}
]},
"HL-SN-12-01": { book:"SN-12-01", title:"The Springs of Ikogosi", level:12, acts:[
 {n:1, marks:3, q:"Use the word parts to work out each meaning: hydro means water, tele means far, photo means light.",
  items:[{t:"table", q:"", allRows:1, cols:["Word","What it means"], rows:[["hydrant",{}],["telephone",{}],["photograph",{}]], key:"hydro: water; tele: far; photo: light, each with an example word."}]},
 {n:2, marks:2, q:"Rewrite the line so the people doing the action come first.",
  items:[{t:"write", q:"", lead:"The springs are visited by many people.", kwAll:[["many people"],["visit"]], key:"Many people visit the springs."}]},
 {n:3, marks:2, q:"Write a guide for saying two long words from the book.",
  items:[{t:"fields", q:"", fields:[{l:"Word:"},{l:"Say:"},{l:"Word:"},{l:"Say:"}], key:"Two place names with say-it guides in beats."}]},
 {n:4, marks:2, stretch:1, q:"Stretch! Write a short leaflet for Ikogosi. Give three facts and one reason to visit.",
  items:[{t:"write", q:"", rows:5, key:"Three true facts and one reason to visit."}]}
]}
};
(function(){
 var HW=window.HL_HW, CHECK=window.HLWS && window.HLWS.check;
 var PICS={"sandal":"WS-S-01-01-03","banana":"WS-TF-03-02-03","window":"WS-S-02-07-02","socks":"WS-S-01-01-06","sitting":"WS-S-01-05-02","scissors":"WS-S-01-18-04","cat in a box":"WS-TP-04-01-04",
  "tomato":"WS-S-01-03-01","melon":"WS-TF-03-02-11","fish":"WS-S-01-05-06","okra":"WS-TF-03-02-10","lemons":"WS-TF-03-02-12","pepper":"WS-TF-03-02-02",
  "Tortoise":"WS-TFT-05-01-12","Goat":"WS-TFT-05-01-11","Dog":"WS-TFT-05-01-13"};
 Object.assign(HW, window.HL_HW_SPAG || {});
 Object.keys(HW).forEach(function(c){var h=HW[c];h.code=c;h.kind=h.kind||"Home Link";
  window.HLWS_PICS=window.HLWS_PICS||{};window.HLWS_PICS[c]=h.pics||PICS;
  h.acts.forEach(function(a){a.items.forEach(function(it,j){it.id="a"+a.n+"i"+j;});});});
 /* Marks for one activity: its marks times the share of its parts that are right.
    A written part counts once the teacher has marked it (Right 1, Partly 1/2, Not yet 0). */
 var WRITTEN={write:1,fields:1,table:1,draw:1,fill:1};
 function actScore(a,resp,marks){var got=0,n=0,toMark=0,any=false;
  a.items.forEach(function(it){var c=CHECK(it,(resp||{})[it.id]);if(c.answered)any=true;
   c.units.forEach(function(x,i){var m=marks&&marks[it.id+":"+i];
    if(x.blank){n++;return;}
    if(WRITTEN[it.t]&&m!=null){got+=m;n++;return;}
    if(x.ok===null){toMark++;return;}
    got+=x.ok?1:(x.got>0?.5:0);n++;});});
  return {any:any,toMark:toMark,pts:n?Math.round(a.marks*got/n*2)/2:0,n:n};}
 /* Whole sheet: only the activities the teacher set. A stretch only adds. */
 function score(h,set,resp,marks){var got=0,max=0,bonus=0,toMark=0;
  h.acts.forEach(function(a){if(set&&set.indexOf(a.n)<0)return;var s=actScore(a,resp,marks);toMark+=s.toMark;
   if(a.stretch){bonus+=s.pts;}else{got+=s.pts;max+=a.marks;}});
  return {got:got,max:max,bonus:bonus,toMark:toMark,pct:max?Math.round(got/max*100):null};}
 function missing(h,set,resp){var out=[];h.acts.forEach(function(a){if(a.stretch||(set&&set.indexOf(a.n)<0))return;
  a.items.forEach(function(it){if(CHECK(it,(resp||{})[it.id]).units.some(function(x){return x.blank;}))out.push(it.id);});});return out;}
 window.HLHW={get:function(c){return HW[c];},forBook:function(b){return HW["HL-"+b];},allFor:function(b){return ["HL-","SH-","GH-"].map(function(p){return HW[p+b];}).filter(Boolean);},list:function(){return Object.keys(HW).map(function(k){return HW[k];});},score:score,actScore:actScore,missing:missing};
})();
