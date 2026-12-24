/* Jazz theory, built around chord tones */
/* A step is one chord (or phrase) placed relative to the selected key. */
const QUAL={
 maj7:['maj7',[0,4,7,11],['1','3','5','7']], '7':['7',[0,4,7,10],['1','3','5','♭7']], m7:['m7',[0,3,7,10],['1','♭3','5','♭7']],
 m7b5:['m7♭5',[0,3,6,10],['1','♭3','♭5','♭7']], dim7:['dim7',[0,3,6,9],['1','♭3','♭5','♭♭7']], mM7:['mMaj7',[0,3,7,11],['1','♭3','5','7']]};
const DEG_PC={'1':0,'♭2':1,'♭9':1,'2':2,'9':2,'♯2':3,'♯9':3,'♭3':3,'3':4,'4':5,'11':5,'♯4':6,'♯11':6,'♭5':6,'5':7,'♯5':8,'♭6':8,'♭13':8,'6':9,'13':9,'♭♭7':9,'♯6':10,'♭7':10,'7':11};
/* mark: degrees drawn in green. 'outside' marks the notes that are not in the key. */
const st=(semi,num,q,o={})=>({semi,num,suf:o.suf??QUAL[q][0],iv:o.iv||QUAL[q][1],deg:o.deg||QUAL[q][2],mark:o.mark||[],line:o.line,note:o.note||''});
const degs=(list,iv)=>({deg:list.split(' '),iv:iv||list.split(' ').map(d=>DEG_PC[d])});
const tens=(semi,num,suf,list,note)=>{const d=list.split(' ');return st(semi,num,'7',{suf,...degs(list),mark:d.filter(x=>/9|11|13/.test(x)),note});};
const scaleStep=(semi,num,q,name,list,chord)=>st(semi,num,q,{suf:QUAL[q][0]+'：'+name,...degs(list),mark:list.split(' ').filter(d=>!chord.split(' ').includes(d))});

