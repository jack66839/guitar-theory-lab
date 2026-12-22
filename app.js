/* Fretboard explorer, chords, ear quiz, navigation */
const noteOptions=NOTES.map((n,i)=>`<option value="${i}">${n===FLATS[i]?n:n+' / '+FLATS[i]}</option>`).join('');
for(const id of ['root','chordRoot','triadRoot','dropRoot','fixedRoot','trRoot'])$(id).innerHTML=noteOptions;
$('scale').innerHTML=$('trScale').innerHTML=SCALE_GROUPS.map(([g,list])=>`<optgroup label="${g}">${Object.entries(list).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</optgroup>`).join('');
const chordOptions=keys=>keys.map(k=>`<option value="${k}">${CHORDS[k].name}</option>`).join('');
const ORDER=['maj','m','aug','dim','sus4','sus2','6','m6','69','add9','madd9','maj7','7','m7','mM7','m7b5','dim7','7sus4','aug7','augM7','maj9','9','m9','7b9','7#9','maj7#11','7#11','7b13','11','m11','13','maj13','m13']; /* object key order would put 6 and 7 first */
$('chordType').innerHTML=chordOptions(ORDER);$('dropType').innerHTML=chordOptions(ORDER.filter(k=>CHORDS[k].iv.length===4&&Math.max(...CHORDS[k].iv)<12));
$('chordBass').innerHTML='<option value="-1">なし</option>'+noteOptions;
$('dropType').value='maj7';
$('triadType').innerHTML=Object.entries(TRIADS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');

let labelMode='note';
function renderScale(){
 const root=+$('root').value,steps=SCALES[$('scale').value][1],sp=spellScale(root,steps);
 $('scaleInfo').innerHTML=toneCards(sp.map(x=>x.note),sp.map(x=>x.degree));
 const iv=[...Array(12).keys()];
 const labels=iv.map(i=>{const k=steps.indexOf(i);if(labelMode==='degree')return k>=0?sp[k].degree:INTERVALS[i];return k>=0?sp[k].note:NOTES[mod(root+i)];});
 let dots=toneDots(root,iv,labels);
 dots=dots.filter(d=>{const i=mod(TUNING[d.s]+d.f-root);if(steps.includes(i))return true;d.kind='off';return labelMode==='all';});
 drawBoard($('board'),dots,{onTap:(s,f)=>tone(TUNING[s]+f)});
}
/* Tones, fretboard and playable shapes of one chord (bass = on-chord note or null). */
function showChord(c,root,bass,els,names={}){
 const notes=spellChord(root,c,names.root),degs=[...c.deg];
 if(bass!==null){notes.push(names.bass||(notes[0].includes('b')?FLATS:NOTES)[bass]);degs.push('ベース');}
 els.info.innerHTML=toneCards(notes,degs);
 const nameOf=pc=>{const i=c.iv.findIndex(x=>mod(root+x)===pc);return i>=0?c.deg[i]:'B';};
 const shapes=findShapes(root,c,bass),sounds=[];
 els.shapes.innerHTML='<h3>押さえ方</h3>'+(shapes.length?`<div class="voicings${view.vertical?'':' wide'}">`+shapes.map((v,n)=>{
   const dots=[],mutes=[];v.frets.forEach((f,s)=>{if(f<0){mutes.push(s);return;}const pc=mod(TUNING[s]+f);dots.push({s,f,text:nameOf(pc),kind:pc===root?'root':'tone'});});
   sounds.push(dots.map(d=>TUNING[d.s]+d.f));return `<button class="voicing" data-n="${n}">${miniBoard(dots,mutes)}</button>`;}).join('')+'</div>'
   :'<p class="muted">押さえやすい形が見つかりません。下の指板を参考にしてください。</p>');
 els.shapes.onclick=e=>{const b=e.target.closest('.voicing');if(b)sounds[+b.dataset.n].forEach((m,i)=>tone(m,i*0.05,1.2,0.1));};
 const dots=toneDots(root,c.iv,c.deg);
 if(bass!==null&&!c.iv.some(x=>mod(root+x)===bass))dots.push(...toneDots(bass,[0],['B']).map(d=>({...d,kind:'ok'})));
 drawBoard(els.board,dots,{onTap:(s,f)=>tone(TUNING[s]+f)});
}
function renderChord(){
 const root=+$('chordRoot').value,c=CHORDS[$('chordType').value],b=+$('chordBass').value;
 $('chordScales').textContent=c.scales?'合うスケール：'+c.scales:'';
 showChord(c,root,b<0||b===root?null:b,{info:$('chordInfo'),shapes:$('chordShapes'),board:$('chordBoard')});
}
/* Every inversion and position at once; tap a diagram to hear it. */
function renderVoicing(el,root,shapes,start){
 const names=['基本形','第1転回','第2転回','第3転回'],sounds=[];
 el.innerHTML=shapes.map((sh,inv)=>{
  const cards=findVoicings(root,sh.pitches,start).map(v=>{
   const n=sounds.push(v.picked.map(p=>p.midi))-1;
   return `<button class="voicing" data-n="${n}">${miniBoard(v.picked.map(p=>({s:p.s,f:p.f,text:sh.labels[p.v],kind:mod(p.midi-root)===0?'root':'tone'})))}</button>`;});
  return `<h3>${names[inv]}</h3>`+(cards.length?`<div class="voicings${view.vertical?'':' wide'}">${cards.join('')}</div>`:'<p class="muted">この弦の組み合わせには配置がありません。</p>');
 }).join('')+'<p class="muted">図をタップすると鳴ります。</p>';
 el.onclick=e=>{const b=e.target.closest('.voicing');if(b)sounds[+b.dataset.n].forEach((m,i)=>tone(m,i*0.05,1.2,0.1));};
}
function inversions(c,drop){
 return c.iv.map((_,inv)=>{
  let a=c.iv.map((x,i)=>{const j=(inv+i)%c.iv.length;return{p:c.iv[j]+(j<inv?12:0),d:c.deg[j]};});
  if(drop){a[2].p-=12;a.sort((x,y)=>x.p-y.p);}
  return{pitches:a.map(x=>x.p),labels:a.map(x=>x.d)};
 });
}
const renderTriad=()=>renderVoicing($('triadView'),+$('triadRoot').value,inversions(TRIADS[$('triadType').value]),+$('triadStrings').value);
const renderDrop=()=>renderVoicing($('dropView'),+$('dropRoot').value,inversions(CHORDS[$('dropType').value],true),+$('dropStrings').value);
let progIndex=0;
function renderProg(){
 const words=splitChords($('progression').value),list=words.map(parseChord);
 progIndex=Math.min(progIndex,Math.max(0,words.length-1));
 $('progChips').innerHTML=words.map((w,i)=>`<button data-i="${i}" class="${i===progIndex?'on':''}">${w.replace(/</g,'&lt;')}</button>`).join('');
 const c=list[progIndex];
 if(!c){$('progInfo').innerHTML=$('progShapes').innerHTML=$('progBoard').innerHTML='';$('progScales').textContent=words.length?'対応していない表記です（例：C Am7 Cmaj9 Cmaj7(9) G7(b9) Dm7/G ConE）':'';return;}
 $('progScales').textContent=c.scales?'合うスケール：'+c.scales:'';
 showChord(c,c.root,c.bass===c.root?null:c.bass,{info:$('progInfo'),shapes:$('progShapes'),board:$('progBoard')},{root:c.rootName,bass:c.bassName});
}
$('progChips').onclick=e=>{const b=e.target.closest('button');if(!b)return;progIndex=+b.dataset.i;renderProg();const c=parseChord(b.textContent);if(c)playChord(c.root,c.iv,c.bass);};
$('progression').oninput=renderProg;

for(const id of ['root','scale'])$(id).onchange=renderScale;
for(const id of ['chordRoot','chordType','chordBass'])$(id).onchange=renderChord;
for(const id of ['triadRoot','triadType','triadStrings'])$(id).onchange=renderTriad;
for(const id of ['dropRoot','dropType','dropStrings'])$(id).onchange=renderDrop;
seg($('labelMode'),v=>{labelMode=v;renderScale();});
seg($('chordTabs'),v=>document.querySelectorAll('[data-tab]').forEach(p=>p.classList.toggle('hidden',p.dataset.tab!==v)));
function renderAll(){
 $('orientBtn').textContent=view.vertical?'指板 縦':'指板 横';$('leftyBtn').textContent=view.lefty?'左利き':'右利き';
 renderScale();renderChord();renderTriad();renderDrop();renderProg();
}
$('orientBtn').onclick=()=>{view.vertical=!view.vertical;save('vertical',view.vertical);renderAll();window.onviewchange&&window.onviewchange();};
$('leftyBtn').onclick=()=>{view.lefty=!view.lefty;save('lefty',view.lefty);renderAll();window.onviewchange&&window.onviewchange();};
function goPage(name){
 window.endSession&&window.endSession();typeof player!=='undefined'&&player.stop();
 document.querySelectorAll('nav [data-page]').forEach(x=>x.classList.toggle('on',x.dataset.page===name));
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('hidden',p.id!==name));scrollTo(0,0);
}
document.querySelectorAll('nav [data-page]').forEach(b=>b.onclick=()=>goPage(b.dataset.page));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&typeof player!=='undefined')player.stop();});

let earAnswer=0,earOk=0,earTotal=0,earOpen=false;
const EAR=['短2','長2','短3','長3','完全4','増4','完全5','短6','長6','短7','長7','8度'];
$('earAnswers').innerHTML=EAR.map((t,i)=>`<button data-v="${i+1}">${t}</button>`).join('');
$('earPlay').onclick=()=>{if(!earOpen){earAnswer=1+Math.floor(Math.random()*12);earOpen=true;$('earResult').textContent='';$('earPlay').textContent='🔊 もう一度聴く';}tone(60);tone(60+earAnswer,0.9);};
$('earAnswers').onclick=e=>{const b=e.target.closest('button');if(!b||!earOpen)return;earOpen=false;earTotal++;const ok=+b.dataset.v===earAnswer;if(ok)earOk++;
 $('earResult').className='feedback '+(ok?'ok':'ng');$('earResult').textContent=(ok?'正解！ ':'正解は '+EAR[earAnswer-1]+'。 ')+`${earOk}/${earTotal}`;$('earPlay').textContent='▶ 次の問題';};
renderAll();
