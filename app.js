/* Fretboard explorer, chords, ear quiz, navigation */
const noteOptions=NOTES.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
for(const id of ['root','chordRoot','triadRoot','dropRoot','fixedRoot','trRoot'])$(id).innerHTML=noteOptions;
$('scale').innerHTML=$('trScale').innerHTML=Object.entries(SCALES).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
$('chordType').innerHTML=$('dropType').innerHTML=Object.entries(CHORDS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');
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
function renderChord(){
 const root=+$('chordRoot').value,c=CHORDS[$('chordType').value];
 $('chordInfo').innerHTML=toneCards(c.iv.map(x=>NOTES[mod(root+x)]),c.deg);
 $('chordScales').textContent='合うスケール：'+c.scales;
 drawBoard($('chordBoard'),toneDots(root,c.iv,c.deg),{onTap:(s,f)=>tone(TUNING[s]+f)});
}
const pick={triad:{inv:0,pos:0},drop:{inv:0,pos:0}};
/* One voicing at a time: choose inversion, then position. */
function renderVoicing(key,el,root,shapes,start){
 const st=pick[key];st.inv%=shapes.length;
 const found=findVoicings(root,shapes[st.inv].pitches,start);st.pos=found.length?(st.pos+found.length)%found.length:0;
 const names=['基本形','第1転回','第2転回','第3転回'],v=found[st.pos];
 el.innerHTML=`<div class="seg">${shapes.map((_,i)=>`<button data-i="${i}" class="${i===st.inv?'on':''}">${names[i]}</button>`).join('')}</div>`+
  (v?`<div class="pager"><button data-d="-1">◀</button><span>ポジション ${st.pos+1} / ${found.length}　幅 ${v.span}F</span><button data-d="1">▶</button></div><button class="play">🔊 鳴らす</button><div class="vb"></div>`
    :'<p class="muted">この弦の組み合わせには配置がありません。</p>');
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.i!==undefined){st.inv=+b.dataset.i;st.pos=0;}else if(b.dataset.d)st.pos+=+b.dataset.d;else{v.picked.forEach((p,i)=>tone(p.midi,i*0.05,1.2,0.1));return;}
  renderVoicing(key,el,root,shapes,start);};
 if(v)drawBoard(el.querySelector('.vb'),v.picked.map(p=>({s:p.s,f:p.f,text:shapes[st.inv].labels[p.v],kind:mod(p.midi-root)===0?'root':'tone'})),{maxFret:Math.max(12,...v.picked.map(p=>p.f))});
}
function inversions(c,drop){
 return c.iv.map((_,inv)=>{
  let a=c.iv.map((x,i)=>{const j=(inv+i)%c.iv.length;return{p:c.iv[j]+(j<inv?12:0),d:c.deg[j]};});
  if(drop){a[2].p-=12;a.sort((x,y)=>x.p-y.p);}
  return{pitches:a.map(x=>x.p),labels:a.map(x=>x.d)};
 });
}
const renderTriad=()=>renderVoicing('triad',$('triadView'),+$('triadRoot').value,inversions(TRIADS[$('triadType').value]),+$('triadStrings').value);
const renderDrop=()=>renderVoicing('drop',$('dropView'),+$('dropRoot').value,inversions(CHORDS[$('dropType').value],true),+$('dropStrings').value);
let progIndex=0;
function renderProg(){
 const words=$('progression').value.trim().split(/\s+/).filter(Boolean),list=words.map(parseChord);
 progIndex=Math.min(progIndex,Math.max(0,words.length-1));
 $('progChips').innerHTML=words.map((w,i)=>`<button data-i="${i}" class="${i===progIndex?'on':''}">${w.replace(/</g,'&lt;')}</button>`).join('');
 const c=list[progIndex];
 if(!c){$('progInfo').innerHTML='';$('progBoard').innerHTML='';$('progScales').textContent=words.length?'対応していない表記です（例：C Am Dm7 G7 Cmaj7 Bm7b5 Cdim7）':'';return;}
 $('progInfo').innerHTML=toneCards(c.iv.map(x=>NOTES[mod(c.root+x)]),c.deg);
 $('progScales').textContent=c.scales?'合うスケール：'+c.scales:'';
 drawBoard($('progBoard'),toneDots(c.root,c.iv,c.deg),{onTap:(s,f)=>tone(TUNING[s]+f)});
}
$('progChips').onclick=e=>{const b=e.target.closest('button');if(!b)return;progIndex=+b.dataset.i;renderProg();const c=parseChord(b.textContent);if(c)playChord(c.root,c.iv);};
$('progression').oninput=renderProg;

for(const id of ['root','scale'])$(id).onchange=renderScale;
for(const id of ['chordRoot','chordType'])$(id).onchange=renderChord;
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
document.querySelectorAll('nav [data-page]').forEach(b=>b.onclick=()=>{
 window.endSession&&window.endSession();
 document.querySelectorAll('nav [data-page]').forEach(x=>x.classList.toggle('on',x===b));
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('hidden',p.id!==b.dataset.page));scrollTo(0,0);});

let earAnswer=0,earOk=0,earTotal=0,earOpen=false;
const EAR=['短2','長2','短3','長3','完全4','増4','完全5','短6','長6','短7','長7','8度'];
$('earAnswers').innerHTML=EAR.map((t,i)=>`<button data-v="${i+1}">${t}</button>`).join('');
$('earPlay').onclick=()=>{if(!earOpen){earAnswer=1+Math.floor(Math.random()*12);earOpen=true;$('earResult').textContent='';$('earPlay').textContent='🔊 もう一度聴く';}tone(60);tone(60+earAnswer,0.9);};
$('earAnswers').onclick=e=>{const b=e.target.closest('button');if(!b||!earOpen)return;earOpen=false;earTotal++;const ok=+b.dataset.v===earAnswer;if(ok)earOk++;
 $('earResult').className='feedback '+(ok?'ok':'ng');$('earResult').textContent=(ok?'正解！ ':'正解は '+EAR[earAnswer-1]+'。 ')+`${earOk}/${earTotal}`;$('earPlay').textContent='▶ 次の問題';};
renderAll();
