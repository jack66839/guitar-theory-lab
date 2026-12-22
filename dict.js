/* Progression dictionary and circle of fifths */
/* step: [semitones from key, chord suffix, degree number, roman, bass semitones?, bass degree?] */
const R={I:[0,'',1,'I'],Imaj7:[0,'maj7',1,'IΔ7'],I7:[0,'7',1,'I7'],ii:[2,'m',2,'IIm'],ii7:[2,'m7',2,'IIm7'],iii:[4,'m',3,'IIIm'],iii7:[4,'m7',3,'IIIm7'],III7:[4,'7',3,'III7'],
 IV:[5,'',4,'IV'],IVmaj7:[5,'maj7',4,'IVΔ7'],IV7:[5,'7',4,'IV7'],iv:[5,'m',4,'IVm'],V:[7,'',5,'V'],V7:[7,'7',5,'V7'],v7:[7,'m7',5,'Vm7'],vi:[9,'m',6,'VIm'],vi7:[9,'m7',6,'VIm7'],
 viim:[11,'m7b5',7,'VIIm7♭5'],bVI:[8,'',6,'♭VI'],bVII:[10,'',7,'♭VII']};
const DICT=[
 ['J-POP定番',[
  ['王道進行（4536）','IVmaj7 V7 iii7 vi','J-POPのサビで特によく使われる、切なさと前向きさのある流れ。'],
  ['丸サ進行','IVmaj7 III7 vi7 v7 I7','Just the Two of Us進行とも呼ばれる、都会的でおしゃれな響き。'],
  ['小室進行','vi IV V I','マイナーから始まって明るく着地する、疾走感のある進行。'],
  ['カノン進行','I V vi iii IV I IV V','パッヘルベルのカノンが元。壮大で自然な流れ。'],
  ['カノン進行（オンコード）',[R.I,[7,'',5,'V/VII',11,7],R.vi,[4,'m',3,'IIIm/V',7,5],R.IV,[0,'',1,'I/III',4,3],R.IV,R.V],'ベースが順に下がっていく形。']]],
 ['ポップス・ロック',[
  ['ポップパンク進行','I V vi IV','洋楽ポップスでも定番の4コード。'],
  ['50年代進行','I vi IV V','オールディーズでおなじみの循環。'],
  ['ミクソリディアン','I bVII IV I','ロックらしい土くさい響き。'],
  ['盛り上げの♭VI-♭VII','bVI bVII I','サビ前やエンディングで力強く解決。'],
  ['サブドミナントマイナー','I IV iv I','IVmが切ない余韻を作る。'],
  ['アンダルシア進行','vi V IV III7','哀愁のある下降。スパニッシュな雰囲気。']]],
 ['ジャズ・ブルース',[
  ['ツーファイブワン','ii7 V7 Imaj7','ジャズの基本形。'],
  ['マイナー ツーファイブワン','viim III7 vi7','平行調のマイナーへ解決する形。'],
  ['循環（1625）','Imaj7 vi7 ii7 V7','何度でも繰り返せる基本の循環。'],
  ['3625','iii7 vi7 ii7 V7','1625のIをIIImに置きかえた形。'],
  ['12小節ブルース','I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7','セッションの定番。']]]];
const KEY_NAMES=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
/* Note name by degree letter within a key, never double accidentals. */
function degreeName(key,semi,num){
 const li=(LETTERS.indexOf(key[0])+num-1)%7,pc=mod(notePc(key)+semi),alt=normDiff(pc-NATURAL_PC[li]);
 return Math.abs(alt)>1?(key.includes('b')?FLATS:NOTES)[pc]:LETTERS[li]+acc(alt);
}
const steps=p=>typeof p==='string'?p.split(' ').map(k=>R[k]):p;
const chordsIn=(key,p)=>steps(p).map(([semi,suf,num,,bass,bnum])=>degreeName(key,semi,num)+suf+(bass===undefined?'':'/'+degreeName(key,bass,bnum)));

const player={timer:null,btn:null,
 stop(){clearTimeout(this.timer);if(this.btn){this.btn.textContent='▶ 再生';this.btn.classList.remove('on');}this.btn=null;document.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));},
 start(btn,chips){
  this.stop();this.btn=btn;btn.textContent='■ 停止';btn.classList.add('on');let i=0;
  const step=()=>{const beat=60/+$('tempo').value,c=parseChord(chips[i].textContent);
   chips.forEach((x,k)=>x.classList.toggle('now',k===i));
   const bass=c.bass??c.root;
   for(let b=0;b<4;b++){tone(36+bass,b*beat,beat*.9,b===0?.16:.08);c.iv.forEach(x=>tone(48+c.root+x,b*beat+(b%2?.0:.02),beat*.8,b===0?.07:.04));}
   i=(i+1)%chips.length;this.timer=setTimeout(step,beat*4000);};
  step();
 }
};
function renderDict(){
 player.stop();const key=$('dictKey').value;let n=0;
 $('dictList').innerHTML=DICT.map(([group,list])=>`<h3>${group}</h3>`+list.map(([name,p,desc])=>
  `<div class="panel prog" data-n="${n++}"><h2>${name}</h2><p class="muted">${steps(p).map(x=>x[3]).join(' → ')}<br>${desc}</p><div class="chips">${chordsIn(key,p).map(c=>`<button class="ch">${c}</button>`).join('')}</div>
   <div class="row"><button class="grow play">▶ 再生</button><button class="grow show">押さえ方</button><button class="grow drill">練習</button></div></div>`).join('')).join('');
}
$('dictKey').innerHTML=KEY_NAMES.map(k=>`<option value="${k}">${k.replace('b','♭')}</option>`).join('');
$('dictKey').onchange=renderDict;$('tempo').onchange=()=>player.stop();
$('dictList').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const card=b.closest('.prog'),chips=[...card.querySelectorAll('.ch')],text=chips.map(x=>x.textContent).join(' ');
 if(b.classList.contains('ch')){const c=parseChord(b.textContent);playChord(c.root,c.iv,c.bass);}
 else if(b.classList.contains('play')){if(player.btn===b)player.stop();else player.start(b,chips);}
 else if(b.classList.contains('show')){goPage('chords');$('chordTabs').querySelector('[data-v=prog]').click();$('progression').value=text;progIndex=0;renderProg();}
 else{goPage('train');$('mode').querySelector('[data-v=changes]').click();$('song').value=$('song').options.length-1;$('custom').value=text;$('custom').dispatchEvent(new Event('change',{bubbles:true}));}
};