const LESSONS=[
 ['コードトーンの5種類',['コードを作る 1・3・5・7度の音がコードトーンです。アドリブでは、ここに着地すると響きが安定します。','同じルートで5種類を見比べて、違う音が1つずつ動く感覚をつかみます。'],
  [st(0,1,'maj7'),st(0,1,'7'),st(0,1,'m7'),st(0,1,'m7b5'),st(0,1,'dim7')]],
 ['ダイアトニック7th',['キーの音だけで作れる7つのコードです。IとIVはmaj7、II・III・VIはm7、Vだけが7、VIIはm7♭5になります。'],
  [st(0,1,'maj7'),st(2,2,'m7'),st(4,3,'m7'),st(5,4,'maj7'),st(7,5,'7'),st(9,6,'m7'),st(11,7,'m7b5')]],
 ['ガイドトーン（3度と7度）',['3度と7度だけで、コードの性格がほぼ決まります。','II-V-Iでは、IIの♭7が半音下がってVの3度になり、Vの♭7が半音下がってIの3度になります。'],
  [st(2,2,'m7',degs('♭3 ♭7')),st(7,5,'7',degs('3 ♭7')),st(0,1,'maj7',degs('3 7'))]],
 ['II-V-I（メジャー）',['順に聴くと、各コードのコードトーンだけでフレーズがつながります。','コードが変わる瞬間に、次のコードの3度へ半音で入るのが基本です。'],
  [st(2,2,'m7',{line:degs('1 ♭3 5 ♭7')}),st(7,5,'7',{line:degs('3 5 9 ♭7',[4,7,14,10])}),st(0,1,'maj7',{line:degs('3 5 7 1',[16,19,23,24])})]],
 ['II-V-I（マイナー）',['IIはm7♭5、Vは♭9を足した7th、Iはマイナーです。','目安のスケールは、順に Locrian ♮2、Phrygian Dominant（またはAltered）、Melodic Minor です。'],
  [st(2,2,'m7b5'),st(7,5,'7',{suf:'7(♭9)',...degs('1 3 5 ♭7 ♭9',[0,4,7,10,13]),mark:['♭9']}),st(0,1,'mM7')]],
 ['テンション',['コードトーンの上に足す 9・11・13度の音です（図の緑）。','maj7と7thの上の自然な11度は、3度と半音でぶつかるため避けるのが基本です（アヴォイドノート）。'],
  [tens(0,1,'maj7(9)','1 3 5 7 9'),tens(0,1,'maj7(♯11)','1 3 5 7 ♯11'),tens(0,1,'m7(9,11)','1 ♭3 5 ♭7 9 11'),tens(0,1,'7(9,13)','1 3 5 ♭7 9 13'),
   tens(0,1,'7(♭9)','1 3 5 ♭7 ♭9'),tens(0,1,'7(♯9)','1 3 5 ♭7 ♯9'),tens(0,1,'7(♯11)','1 3 5 ♭7 ♯11'),tens(0,1,'7(♭13)','1 3 5 ♭7 ♭13')]],
 ['コードスケール',['コードトーン（青・赤）の間を埋める音（緑）まで含めたものがスケールです。','フレーズの要所はコードトーンに置き、緑の音は通り道にします。'],
  [scaleStep(2,2,'m7','Dorian','1 2 ♭3 4 5 6 ♭7','1 ♭3 5 ♭7'),scaleStep(7,5,'7','Mixolydian','1 2 3 4 5 6 ♭7','1 3 5 ♭7'),
   scaleStep(0,1,'maj7','Ionian','1 2 3 4 5 6 7','1 3 5 7'),scaleStep(7,5,'7','Lydian Dominant','1 2 3 ♯4 5 6 ♭7','1 3 5 ♭7'),scaleStep(7,5,'7','Altered','1 ♭9 ♯9 3 ♭5 ♭13 ♭7','1 3 ♭7')]],
 ['アプローチとエンクロージャー',['狙うコードトーンの直前に置く音です（緑）。','アプローチは半音下から入る形、エンクロージャーは上と下から挟んで着地する形です。'],
  [st(0,1,'maj7',{suf:'maj7：半音下から',mark:['♯2','♯4','♯6'],line:degs('7 1 ♯2 3 ♯4 5 ♯6 7',[-1,0,3,4,6,7,10,11])}),
   st(0,1,'maj7',{suf:'maj7：上下から挟む',mark:['2','4','♯2','6','♯4'],line:degs('2 7 1 4 ♯2 3 6 ♯4 5',[2,-1,0,5,3,4,9,6,7])})]],
 ['セカンダリードミナント',['I以外のコードにも、その「V7」を直前に置けます。','キー外の音（緑）が、次のコードへ引っ張る力になります。2つずつのペアで聴いてください。'],
  [st(9,6,'7',{mark:'outside'}),st(2,2,'m7'),st(11,7,'7',{mark:'outside'}),st(4,3,'m7'),st(0,1,'7',{mark:'outside'}),st(5,4,'maj7'),st(2,2,'7',{mark:'outside'}),st(7,5,'7'),st(4,3,'7',{mark:'outside'}),st(9,6,'m7')]],
 ['裏コード（トライトーン代理）',['V7は、増4度離れた ♭II7 に置き換えられます。','2つのコードは3度と♭7度の2音（緑）が入れ替わりで共通です。ベースが半音で下がります。'],
  [st(2,2,'m7'),st(7,5,'7',{mark:['3','♭7']}),st(1,2,'7',{mark:['3','♭7']}),st(0,1,'maj7')]],
 ['モーダルインターチェンジ',['同じルートのマイナーキーからコードを借りる手法です。','緑はメジャーキーにない音です。Iの前後に入れると色が変わります。'],
  [st(0,1,'maj7'),st(5,4,'m7',{mark:'outside'}),st(10,7,'7',{mark:'outside'}),st(8,6,'maj7',{mark:'outside'}),st(3,3,'maj7',{mark:'outside'}),st(2,2,'m7b5',{mark:'outside'})]],
 ['ディミニッシュ',['dim7は短3度の積み重ねです。IとIIの間を半音でつなぐ経過コードとしてよく使います。','また、V7(♭9)からルートを抜くとdim7になります（最後の2つを聴き比べてください）。'],
  [st(0,1,'maj7'),st(1,1,'dim7'),st(2,2,'m7'),st(7,5,'7',{suf:'7(♭9)',...degs('1 3 5 ♭7 ♭9',[0,4,7,10,13]),mark:['3','5','♭7','♭9']}),st(11,7,'dim7')]],
 ['アッパーストラクチャー',['7thコードの3度・♭7度の上に、別の三和音（緑）を乗せてテンションをまとめて鳴らす方法です。','「＋II」などは、乗せる三和音の位置をルートからの度数で表しています。'],
  [['II','9 ♯11 13'],['♭III','♯9 5 ♭7'],['♭VI','♭13 1 ♯9'],['VI','13 ♭9 3']].map(([name,t])=>{const u=t.split(' '),list=['3','♭7',...u.filter(d=>d!=='3'&&d!=='♭7')];
   return st(0,1,'7',{suf:'7 ＋ '+name,...degs(list.join(' '),list.map(d=>DEG_PC[d]+(u.includes(d)?12:0))),mark:u});})],
 ['コルトレーン・チェンジ',['キーを長3度ずつ3つに分けて、V7→Imaj7で次々に移る進行です（「Giant Steps」で有名）。','コードごとに 1・3・5 と次の音を狙う練習が効果的です。'],
  [st(0,1,'maj7'),st(3,3,'7'),st(8,6,'maj7'),st(11,7,'7'),st(4,3,'maj7'),st(7,5,'7'),st(0,1,'maj7')]],
 ['ギター向けボイシング',['シェルはルート・3度・7度だけの押さえ方です。ルートレスはベースに任せてルートを省き、9度を足します。','Drop 2は「コード」タブで全転回形を確認できます。'],[],'voicing']
];

