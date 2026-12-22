/* Four trainers: note names, intervals, chord changes, scales. */
const SONGS=[['ii-V-I（C）','Dm7 G7 Cmaj7'],['マイナー ii-V-i（Am）','Bm7b5 E7 Am7'],['定番循環','Cmaj7 Am7 Dm7 G7'],['ブルース（A）','A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7'],['ポップ進行','C G Am F'],['王道進行','Fmaj7 G7 Em7 Am7'],['4度進行','Cmaj7 Fmaj7 Bm7b5 E7 Am7 Dm7 G7 Cmaj7'],['自分で入力','']];
const HELP={note:'表示された音名を指板で探します。',interval:'ルートから指定の度数の音を探します。',changes:'進行するコードの構成音を狙って弾きます。',scale:'スケールを順番にたどります。',ear:'耳で音程を聴き分けます。'};
const cfg=Object.assign({mode:'note',iv:['4','7'],deg:['1'],str:['0','1','2','3','4','5']},load('cfg',{}));
const ivSet=new Set(cfg.iv),degSet=new Set(cfg.deg),strSet=new Set(cfg.str);
const saveCfg=()=>{cfg.iv=[...ivSet];cfg.deg=[...degSet];cfg.str=[...strSet];
 for(const id of ['minutes','maxFret','input','song','custom','trRoot','trScale','direction','startFrom','fixedRoot'])cfg[id]=$(id).value;
 for(const id of ['randomRoot','transpose','playRoot'])cfg[id]=$(id).checked;save('cfg',cfg);};
