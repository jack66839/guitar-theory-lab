const $=id=>document.getElementById(id);
const load=(k,d)=>{try{const v=localStorage.getItem('gtl.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}};
const save=(k,v)=>{try{localStorage.setItem('gtl.'+k,JSON.stringify(v));}catch(e){}};
const view={vertical:load('vertical',true),lefty:load('lefty',false)};

/* Neon SVG fretboard. dots: [{s,f,text,kind}]  kind: root|tone|ok|ng */
function drawBoard(el,dots,{maxFret=12,onTap=null}={}){
 const v=view.vertical, W=v?360:720, H=v?36+(maxFret+1)*40:236;
 const sPos=s=>{ /* string 0 = low E */
  if(v){const i=view.lefty?5-s:s;return 52+i*56;}
  return 30+(5-s)*36;};
 const cell=v?40:(W-40)/(maxFret+1);
 const fPos=f=>{let p=(v?34:36)+f*cell+cell/2; if(!v&&view.lefty)p=W+(-p+36); return p;};
 const nut=(v?34:36)+cell, end=(v?34:36)+(maxFret+1)*cell;
 const flip=p=>(!v&&view.lefty)?W+36-p:p;
 const line=(a,b,c,d,cls)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="${cls}"/>`;
 const txt=(x,y,t,cls)=>`<text x="${x}" y="${y}" class="${cls}">${t}</text>`;
 let h='';
 for(let f=1;f<=maxFret+1;f++){const p=flip((v?34:36)+f*cell);h+=v?line(sPos(0),p,sPos(5),p,f===1?'nut':'fretline'):line(p,sPos(5),p,sPos(0),f===1?'nut':'fretline');}
 for(let s=0;s<6;s++){h+=v?line(sPos(s),nut,sPos(s),end,'string s'+s):line(flip(nut),sPos(s),flip(end),sPos(s),'string s'+s);
  h+=v?txt(sPos(s),16,STRINGS[s],'label'):txt(view.lefty?W-12:12,sPos(s)+4,STRINGS[s],'label');}
 for(const f of [3,5,7,9,12])if(f<=maxFret)h+=v?txt(14,fPos(f)+4,f,'label'):txt(fPos(f),H-4,f,'label');
 for(const d of dots){if(d.f>maxFret)continue;const x=v?sPos(d.s):fPos(d.f),y=v?fPos(d.f):sPos(d.s);
  h+=`<g class="dot ${d.kind}"><circle cx="${x}" cy="${y}" r="${v?16:15}"/><text x="${x}" y="${y+4}">${d.text??''}</text></g>`;}
 if(onTap)for(let s=0;s<6;s++)for(let f=0;f<=maxFret;f++){const x=v?sPos(s):fPos(f),y=v?fPos(f):sPos(s),w=v?56:cell,hh=v?cell:36;h+=`<rect class="hit" data-s="${s}" data-f="${f}" x="${x-w/2}" y="${y-hh/2}" width="${w}" height="${hh}"/>`;}
 el.innerHTML=`<div class="boardwrap ${v?'vert':'horiz'}"><svg viewBox="0 0 ${W} ${H}">${h}</svg></div>`;
 if(!v&&view.lefty)requestAnimationFrame(()=>{const w=el.firstElementChild;if(w)w.scrollLeft=w.scrollWidth;});
 if(onTap)el.querySelector('svg').onclick=e=>{const t=e.target.closest('.hit');if(t)onTap(+t.dataset.s,+t.dataset.f);};
}
function toneDots(root,iv,labels,maxFret=12){
 const dots=[];for(let s=0;s<6;s++)for(let f=0;f<=maxFret;f++){const i=iv.map(mod).indexOf(mod(TUNING[s]+f-root));if(i>=0)dots.push({s,f,text:labels[i],kind:i===0&&iv[0]===0?'root':'tone'});}return dots;
}
function chips(el,items,selected,onChange,{single=false}={}){
 const render=()=>{el.innerHTML=items.map(([v,t])=>`<button data-v="${v}" class="${selected.has(String(v))?'on':''}">${t}</button>`).join('');};
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.v;
  if(single){selected.clear();selected.add(k);}else if(selected.has(k)){if(selected.size>1)selected.delete(k);}else selected.add(k);
  render();onChange&&onChange(k);};
 render();return render;
}
function seg(el,onChange){el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));onChange(b.dataset.v);};}
const toneCards=(notes,degs)=>notes.map((n,i)=>`<span><b>${n}</b><i>${degs[i]}</i></span>`).join('');

/* Small diagram showing only the frets around one voicing. */
function miniBoard(dots,mutes=[]){
 const frets=dots.map(d=>d.f),max=Math.max(...frets),min=Math.min(...frets);
 const from=max<=4?0:min,rows=Math.max(4,max-(from||1)+1),v=view.vertical;
 const sp=24,cell=30,open=22;
 const along=f=>open+(f===0?-11:(f-(from||1)+.5)*cell);
 const across=s=>v?14+(view.lefty?5-s:s)*sp:14+(5-s)*sp;
 const flip=(p,len)=>!v&&view.lefty?len-p:p;
 const len=open+rows*cell+4, side=28+5*sp;
 const W=v?side+20:len+4, H=v?len+4:side+18;
 const xy=(a,c)=>v?[c,a]:[flip(a,len),c];
 const line=(p,q,cls)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="${cls}"/>`;
 let h='';
 for(let i=0;i<=rows;i++)h+=line(xy(open+i*cell,across(0)),xy(open+i*cell,across(5)),i===0&&!from?'nut':'fretline');
 for(let s=0;s<6;s++)h+=line(xy(open,across(s)),xy(open+rows*cell,across(s)),'string s'+s);
 const first=from||1,[tx,ty]=v?[side+8,along(first)+4]:[flip(along(first),len),side+12];
 h+=`<text x="${tx}" y="${ty}">${first}F</text>`;
 for(const d of dots){const [x,y]=xy(along(d.f),across(d.s));h+=`<g class="dot ${d.kind}"><circle cx="${x}" cy="${y}" r="10"/><text x="${x}" y="${y+4}">${d.text}</text></g>`;}
 for(const s of mutes){const [x,y]=xy(along(0),across(s));h+=`<text x="${x}" y="${y+4}">×</text>`;}
 return `<svg viewBox="0 0 ${W} ${H}">${h}</svg>`;
}
