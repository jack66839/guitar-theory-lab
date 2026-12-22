const NOTES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const TUNING=[40,45,50,55,59,64], STRINGS=['E','A','D','G','B','E'];
const mod=x=>((x%12)+12)%12;
const SCALE_GROUPS=[
 ['メジャー系（チャーチモード）',{major:['Major / Ionian',[0,2,4,5,7,9,11]],dorian:['Dorian',[0,2,3,5,7,9,10]],phrygian:['Phrygian',[0,1,3,5,7,8,10]],lydian:['Lydian',[0,2,4,6,7,9,11]],mix:['Mixolydian',[0,2,4,5,7,9,10]],aeolian:['Aeolian / Natural Minor',[0,2,3,5,7,8,10]],locrian:['Locrian',[0,1,3,5,6,8,10]]}],
 ['ハーモニックマイナーのモード',{harmonicMinor:['Harmonic Minor',[0,2,3,5,7,8,11]],locrian6:['Locrian ♮6',[0,1,3,5,6,9,10]],ionian5:['Ionian ♯5',[0,2,4,5,8,9,11]],dorian4:['Dorian ♯4',[0,2,3,6,7,9,10]],phrygianDom:['Phrygian Dominant',[0,1,4,5,7,8,10]],lydian2:['Lydian ♯2',[0,3,4,6,7,9,11]],altDim:['Altered ♭♭7',[0,1,3,4,6,8,9]]}],
 ['メロディックマイナーのモード',{melodicMinor:['Melodic Minor',[0,2,3,5,7,9,11]],dorianb2:['Dorian ♭2',[0,1,3,5,7,9,10]],lydianAug:['Lydian Augmented',[0,2,4,6,8,9,11]],lydianDom:['Lydian Dominant',[0,2,4,6,7,9,10]],mixb6:['Mixolydian ♭6',[0,2,4,5,7,8,10]],locrian2:['Locrian ♮2',[0,2,3,5,6,8,10]],altered:['Altered',[0,1,3,4,6,8,10]]}],
 ['その他',{pent:['Minor Pentatonic',[0,3,5,7,10]],majorpent:['Major Pentatonic',[0,2,4,7,9]],blues:['Minor Blues',[0,3,5,6,7,10]],wholeTone:['Whole Tone',[0,2,4,6,8,10]],halfWhole:['Half-Whole Diminished',[0,1,3,4,6,7,9,10]],wholeHalf:['Whole-Half Diminished',[0,2,3,5,6,8,9,11]]}]];
const SCALES=Object.assign({},...SCALE_GROUPS.map(g=>g[1]));
const CHORDS={
 maj:{name:'Major',iv:[0,4,7],deg:['1','3','5'],scales:'Ionian / Lydian / Mixolydian'},
 m:{name:'Minor',iv:[0,3,7],deg:['1','♭3','5'],scales:'Dorian / Aeolian / Phrygian'},
 aug:{name:'aug',iv:[0,4,8],deg:['1','3','♯5'],scales:'Whole Tone / Lydian Augmented'},
 dim:{name:'dim',iv:[0,3,6],deg:['1','♭3','♭5'],scales:'Locrian / Whole-Half Diminished'},
 '6':{name:'6',iv:[0,4,7,9],deg:['1','3','5','6'],scales:'Ionian / Lydian'},
 m6:{name:'m6',iv:[0,3,7,9],deg:['1','♭3','5','6'],scales:'Dorian / Melodic Minor'},
 maj7:{name:'Maj7',iv:[0,4,7,11],deg:['1','3','5','7'],scales:'Ionian / Lydian'},
 '7':{name:'7',iv:[0,4,7,10],deg:['1','3','5','♭7'],scales:'Mixolydian / Lydian Dominant / Altered'},
 m7:{name:'m7',iv:[0,3,7,10],deg:['1','♭3','5','♭7'],scales:'Dorian / Aeolian / Phrygian'},
 mM7:{name:'mMaj7（マイナーメジャー7th）',iv:[0,3,7,11],deg:['1','♭3','5','7'],scales:'Melodic Minor / Harmonic Minor'},
 m7b5:{name:'m7♭5（m7-5）',iv:[0,3,6,10],deg:['1','♭3','♭5','♭7'],scales:'Locrian / Locrian ♮2'},
 dim7:{name:'dim7',iv:[0,3,6,9],deg:['1','♭3','♭5','♭♭7'],scales:'Whole-Half Diminished'},
 aug7:{name:'aug7（7♯5）',iv:[0,4,8,10],deg:['1','3','♯5','♭7'],scales:'Whole Tone / Altered'},
 augM7:{name:'augMaj7',iv:[0,4,8,11],deg:['1','3','♯5','7'],scales:'Lydian Augmented / Ionian ♯5'}};
