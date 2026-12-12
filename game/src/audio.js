// Tiny WebAudio synth: no audio files, everything is oscillators.
let ctx=null, muted=false;
export function setMuted(m){ muted=m; }
export function isMuted(){ return muted; }
function ac(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(ctx&&ctx.state==='suspended') ctx.resume(); return ctx; }
function tone(f0,f1,dur,type='sine',vol=.16,when=0){
  if(muted) return; const c=ac(); if(!c) return;
  const t=c.currentTime+when, o=c.createOscillator(), g=c.createGain();
  o.type=type; o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+.02);
}
export const sfx={
  click:()=>tone(620,880,.07,'triangle',.08),
  draw:()=>tone(440,660,.09,'triangle',.07),
  play:()=>{ tone(520,780,.12,'triangle',.12); tone(780,1040,.14,'sine',.08,.05); },
  ripe:()=>{ tone(660,990,.16,'sine',.12); tone(990,1320,.2,'sine',.1,.08); },
  rotten:()=>tone(220,110,.3,'sawtooth',.07),
  hit:()=>tone(180,60,.16,'square',.14),
  bigHit:()=>{ tone(140,44,.3,'square',.2); tone(90,40,.4,'sine',.22,.02); },
  block:()=>tone(300,240,.12,'triangle',.12),
  hurt:()=>tone(320,140,.22,'sawtooth',.12),
  gold:()=>{ tone(1180,1180,.07,'square',.06); tone(1560,1560,.12,'square',.06,.06); },
  heal:()=>{ tone(523,523,.14,'sine',.1); tone(659,659,.14,'sine',.1,.1); tone(784,784,.22,'sine',.1,.2); },
  poison:()=>tone(880,440,.26,'sine',.09),
  death:()=>tone(400,50,.6,'sawtooth',.12),
  win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,f,.3,'triangle',.13,i*.13)),
  lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.94,.4,'triangle',.13,i*.18)),
  turn:()=>tone(494,740,.13,'triangle',.09),
};
