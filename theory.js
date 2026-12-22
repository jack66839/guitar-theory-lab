const NOTES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const TUNING=[40,45,50,55,59,64], STRINGS=['E','A','D','G','B','E'];
const mod=x=>((x%12)+12)%12;
const SCALES={
 major:['Major / Ionian',[0,2,4,5,7,9,11]],dorian:['Dorian',[0,2,3,5,7,9,10]],phrygian:['Phrygian',[0,1,3,5,7,8,10]],lydian:['Lydian',[0,2,4,6,7,9,11]],mix:['Mixolydian',[0,2,4,5,7,9,10]],aeolian:['Aeolian / Natural Minor',[0,2,3,5,7,8,10]],locrian:['Locrian',[0,1,3,5,6,8,10]],
 harmonicMinor:['Harmonic Minor',[0,2,3,5,7,8,11]],melodicMinor:['Melodic Minor',[0,2,3,5,7,9,11]],pent:['Minor Pentatonic',[0,3,5,7,10]],majorpent:['Major Pentatonic',[0,2,4,7,9]],blues:['Minor Blues',[0,3,5,6,7,10]],wholeTone:['Whole Tone',[0,2,4,6,8,10]],halfWhole:['Half-Whole Diminished',[0,1,3,4,6,7,9,10]],wholeHalf:['Whole-Half Diminished',[0,2,3,5,6,8,9,11]],phrygianDom:['Phrygian Dominant',[0,1,4,5,7,8,10]]};
const CHORDS={
 maj7:{name:'Maj7',iv:[0,4,7,11],deg:['1','3','5','7'],scales:'Ionian / Lydian'},
 m7:{name:'m7',iv:[0,3,7,10],deg:['1','♭3','5','♭7'],scales:'Dorian / Aeolian / Phrygian'},
 '7':{name:'7',iv:[0,4,7,10],deg:['1','3','5','♭7'],scales:'Mixolydian / Lydian Dominant / Altered'},
 m7b5:{name:'m7♭5',iv:[0,3,6,10],deg:['1','♭3','♭5','♭7'],scales:'Locrian / Locrian ♮2'},
 dim7:{name:'dim7',iv:[0,3,6,9],deg:['1','♭3','♭5','♭♭7'],scales:'Whole-Half Diminished'}};
const TRIADS={
 major:{name:'Major',iv:[0,4,7],deg:['1','3','5']},minor:{name:'Minor',iv:[0,3,7],deg:['1','♭3','5']},
 dim:{name:'Diminished',iv:[0,3,6],deg:['1','♭3','♭5']},aug:{name:'Augmented',iv:[0,4,8],deg:['1','3','♯5']}};
const INTERVALS=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
const LETTERS=['C','D','E','F','G','A','B'], NATURAL_PC=[0,2,4,5,7,9,11];
const normDiff=x=>{while(x>6)x-=12;while(x<-6)x+=12;return x;};
const acc=x=>({'-2':'bb','-1':'b','0':'','1':'#','2':'##'})[String(x)]??'';
function spellScale(root,steps){
 const li0=LETTERS.indexOf(NOTES[root][0]);
 if(steps.length===7)return steps.map((s,i)=>{const li=(li0+i)%7;return{note:LETTERS[li]+acc(normDiff(root+s-NATURAL_PC[li])),degree:acc(normDiff(s-NATURAL_PC[i]))+(i+1)};});
 return steps.map(s=>({note:NOTES[mod(root+s)],degree:INTERVALS[s]}));
}
/* "Bbm7" -> {root,iv,deg,scales,label} or null */
function parseChord(text){
 const m=/^([A-Ga-g])([#♯b♭]?)(.*)$/.exec(text.trim()); if(!m)return null;
 const root=mod(NATURAL_PC[LETTERS.indexOf(m[1].toUpperCase())]+(/[#♯]/.test(m[2])?1:m[2]?-1:0));
 const q=m[3].replace('♭','b').replace('Δ','maj7');
 const table={'':TRIADS.major,m:TRIADS.minor,dim:TRIADS.dim,aug:TRIADS.aug,maj7:CHORDS.maj7,M7:CHORDS.maj7,m7:CHORDS.m7,'-7':CHORDS.m7,'7':CHORDS['7'],m7b5:CHORDS.m7b5,'ø':CHORDS.m7b5,dim7:CHORDS.dim7};
 const c=table[q]; if(!c)return null;
 return{root,iv:c.iv,deg:c.deg,scales:c.scales||(q==='m'?'Dorian / Aeolian':q===''?'Ionian / Lydian / Mixolydian':''),label:NOTES[root]+q};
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