const TRIADS={
 major:{name:'Major',iv:[0,4,7],deg:['1','3','5']},minor:{name:'Minor',iv:[0,3,7],deg:['1','♭3','5']},
 dim:{name:'Diminished',iv:[0,3,6],deg:['1','♭3','♭5']},aug:{name:'Augmented',iv:[0,4,8],deg:['1','3','♯5']}};
const INTERVALS=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
const LETTERS=['C','D','E','F','G','A','B'], NATURAL_PC=[0,2,4,5,7,9,11];
const normDiff=x=>{while(x>6)x-=12;while(x<-6)x+=12;return x;};
const acc=x=>({'-2':'bb','-1':'b','0':'','1':'#','2':'##'})[String(x)]??'';
const FLATS=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
/* Picks C# or Db (etc.) for whichever needs fewer accidentals. Double sharps/flats are never shown. */
function spellScale(root,steps){
 const names=[...new Set([NOTES[root],FLATS[root]])];
 const spellings=names.map(name=>{
  const flat=name.includes('b'),li0=LETTERS.indexOf(name[0]);
  if(steps.length!==7)return steps.map(s=>({note:(flat?FLATS:NOTES)[mod(root+s)],degree:INTERVALS[s]}));
  return steps.map((s,i)=>{const li=(li0+i)%7;return{note:LETTERS[li]+acc(normDiff(root+s-NATURAL_PC[li])),degree:acc(normDiff(s-NATURAL_PC[i]))+(i+1),pc:mod(root+s)};});
 });
 const cost=sp=>sp.reduce((n,x)=>n+(x.note.length>2?10:x.note.length-1),0);
 const best=spellings.reduce((p,q)=>cost(q)<cost(p)?q:p);
 return best.map(x=>x.note.length>2?{...x,note:(x.note.includes('b')?FLATS:NOTES)[x.pc]}:x);
}
const DEGREE={0:'1',2:'2',3:'♭3',4:'3',5:'4',6:'♭5',7:'5',8:'♯5',9:'6',10:'♭7',11:'7',13:'♭9',14:'9',15:'♯9',17:'11',18:'♯11',20:'♭13',21:'13'};
const addChord=(key,name,iv,scales,deg)=>{CHORDS[key]={name,iv,deg:deg||iv.map(x=>DEGREE[x]),scales};};
addChord('sus4','sus4',[0,5,7],'Mixolydian / Dorian');
addChord('sus2','sus2',[0,2,7],'Mixolydian / Ionian');
addChord('7sus4','7sus4',[0,5,7,10],'Mixolydian');
addChord('add9','add9',[0,4,7,14],'Ionian / Lydian');
addChord('madd9','m(add9)',[0,3,7,14],'Aeolian / Dorian');
addChord('69','6/9',[0,4,7,9,14],'Ionian / Lydian');
addChord('maj9','Maj9（Maj7(9)）',[0,4,7,11,14],'Ionian / Lydian');
addChord('9','9',[0,4,7,10,14],'Mixolydian / Lydian Dominant');
addChord('m9','m9',[0,3,7,10,14],'Dorian / Aeolian');
addChord('7b9','7(♭9)',[0,4,7,10,13],'Phrygian Dominant / Half-Whole');
addChord('7#9','7(♯9)',[0,4,7,10,15],'Altered / Half-Whole');
addChord('maj7#11','Maj7(♯11)',[0,4,7,11,18],'Lydian');
addChord('7#11','7(♯11)',[0,4,7,10,18],'Lydian Dominant');
addChord('7b13','7(♭13)',[0,4,7,10,20],'Mixolydian ♭6 / Altered');
addChord('11','11',[0,4,7,10,14,17],'Mixolydian');
addChord('m11','m11',[0,3,7,10,14,17],'Dorian / Aeolian');
addChord('13','13',[0,4,7,10,14,21],'Mixolydian / Lydian Dominant');
addChord('maj13','Maj13',[0,4,7,11,14,21],'Ionian / Lydian');
addChord('m13','m13',[0,3,7,10,14,21],'Dorian');
const notePc=t=>mod(NATURAL_PC[LETTERS.indexOf(t[0].toUpperCase())]+(t[1]==='#'?1:t[1]?-1:0));
/* Chord tone names follow the degree letter (C7 → B♭), never double accidentals. */
function spellChord(root,c,rootName){
 const names=rootName?[rootName]:[...new Set([NOTES[root],FLATS[root]])];
 const all=names.map(n=>{const li0=LETTERS.indexOf(n[0]);return c.iv.map((x,i)=>{const num=+c.deg[i].replace(/\D/g,''),li=(li0+num-1)%7,alt=normDiff(mod(root+x)-NATURAL_PC[li]);
  return Math.abs(alt)>1?(n.includes('b')?FLATS:NOTES)[mod(root+x)]:LETTERS[li]+acc(alt);});});
 const cost=l=>l.join('').length;
 return all.reduce((p,q)=>cost(q)<cost(p)?q:p);
}
/* "C / E", "ConE" and spaces inside (...) stay one chord. */
const splitChords=text=>text.replace(/（/g,'(').replace(/）/g,')').replace(/\s*(?:\/|on)\s*(?=[A-G])/g,'/').match(/(?:\([^)]*\)?|[^\s(|])+/g)||[];
/* "Bbmaj7(9)/D" -> {root,bass,iv,deg,scales,suffix,label} or null */
function parseChord(text){
 const t=text.trim().replace(/♭/g,'b').replace(/♯/g,'#').replace(/（/g,'(').replace(/）/g,')').replace(/\s*(?:\/|on)\s*(?=[A-G])/g,'/');
 const m=/^([A-Ga-g][#b]?)(.*?)(?:\/([A-Ga-g][#b]?))?$/.exec(t); if(!m)return null;
 const root=notePc(m[1]),bass=m[3]?notePc(m[3]):null,suffix=m[2];
 let q=suffix.replace(/[△Δ]7?/,'maj7').replace(/\s/g,''); const extra=[];
 q=q.replace(/\(([^)]*)\)/g,(_,x)=>{extra.push(...x.split(/[,、，.]/).filter(Boolean));return'';});
 q=q.replace(/^M(?=7|9|13)/,'maj').replace(/^mM(?=7)/,'mmaj').replace(/^min/,'m').replace(/^-/,'m').replace(/^\+$/,'aug');
 const alias={'':'maj',sus:'sus4',mmaj7:'mM7','m7-5':'m7b5','ø':'m7b5','7#5':'aug7','6/9':'69','maj7+5':'augM7','7-9':'7b9','7+9':'7#9'};
 const key=alias[q]??q; if(!Object.hasOwn(CHORDS,key))return null;
 let c=CHORDS[key],iv=[...c.iv],deg=[...c.deg];
 const put=(x,d)=>{if(!iv.includes(x)){iv.push(x);deg.push(d||DEGREE[x]);}};
 const drop=x=>{const i=iv.indexOf(x);if(i>=0){iv.splice(i,1);deg.splice(i,1);}};
 for(const raw of extra){const e=raw.replace(/^add/,'');
  const tension={b9:13,'9':14,'#9':15,'11':17,'#11':18,b13:20,'13':21}[e];
  if(tension!==undefined)put(tension);
  else if(e==='7')put(10);
  else if(e==='maj7'||e==='M7'){drop(10);put(11);}
  else if(e==='b5'||e==='-5'){drop(7);put(6);}
  else if(e==='#5'||e==='+5'){drop(7);put(8);}
  else if(e==='omit3'){drop(3);drop(4);}
  else if(e==='omit5')drop(7);
  else return null;}
 const order=iv.map((x,i)=>i).sort((a,b)=>iv[a]-iv[b]); iv=order.map(i=>iv[i]); deg=order.map(i=>deg[i]);
 return{root,bass,iv,deg,scales:c.scales,suffix,rootName:m[1][0].toUpperCase()+m[1].slice(1),bassName:m[3]?m[3][0].toUpperCase()+m[3].slice(1):'',label:NOTES[root]+suffix+(bass===null?'':'/'+NOTES[bass])};
}
/* Playable shapes: the bass note is lowest, within a 4-fret reach. */
function findShapes(root,c,bass){
 const low=bass===null?root:bass,size=c.iv.length,top=c.iv[size-1];
 /* 5th may be left out of 4+ note chords; lower tensions may be left out of 11/13 chords */
 const need=c.iv.filter(x=>!(size>=4&&x===7)&&!(top>=17&&(x===14||(x===17&&top>17)))).map(x=>mod(root+x));
 const allowed=new Set([...c.iv.map(x=>mod(root+x)),low]),found=new Map();
 for(let base=1;base<=12;base++){
  const opts=TUNING.map(open=>{const a=[-1];for(const f of [...(base<=2?[0]:[]),...[0,1,2,3].map(i=>base+i)])if(allowed.has(mod(open+f)))a.push(f);return a;});
  (function walk(s,fr){
   if(s<6){for(const f of opts[s]){fr.push(f);walk(s+1,fr);fr.pop();}return;}
   const on=[0,1,2,3,4,5].filter(i=>fr[i]>=0); if(on.length<Math.min(4,size+(bass===null?0:1)))return;
   const midi=on.map(i=>TUNING[i]+fr[i]); if(mod(midi[0])!==low||Math.min(...midi)!==midi[0])return;
   const have=new Set(midi.map(mod)); if(!need.every(p=>have.has(p)))return;
   const gaps=on[on.length-1]-on[0]+1-on.length; if(gaps>1)return;
   const pressed=on.filter(i=>fr[i]>0),min=pressed.length?Math.min(...pressed.map(i=>fr[i])):0;
   if(pressed.length>4){ /* needs a barre */
    const first=pressed.find(i=>fr[i]===min);
    if(on.some(i=>i>first&&fr[i]<min||i>first&&fr[i]===0)||1+pressed.filter(i=>fr[i]>min).length>4)return;}
   const key=fr.join(); if(found.has(key))return;
   const span=pressed.length?Math.max(...pressed.map(i=>fr[i]))-min:0;
   found.set(key,{frets:[...fr],min,score:span*3+gaps*5+(6-on.length)*2+min*.6});
  })(0,[]);
 }
 const out=[];
 for(const v of [...found.values()].sort((a,b)=>a.score-b.score)){
  if(out.some(o=>Math.abs(o.min-v.min)<2))continue; out.push(v); if(out.length===6)break;}
 return out.sort((a,b)=>a.min-b.min);
}
/* Voicings whose pitches (semitones, ascending) sit on adjacent strings from `start`. */
function findVoicings(root,pitches,start){
 const n=pitches.length;
 const opts=pitches.map((p,v)=>{const pc=mod(root+p),a=[];for(let f=0;f<=15;f++)if((TUNING[start+v]+f)%12===pc)a.push({f,midi:TUNING[start+v]+f,s:start+v,v});return a;});
 const found=[];
 (function walk(v,picked){
  if(v===n){if(!picked.every((x,i)=>x.midi-picked[0].midi===pitches[i]-pitches[0]))return;const fr=picked.map(x=>x.f);found.push({picked:[...picked],span:Math.max(...fr)-Math.min(...fr),low:Math.min(...fr)});return;}
  for(const x of opts[v]){if(v&&x.midi<=picked[v-1].midi)continue;walk(v+1,[...picked,x]);}
 })(0,[]);
 return found.sort((a,b)=>a.low-b.low).slice(0,3);
}
