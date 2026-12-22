let actx;
function ac(){actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();return actx;}
let quietUntil=0; /* the mic ignores input while the app itself is sounding */
function tone(midi,delay=0,dur=0.8,vol=0.18){
 const c=ac(),t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
 o.type='triangle';o.frequency.value=440*2**((midi-69)/12);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.05);
 quietUntil=Math.max(quietUntil,performance.now()+(delay+dur+.15)*1000);
}
function playChord(root,iv,bass=null){if(bass!==null)tone(36+bass,0,1.3,0.16);iv.forEach((x,i)=>tone(48+root+x,i*0.03,1.1,0.1));}

/* Autocorrelation pitch detection (YIN style). Returns frequency in Hz or 0. */
function detectPitch(buf,rate){
 let rms=0;for(const x of buf)rms+=x*x;if(Math.sqrt(rms/buf.length)<0.012)return 0;
 const max=Math.floor(rate/70),min=Math.floor(rate/1100),n=buf.length-max,d=new Float32Array(max+1);
 let sum=0,best=0;
 for(let tau=1;tau<=max;tau++){let v=0;for(let i=0;i<n;i++){const e=buf[i]-buf[i+tau];v+=e*e;}sum+=v;d[tau]=sum?v*tau/sum:1;}
 for(let tau=Math.max(2,min);tau<max;tau++){if(d[tau]<0.15){while(tau+1<max&&d[tau+1]<d[tau])tau++;best=tau;break;}}
 if(!best)return 0;
 const a=d[best-1],b=d[best],c=d[best+1],den=a-2*b+c;
 return rate/(best+(den?(a-c)/(2*den):0));
}
const mic={stream:null,timer:null,
 async start(onNote){
  this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const c=ac(),an=c.createAnalyser();an.fftSize=4096;c.createMediaStreamSource(this.stream).connect(an);
  const buf=new Float32Array(an.fftSize);let last=-1,count=0,fired=-1;
  this.timer=setInterval(()=>{
   if(performance.now()<quietUntil){count=0;return;}
   an.getFloatTimeDomainData(buf);const f=detectPitch(buf,c.sampleRate);
   if(!f){count=0;last=-1;fired=-1;return;}
   const midi=Math.round(69+12*Math.log2(f/440));
   count=midi===last?count+1:1;last=midi;
   if(count===3&&midi!==fired){fired=midi;onNote(midi);}
  },60);
 },
 stop(){clearInterval(this.timer);this.stream&&this.stream.getTracks().forEach(t=>t.stop());this.stream=null;}
};