$('song').innerHTML=SONGS.map((s,i)=>`<option value="${i}">${s[0]}</option>`).join('');
for(const id of ['minutes','maxFret','input','song','custom','trRoot','trScale','direction','startFrom','fixedRoot'])if(cfg[id]!==undefined)$(id).value=cfg[id];
for(const id of ['randomRoot','transpose','playRoot'])if(cfg[id]!==undefined)$(id).checked=cfg[id];
chips($('ivPick'),INTERVALS.map((t,i)=>[i,t]).slice(1),ivSet,saveCfg);
chips($('degPick'),[[0,'ルート'],[1,'3度'],[2,'5度'],[3,'6・7度'],[4,'テンション']],degSet,saveCfg);
chips($('strPick'),[[0,'6弦'],[1,'5弦'],[2,'4弦'],[3,'3弦'],[4,'2弦'],[5,'1弦']],strSet,saveCfg);
function showOpts(){
 $('common').classList.toggle('hidden',cfg.mode==='ear');
 for(const k of ['interval','changes','scale','ear'])$('opt-'+k).classList.toggle('hidden',cfg.mode!==k);
 $('fixedRootWrap').classList.toggle('hidden',$('randomRoot').checked);
 $('customWrap').classList.toggle('hidden',SONGS[+$('song').value][1]!=='');
 $('modeHelp').textContent=HELP[cfg.mode];
 $('mode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===cfg.mode));
}
seg($('mode'),v=>{cfg.mode=v;showOpts();saveCfg();});
$('setup').addEventListener('change',()=>{showOpts();saveCfg();});

let ses=null;
const rand=a=>a[Math.floor(Math.random()*a.length)];
/* Each question: {title, sub, target (pitch class), root, chord (intervals to sound), degree} */
function makeQueue(){
 if(cfg.mode==='note'){let pc;do pc=Math.floor(Math.random()*12);while(pc===ses.prev);return[{title:NOTES[pc],sub:'この音を探す',target:pc,root:pc,chord:[0],degree:'1'}];}
 if(cfg.mode==='interval'){const root=$('randomRoot').checked?Math.floor(Math.random()*12):+$('fixedRoot').value;const iv=+rand([...ivSet]);
  return[{title:INTERVALS[iv],sub:`ルート ${NOTES[root]}`,target:mod(root+iv),root,chord:[0],degree:INTERVALS[iv]}];}
 if(cfg.mode==='changes'){
  const name=(c,shift)=>NOTES[mod(c.root+shift)]+c.suffix+(c.bass===null?'':'/'+NOTES[mod(c.bass+shift)]);
  const q=[],shift=$('transpose').checked&&ses.loops?Math.floor(Math.random()*12):0;
  ses.chords.forEach((c,i)=>{const root=mod(c.root+shift),label=name(c,shift),next=name(ses.chords[(i+1)%ses.chords.length],shift);
   const bass=c.bass===null?null:mod(c.bass+shift);
   /* 4 = every tension above the 7th */
   [...degSet].map(Number).sort().flatMap(d=>d===4?c.iv.map((_,k)=>k).slice(4):d<c.iv.length?[d]:[]).forEach(d=>q.push({title:label,sub:`${c.deg[d]} を弾く　次：${next}`,target:mod(root+c.iv[d]),root,bass,chord:c.iv,degree:c.deg[d]}));});
  ses.loops++;return q;}
 const root=+$('trRoot').value,steps=SCALES[$('trScale').value][1],sp=spellScale(root,steps),n=steps.length;
 const start=Math.min(+$('startFrom').value,n-1);
 const up=[...Array(n+1).keys()].map(i=>(start+i)%n),dir=$('direction').value;
 const order=dir==='up'?up:dir==='down'?[...up].reverse():up.concat([...up].reverse().slice(1));
 return order.map((k,i)=>({title:sp[k].degree,sub:`${sp[0].note} ${SCALES[$('trScale').value][0]}　${i+1}/${order.length}`,target:mod(root+steps[k]),root,chord:[0],degree:sp[k].degree}));
}
function reachable(pc){for(const s of strSet)for(let f=0;f<=+$('maxFret').value;f++)if((TUNING[+s]+f)%12===pc)return true;return false;}
function nextQuestion(){
 if(!ses)return;
 if(!ses.queue.length)ses.queue=makeQueue();
 if(!ses.queue.length){ses.q=null;$('feedback').textContent='この設定では出題できません。';return;}
 ses.q=ses.queue.shift();
 /* redraw random questions that cannot be played on the chosen strings */
 if((cfg.mode==='note'||cfg.mode==='interval')&&!reachable(ses.q.target)&&(ses.tries=(ses.tries||0)+1)<60)return nextQuestion();
 ses.tries=0;ses.done=false;ses.marks=[];
 $('prompt').innerHTML=`<b>${ses.q.title}</b><span>${ses.q.sub}</span>`;
 $('feedback').textContent='';$('feedback').className='feedback';
 drawPlay();sound();
 if($('input').value==='voice')later(()=>reveal(false),3000);
}
function sound(){if($('playRoot').checked&&ses)playChord(ses.q.root,cfg.mode==='changes'?ses.q.chord:[0],ses.q.bass??null);}
function later(fn,ms){clearTimeout(ses.timeout);ses.timeout=setTimeout(fn,ms);}
function drawPlay(){
 if(!ses||!ses.q)return;
 drawBoard($('playBoard'),ses.marks,{maxFret:+$('maxFret').value,onTap:$('input').value==='tap'?answerTap:null});
}
function answerDots(){const d=[];for(const s of strSet)for(let f=0;f<=+$('maxFret').value;f++)if((TUNING[+s]+f)%12===ses.q.target)d.push({s:+s,f,text:NOTES[ses.q.target],kind:'ok'});return d;}
function reveal(correct,note){
 if(!ses||ses.done)return;ses.done=true;ses.total++;if(correct)ses.ok++;
 ses.marks=answerDots();drawPlay();
 $('feedback').className='feedback '+(correct?'ok':'');
 $('feedback').textContent=(correct?'正解！ ':'答え：')+`${NOTES[ses.q.target]}（${ses.q.degree}）`;
 ses.prev=ses.q.target;updateScore();later(nextQuestion,correct?900:1800);
}
function answerTap(s,f){
 if(!ses||ses.done||!strSet.has(String(s)))return;
 tone(TUNING[s]+f,0,0.5);
 if((TUNING[s]+f)%12===ses.q.target)reveal(true);
 else{ses.miss++;ses.marks=[{s,f,text:NOTES[(TUNING[s]+f)%12],kind:'ng'}];drawPlay();$('feedback').className='feedback ng';$('feedback').textContent='ちがいます';updateScore();}
}
function heard(midi){
 if(!ses||ses.done)return;
 if(midi%12===ses.q.target)reveal(true);
 else{$('feedback').className='feedback';$('feedback').textContent='聞こえた音：'+NOTES[midi%12];}
}
function updateScore(){$('score').textContent=cfg.input==='voice'?`${ses.total}問`:`正解 ${ses.ok}　ミス ${ses.miss}`;}
async function startSession(){
 saveCfg();
 let chords=[];
 if(cfg.mode==='changes'){const text=SONGS[+$('song').value][1]||$('custom').value;const words=splitChords(text);chords=words.map(parseChord);
  if(!chords.length||chords.some(c=>!c)){$('last').textContent='進行の表記を確認してください（例：Am7 D7 Gmaj7）';return;}}
 ac();
 const mine=ses={queue:[],chords,loops:0,ok:0,miss:0,total:0,prev:-1,end:+$('minutes').value?Date.now()+$('minutes').value*60000:0,begin:Date.now()};
 if($('input').value==='mic'){
  try{await mic.start(heard);}catch(e){ses=null;$('last').textContent='マイクを使えません。権限を許可してください。';return;}
  if(ses!==mine){mic.stop();return;}
 }
 $('setup').classList.add('hidden');$('session').classList.remove('hidden');
 const clock=()=>{const sec=Math.max(0,Math.round((ses.end?ses.end-Date.now():Date.now()-ses.begin)/1000));$('time').textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;if(ses.end&&sec<=0)endSession();};
 ses.clock=setInterval(clock,500);clock();updateScore();nextQuestion();
}
window.endSession=function(){
 if(!ses)return;clearInterval(ses.clock);clearTimeout(ses.timeout);mic.stop();
 if(ses.total)$('last').textContent=`前回：${ses.total}問中 ${ses.ok}問正解　ミス ${ses.miss}`;
 ses=null;$('session').classList.add('hidden');$('setup').classList.remove('hidden');
};
window.onviewchange=drawPlay;
$('start').onclick=startSession;$('stop').onclick=()=>endSession();
$('replay').onclick=sound;
$('skip').onclick=()=>{if(!ses)return;if(ses.done){clearTimeout(ses.timeout);nextQuestion();}else reveal(false);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)endSession();});
showOpts();