const jz={open:-1,sel:0};
const jzKey=()=>$('jzKey').value;
function jzResolve(s){
 const key=jzKey(),name=degreeName(key,s.semi,s.num),root=notePc(name);
 const src=s.line||s,notes=spellChord(root,{iv:src.iv,deg:src.deg},name);
 const scale=SCALES.major[1].map(x=>mod(notePc(key)+x));
 const marked=(d,iv)=>s.mark==='outside'?!scale.includes(mod(root+iv)):s.mark.includes(d);
 return{label:name+s.suf,root,iv:src.iv,deg:src.deg,notes,marked,isLine:!!s.line};
}
const jzRange=()=>$('jzPos').value.split('-').map(Number);
function jzDraw(card){
 const x=jzResolve(LESSONS[jz.open][2][jz.sel]),[lo,hi]=jzRange();
 card.querySelectorAll('.jzstep').forEach((b,i)=>b.classList.toggle('on',i===jz.sel));
 card.querySelector('.jzinfo').innerHTML=(x.isLine?'<span class="cap">弾く順</span>':'')+`<div class="tones wrap">${x.notes.map((n,i)=>`<span class="${x.marked(x.deg[i],x.iv[i])?'mk':''}"><b>${n}</b><i>${x.deg[i]}</i></span>`).join('')}</div>`;
 const dots=[];
 for(let s=0;s<6;s++)for(let f=lo;f<=hi;f++){const i=x.iv.findIndex(v=>mod(x.root+v)===mod(TUNING[s]+f));
  if(i>=0)dots.push({s,f,text:x.deg[i],kind:x.marked(x.deg[i],x.iv[i])?'ok':x.deg[i]==='1'?'root':'tone'});}
 drawBoard(card.querySelector('.jzboard'),dots,{onTap:(s,f)=>tone(TUNING[s]+f)});
}
/* Plays a phrase note by note, or a chord as an arpeggio. Returns its length in seconds. */
function jzSound(x){
 const gap=x.isLine?0.32:0.16,base=48+x.root;
 x.iv.forEach((v,i)=>tone(base+v,i*gap,x.isLine?0.45:1.3,0.14));
 if(!x.isLine)tone(36+x.root,0,1.4,0.1);
 return x.iv.length*gap+(x.isLine?0.05:0.9);
}
function jzPlayAll(card,btn){
 player.stop();player.btn=btn;btn.textContent='■ 停止';btn.classList.add('on');
 const list=LESSONS[jz.open][2];let i=0;
 const next=()=>{if(i>=list.length){player.stop();return;}
  jz.sel=i++;jzDraw(card);player.timer=setTimeout(next,jzSound(jzResolve(list[jz.sel]))*1000);};
 next();
}
/* Shell voicings (root, 3rd, 7th) and rootless voicings. */
function jzVoicings(){
 const key=jzKey(),sounds=[];
 const card=(dots,mutes)=>{const n=sounds.push(dots.map(d=>TUNING[d.s]+d.f))-1;return `<button class="voicing" data-n="${n}">${miniBoard(dots,mutes)}</button>`;};
 const group=(title,cards)=>`<h3>${title}</h3><div class="voicings">${cards.join('')||'<p class="muted">押さえやすい形がありません。</p>'}</div>`;
 const chords=[[2,2,'m7'],[7,5,'7'],[0,1,'maj7']].map(([semi,num,q])=>{const name=degreeName(key,semi,num);return{q,root:notePc(name),label:name+QUAL[q][0]};});
 const shell=(c,str)=>{
  let r=mod(c.root-TUNING[str]);const third=c.q==='m7'?3:4,seventh=c.q==='maj7'?11:10;
  const frets=str===0?[[0,r,'1'],[2,r+seventh-10,c.q==='maj7'?'7':'♭7'],[3,r+third-3,third===3?'♭3':'3']]
   :[[1,r,'1'],[2,r+third-5,third===3?'♭3':'3'],[3,r+seventh-10,c.q==='maj7'?'7':'♭7']];
  if(frets.some(f=>f[1]<0))frets.forEach(f=>f[1]+=12);
  const dots=frets.map(([s,f,text])=>({s,f,text,kind:text==='1'?'root':'tone'}));
  return card(dots,[0,1,2,3,4,5].filter(s=>!dots.some(d=>d.s===s)));
 };
 const rootless={m7:[['♭3','5','♭7','9'],['♭7','9','♭3','5']],'7':[['3','13','♭7','9'],['♭7','9','3','13']],maj7:[['3','5','7','9'],['7','9','3','5']]};
 const less=(c,d)=>{
  const pitches=d.reduce((a,x)=>{let p=DEG_PC[x];while(a.length&&p<=a[a.length-1])p+=12;a.push(p);return a;},[]);
  return [2,1].flatMap(start=>findVoicings(c.root,pitches,start)).filter(v=>v.span<=4).slice(0,2)
   .map(v=>card(v.picked.map(p=>({s:p.s,f:p.f,text:d[p.v],kind:'tone'}))));
 };
 const html=chords.map(c=>group(`${c.label} シェル（6弦ルート・5弦ルート）`,[shell(c,0),shell(c,1)])
  +group(`${c.label} ルートレス`,rootless[c.q].flatMap(d=>less(c,d)))).join('');
 return{html:html+'<p class="muted">図をタップすると鳴ります。</p>',sounds};
}
function jzRender(){
 player.stop();
 $('jzList').innerHTML=LESSONS.map(([title,text,list,kind],n)=>{
  const open=n===jz.open;
  return `<div class="panel lesson" data-n="${n}"><button class="jzhead${open?' on':''}">${n+1}. ${title}</button>`+(open?
   `<div class="jzbody">${text.map(t=>`<p>${t}</p>`).join('')}`+(kind==='voicing'?'<div class="jzvoice"></div>':
   `<div class="chips">${list.map((s,i)=>`<button class="jzstep" data-i="${i}">${jzResolve(s).label}</button>`).join('')}</div><button class="jzplay primary big">▶ 順に聴く</button><div class="jzinfo"></div><div class="jzboard"></div>`)+'</div>':'')+'</div>';
 }).join('');
 if(jz.open<0)return;
 const card=$('jzList').querySelector(`[data-n="${jz.open}"]`);
 if(LESSONS[jz.open][3]==='voicing'){const v=jzVoicings(),el=card.querySelector('.jzvoice');el.innerHTML=v.html;
  el.onclick=e=>{const b=e.target.closest('.voicing');if(b)v.sounds[+b.dataset.n].forEach((m,i)=>tone(m,i*0.05,1.2,0.12));};}
 else jzDraw(card);
}
$('jzKey').innerHTML=KEY_NAMES.map(k=>`<option value="${k}">${k.replace('b','♭')}</option>`).join('');
$('jzKey').onchange=jzRender;$('jzPos').onchange=jzRender;
$('jzList').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const card=b.closest('.lesson');
 if(b.classList.contains('jzhead')){const n=+card.dataset.n;jz.open=jz.open===n?-1:n;jz.sel=0;jzRender();
  $('jzList').querySelector(`[data-n="${n}"]`).scrollIntoView({block:'start'});}
 else if(b.classList.contains('jzstep')){player.stop();jz.sel=+b.dataset.i;jzDraw(card);jzSound(jzResolve(LESSONS[jz.open][2][jz.sel]));}
 else if(b.classList.contains('jzplay')){if(player.btn===b){player.stop();b.textContent='▶ 順に聴く';}else jzPlayAll(card,b);}
};
/* player.stop() relabels buttons as 再生; restore this one's own label. */
const jzStopBase=player.stop;
player.stop=function(){const b=this.btn;jzStopBase.call(this);if(b&&b.classList.contains('jzplay'))b.textContent='▶ 順に聴く';};
const jzViewChange=window.onviewchange;
window.onviewchange=()=>{jzViewChange&&jzViewChange();jzRender();};
jzRender();