const FIFTHS=[['C','Am',0],['G','Em',1],['D','Bm',2],['A','F#m',3],['E','C#m',4],['B','G#m',5],['F#','D#m',6],['Db','Bbm',-5],['Ab','Fm',-4],['Eb','Cm',-3],['Bb','Gm',-2],['F','Dm',-1]];
let fifth=0;
const pretty=t=>t.replace(/^([A-G])b/,'$1♭');
function renderCircle(){
 const C=180,pt=(r,deg)=>[C+r*Math.sin(deg*Math.PI/180),C-r*Math.cos(deg*Math.PI/180)];
 const sector=(r1,r2,i)=>{const a=i*30-15,b=a+30;return `M${pt(r2,a)}A${r2} ${r2} 0 0 1 ${pt(r2,b)}L${pt(r1,b)}A${r1} ${r1} 0 0 0 ${pt(r1,a)}Z`;};
 let h='';
 FIFTHS.forEach(([maj,min,sig],i)=>{
  const d=(i-fifth+12)%12,cls=d===0?'sel':d===1||d===11?'near':'';
  const t=(r,text,k)=>{const [x,y]=pt(r,i*30);return `<text x="${x}" y="${y+5}" class="${k}">${text}</text>`;};
  h+=`<g data-i="${i}" class="key ${cls}"><path d="${sector(112,172,i)}"/><path class="inner" d="${sector(62,112,i)}"/>${t(146,pretty(maj),'maj')}${t(126,sig===0?'±0':sig===6?'♯6/♭6':(sig>0?'♯':'♭')+Math.abs(sig),'sig')}${t(87,pretty(min),'min')}</g>`;});
 const [maj,min,sig]=FIFTHS[fifth];
 $('circleSvg').innerHTML=`<svg viewBox="0 0 360 360">${h}<text x="180" y="186" class="center">${pretty(maj)}</text></svg>`;
 const sharps=['F#','C#','G#','D#','A#','E#'],flats=['Bb','Eb','Ab','Db','Gb','Cb'];
 const marks=sig===0?'なし':(sig>0?sharps.slice(0,sig):flats.slice(0,-sig)).map(pretty).join(' ').replace(/#/g,'♯');
 const table=(label,list)=>`<span class="cap">${label}</span><div class="diat">${list.map(([p,roman])=>`<button data-c="${p}"><b>${pretty(p)}</b><i>${roman}</i></button>`).join('')}</div>`;
 const tri=['I','ii','iii','IV','V','vi','viim'].map((k,i)=>k==='I'?[maj,'I']:k==='viim'?[degreeName(maj,11,7)+'dim','VII°']:[chordsIn(maj,k)[0],R[k][3]]);
 const sev=['Imaj7','ii7','iii7','IVmaj7','V7','vi7','viim'].map(k=>[chordsIn(maj,k)[0],R[k][3]]);
 $('keyInfo').innerHTML=`<h2>${pretty(maj)} メジャー / ${pretty(min)}</h2><p class="muted">調号：${marks}<br>右隣（属調）${pretty(FIFTHS[(fifth+1)%12][0])}　左隣（下属調）${pretty(FIFTHS[(fifth+11)%12][0])}</p>`
  +table('ダイアトニック（3和音）',tri)+table('ダイアトニック（4和音）',sev)
  +`<div class="row"><button class="grow" data-go="board">指板で見る</button><button class="grow" data-go="dict">このキーの進行</button></div>`;
}
$('circleSvg').onclick=e=>{const g=e.target.closest('.key');if(!g)return;fifth=+g.dataset.i;renderCircle();const r=notePc(FIFTHS[fifth][0]);playChord(r,[0,4,7]);};
$('keyInfo').onclick=e=>{const b=e.target.closest('button');if(!b)return;const maj=FIFTHS[fifth][0];
 if(b.dataset.c){const c=parseChord(b.dataset.c);playChord(c.root,c.iv,c.bass);}
 else if(b.dataset.go==='board'){$('root').value=notePc(maj);$('scale').value='major';goPage('fret');renderScale();}
 else{$('dictKey').value=KEY_NAMES.find(k=>notePc(k)===notePc(maj));renderDict();goPage('songs');}};
renderDict();renderCircle();
