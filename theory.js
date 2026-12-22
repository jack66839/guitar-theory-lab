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
/* "Bbm7" -> {root,iv,deg,scales,label} or null */
function parseChord(text){
 const m=/^([A-Ga-g])([#♯b♭]?)(.*)$/.exec(text.trim()); if(!m)return null;
 const root=mod(NATURAL_PC[LETTERS.indexOf(m[1].toUpperCase())]+(/[#♯]/.test(m[2])?1:m[2]?-1:0));
 const q=m[3].replace(/♭/g,'b').replace('Δ','maj7');
 const alias={'':'maj',M7:'maj7','-7':'m7','m7-5':'m7b5','ø':'m7b5',mmaj7:'mM7',mMaj7:'mM7','7#5':'aug7'};
 const key=alias[q]??q; if(!Object.hasOwn(CHORDS,key))return null; const c=CHORDS[key];
 return{root,iv:c.iv,deg:c.deg,scales:c.scales,label:NOTES[root]+q};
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
