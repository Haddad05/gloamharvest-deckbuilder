// GLOAMHARVEST — a ripening roguelike deckbuilder.
// Signature mechanic: your hand NEVER discards. Cards held ripen each dawn:
//   🌱 FRESH ×1  →  🍑 RIPE ×1.6  →  🍄 ROTTEN ×2.4 (bites you, exhausts)
//   → hold one dawn too long and it COMPOSTS away.
// 3 gardeners · 48 cards · 19 foes (14 + 3 elites + 2 bosses) · 14 relics ·
// 6 preserves · 8 events · 12 feats · 15-floor branching orchard in 3 acts.
import { HEROES, CARDS, CARD, FOES, FOE, RELICS, RELIC, POTIONS, POTION, EVENTS, FEATS, BIOMES } from './data.js';
import { background, cardArt, sprite } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $=s=>document.querySelector(s);
const params=new URLSearchParams(location.search);
const SHOT=params.get('shot'), AUTOTEST=params.has('autotest');
let seed=parseInt(params.get('seed')||'0')||((Math.random()*1e9)|0);
function rnd(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
const ri=(a,b)=>a+((rnd()*(b-a+1))|0);
const pick=a=>a[(rnd()*a.length)|0];
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=(rnd()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

let G=null, B=null, selected=-1, lock=false;
const STAGE=[{n:'🌱 FRESH',cls:'rb-fresh',mult:1},{n:'🍑 RIPE ×1.6',cls:'rb-ripe',mult:1.6},{n:'🍄 ROTTEN ×2.4',cls:'rb-rotten',mult:2.4}];

function fit(){ const s=Math.min(innerWidth/1280,innerHeight/720);
  $('#stage').style.transform=`translate(${(innerWidth-1280*s)/2}px,${(innerHeight-720*s)/2}px) scale(${s})`; }
addEventListener('resize',fit);

function toast(msg,ms=2400){ const t=$('#toast'); t.innerHTML=msg; t.classList.add('show');
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),ms); }
function log(msg){ $('#battleLog').innerHTML=msg; }
function banner(msg){ const b=$('#turnBanner'); b.textContent=msg; b.classList.add('show');
  setTimeout(()=>b.classList.remove('show'),950); }
function feat(id){ if(!G||G.feats.has(id)) return; G.feats.add(id);
  const f=FEATS.find(x=>x.id===id); if(f&&!AUTOTEST) toast(`🏅 Feat unlocked: ${f.icon} <b>${f.name}</b> — ${f.text}`); }
function hasRelic(id){ return G.relics.includes(id); }

/* ================= run setup ================= */
function newRun(heroId){
  const h=HEROES.find(x=>x.id===heroId);
  G={ hero:h, hp:h.hp, maxhp:h.hp, gold:h.gold,
      deck:h.deck.map(id=>({id,up:0})), relics:[], potions:[null,null,null],
      floor:-1, node:null, map:genMap(), feats:new Set(),
      stats:{kills:0,battles:0,cardsPlayed:0,ripePlayed:0,rottenPlayed:0,composted:0,biggest:0,goldEarned:0},
      over:false };
  if(heroId==='bram') G.potions[0]='honey';
  setBg(0); showMap();
  toast(`🌙 ${h.name}, ${h.role.toLowerCase()} — climb 15 floors to the Mother of Rot.`);
}
function genMap(){
  const floors=[];
  for(let f=0;f<15;f++){
    const n=(f===7||f===14)?1:ri(3,4), nodes=[];
    for(let i=0;i<n;i++){
      let type='battle';
      if(f===7||f===14) type='boss';
      else if(f===0) type='battle';
      else if(f===6||f===12) type=pick(['rest','rest','shop','event']);
      else { const r=rnd();
        type = r<.42?'battle' : r<.56?'event' : r<.68?'shop' : r<.78?'rest' : r<.88?(f>=3?'elite':'battle') : 'treasure'; }
      nodes.push({id:`${f}-${i}`,floor:f,col:i,cols:n,type,done:false,next:[]});
    }
    floors.push(nodes);
  }
  for(let f=0;f<14;f++) for(const node of floors[f]){
    const nxt=floors[f+1], x=node.col/(node.cols-1||1);
    const sorted=[...nxt].sort((a,b)=>Math.abs(a.col/(a.cols-1||1)-x)-Math.abs(b.col/(b.cols-1||1)-x));
    node.next=[sorted[0].id]; if(sorted[1]&&rnd()<.55) node.next.push(sorted[1].id);
  }
  // guarantee every node reachable-ish: link orphans from nearest below
  for(let f=1;f<15;f++) for(const node of floors[f])
    if(!floors[f-1].some(p=>p.next.includes(node.id))){
      const x=node.col/(node.cols-1||1);
      const near=[...floors[f-1]].sort((a,b)=>Math.abs(a.col/(a.cols-1||1)-x)-Math.abs(b.col/(b.cols-1||1)-x))[0];
      near.next.push(node.id);
    }
  return floors;
}
function biomeOf(floor){ return BIOMES[floor<5?0:floor<10?1:2]; }
function setBg(floor){ $('#bg').innerHTML=background(biomeOf(Math.max(0,floor)),3+(floor<5?0:floor<10?5:9));
  document.querySelectorAll('.firefly').forEach(e=>e.remove());
  for(let i=0;i<16;i++){ const d=document.createElement('div'); d.className='firefly';
    d.style.left=(rnd()*1240)+'px'; d.style.top=(300+rnd()*340)+'px';
    d.style.animationDuration=(6+rnd()*8)+'s'; d.style.animationDelay=(-rnd()*8)+'s';
    $('#stage').appendChild(d); } }

function renderHud(){
  if(!G){ $('#hud').innerHTML=`<span class="brand">🍑 GLOAMHARVEST</span>
    <span class="hudchip">48 cards · 19 foes · 14 relics · 15 floors</span>
    <div id="relicbar"></div>`; return; }
  $('#hud').innerHTML=`
   <span class="brand">🍑 GLOAMHARVEST</span>
   <span class="hudchip"><span class="ic">❤️</span>${G.hp}/${G.maxhp}
     <span id="hudHpBar"><span id="hudHpFill" style="display:block;width:${clamp(G.hp/G.maxhp*100,0,100)}%"></span></span></span>
   <span class="hudchip"><span class="ic">🪙</span>${G.gold}</span>
   <span class="hudchip"><span class="ic">🌳</span>Floor ${Math.max(0,G.floor)+1}/15</span>
   <span class="hudchip"><span class="ic">🃏</span>${G.deck.length} cards</span>
   <div id="relicbar">
     ${G.relics.map(id=>`<div class="relic" title="${RELIC[id].name} — ${RELIC[id].text}">${RELIC[id].icon}</div>`).join('')}
     ${G.potions.map((p,i)=>p?`<div class="potion" data-potion="${i}" title="${POTION[p].name} — ${POTION[p].text} (click to use)">${POTION[p].icon}</div>`
                              :`<div class="potion empty" title="Empty preserve slot">🫙</div>`).join('')}
     <button class="hudbtn" id="hudDeck">🃏 Deck (D)</button>
     <button class="hudbtn" id="hudMute">${isMuted()?'🔇':'🔊'}</button>
   </div>`;
  $('#hudDeck').onclick=()=>toggleDeck();
  $('#hudMute').onclick=()=>{ setMuted(!isMuted()); renderHud(); };
  document.querySelectorAll('[data-potion]').forEach(el=>el.onclick=()=>usePotion(+el.dataset.potion));
}
function showScreen(name){
  for(const s of ['menu','map','battle']) $('#scr-'+s).classList.toggle('on',s===name);
  $('#overlay').classList.remove('on'); renderHud();
}

/* ================= menu ================= */
function showMenu(){
  G=null; B=null; setBg(0); showScreen('menu');
  $('#heroRow').innerHTML=HEROES.map(h=>`
    <div class="heroCard panel" data-hero="${h.id}">
      <div class="art">${sprite(h.art)}</div>
      <h3>${h.name}</h3><div class="role">${h.role}</div>
      <p><b style="color:var(--gold)">${h.passive}</b><br>${h.blurb}</p>
      <div class="stats">❤️ ${h.hp} HP · 🪙 ${h.gold} gold · 🃏 ${h.deck.length}-card deck</div>
    </div>`).join('');
  document.querySelectorAll('[data-hero]').forEach(el=>el.onclick=()=>{ sfx.play(); newRun(el.dataset.hero); });
}

/* ================= map ================= */
const NODE_ICON={battle:['⚔️','BATTLE'],elite:['👑','ELITE'],boss:['🌕','BOSS'],event:['❓','EVENT'],
  shop:['🛒','SHOP'],rest:['🔥','REST'],treasure:['🎁','CHEST']};
function availNodes(){
  if(!G.node) return G.map[0];
  const cur=G.map.flat().find(n=>n.id===G.node);
  return G.map.flat().filter(n=>cur.next.includes(n.id));
}
function showMap(){
  B=null; showScreen('map');
  const floor=Math.max(0,G.floor), biome=biomeOf(G.floor+1);
  $('#mapSide').innerHTML=`<h2>${G.hero.name}'s Climb</h2><div class="biome">${biome.name}</div>
    <p>Choose a glowing path. Every route ends at the <b style="color:var(--gold)">🌕 Mother of Rot</b> on floor 15 —
    the Harvest King guards floor 8.</p>
    <p style="margin-top:10px">❤️ ${G.hp}/${G.maxhp} · 🪙 ${G.gold} gold<br>🃏 ${G.deck.length} cards · ${G.relics.length} relics · 🏅 ${G.feats.size}/12 feats</p>
    <div class="legend">${Object.values(NODE_ICON).map(([i,t])=>`${i} ${t}`).join('<br>')}</div>`;
  const W=880,H=628, avail=new Set(availNodes().map(n=>n.id));
  const pos=n=>({x:70+(n.floor/14)*(W-140), y:H/2+((n.col-(n.cols-1)/2)*128)});
  let edges='';
  for(const fl of G.map) for(const n of fl) for(const nid of n.next){
    const m=G.map.flat().find(x=>x.id===nid), a=pos(n), b=pos(m);
    const hot=avail.has(nid)&&n.id===G.node;
    edges+=`<path d="M${a.x} ${a.y} Q${(a.x+b.x)/2} ${(a.y+b.y)/2} ${b.x} ${b.y}" fill="none"
      stroke="${hot?'#f2c14e':'#6b5496'}" stroke-width="${hot?4:2.4}" stroke-dasharray="${hot?'':'7 7'}" opacity="${hot?1:.65}"/>`;
  }
  $('#mapScroll').innerHTML=`<svg id="mapSvg" viewBox="0 0 ${W} ${H}">${edges}
    <text x="${W-18}" y="40" text-anchor="end" font-size="16" font-weight="900" fill="#f2c14e">🌕 FLOOR 15 · MOTHER OF ROT</text></svg>`+
    G.map.flat().map(n=>{ const p=pos(n), [ic,t]=NODE_ICON[n.type];
      const cls=['mapnode',n.type==='boss'?'boss':'',n.type==='elite'?'elite':'',
        n.done?'done':avail.has(n.id)?'avail':'locked'].join(' ');
      return `<div class="${cls}" data-node="${n.id}" title="Floor ${n.floor+1} · ${t}"
        style="left:${p.x/W*100}%;top:${p.y/H*100}%">${n.done?'✓':ic}<small>${t} ${n.floor+1}</small></div>`; }).join('');
  document.querySelectorAll('.mapnode.avail').forEach(el=>el.onclick=()=>enterNode(el.dataset.node));
}
function enterNode(id){
  const node=G.map.flat().find(n=>n.id===id);
  G.node=id; G.floor=node.floor; setBg(node.floor); sfx.click();
  if(node.type==='battle'||node.type==='elite'||node.type==='boss') startBattle(node);
  else if(node.type==='event') showEvent();
  else if(node.type==='shop') showShop();
  else if(node.type==='rest') showRest();
  else if(node.type==='treasure') showTreasure();
}
function finishNode(){ const n=G.map.flat().find(x=>x.id===G.node); if(n) n.done=true; showMap(); }

/* ================= battle ================= */
function foePool(floor){
  const normal=FOES.filter(f=>!f.elite&&!f.boss);
  const tier=floor<5?normal.slice(0,8):floor<10?normal.slice(3,12):normal.slice(6,14);
  return tier;
}
function makeFoe(defId,floor){
  const d=FOE[defId], scale=1+floor*.03;
  const hp=Math.round(d.hp*scale*(0.92+rnd()*.16));
  return {def:d,hp,maxhp:hp,block:0,poison:0,weak:0,vuln:0,str:0,moveIdx:ri(0,d.moves.length-1),
          dmgBonus:Math.floor(floor/8)};
}
function startBattle(node){
  const floor=node.floor; let foes=[];
  if(node.type==='boss') foes=[makeFoe(floor>=14?'mother':'king',floor)];
  else if(node.type==='elite'){ foes=[makeFoe(pick(['stag','queen','bear']),floor)];
    if(floor>=9&&rnd()<.6) foes.push(makeFoe(pick(foePool(floor)).id,floor)); }
  else { const count=floor<3?ri(1,2):floor<8?(rnd()<.3?3:ri(1,2)):ri(2,3);
    for(let i=0;i<count;i++) foes.push(makeFoe(pick(foePool(floor)).id,floor)); }
  B={ foes, node, turn:1, energy:3, maxEnergy:3, block:0, str:0, dex:0, thorns:0, regen:0,
      hand:[], draw:shuffle(G.deck.map(c=>({...c,stage:0}))), discard:[], exhaust:[],
      composted:0, nextEnergy:0, fastRipen:0, firstPlayed:false, hpAtStart:G.hp, over:false };
  if(hasRelic('lantern2')) B.energy=B.maxEnergy=4;
  if(G.hero.id==='bram') B.block=8;
  if(hasRelic('thorncrown')) B.thorns=2;
  if(hasRelic('bell')) foes.forEach(f=>f.weak+=1);
  drawCards(5);
  if(hasRelic('seedpouch')){ addToHand('sprout',0); addToHand('sprout',0); }
  if(hasRelic('moonstone')) B.hand.forEach(c=>c.stage=Math.min(2,c.stage+1));
  selected=-1; showScreen('battle'); renderBattle();
  banner(node.type==='boss'?'🌕 BOSS':node.type==='elite'?'👑 ELITE':'⚔️ BATTLE');
  log(`<b>${foes.map(f=>f.def.name).join(' + ')}</b> — hold cards to ripen them: 🌱×1 → 🍑×1.6 → 🍄×2.4`);
  sfx.turn();
}
function addToHand(id,stage){ if(B.hand.length<9) B.hand.push({id,up:0,stage}); }
function drawCards(n){
  for(let i=0;i<n;i++){
    if(B.hand.length>=9) break;
    if(!B.draw.length){ if(!B.discard.length) break;
      B.draw=shuffle(B.discard); B.discard=[]; B.draw.forEach(c=>c.stage=0); }
    B.hand.push(B.draw.pop());
  }
}
function cardMult(inst){
  let stage=inst.stage;
  if(G.hero.id==='wren'&&B&&!B.firstPlayed&&stage===0) stage=1; // First Light
  let m=STAGE[stage].mult*(inst.up?1.3:1);
  if(stage>0&&hasRelic('ripeamulet')) m*=1.15;
  return m;
}
function cardText(inst){
  const c=CARD[inst.id], m=cardMult(inst);
  return c.text.replace(/\{(\w+)\}/g,(_,k)=>Math.round((c.fx[k]||0)*m));
}
function needsTarget(c){ return !c.fx.aoe && (c.fx.dmg||c.fx.poison||c.fx.weak||c.fx.vuln||c.fx.doublePoison); }
function livingFoes(){ return B.foes.filter(f=>f.hp>0); }

function renderBattle(){
  if(!B) return;
  const arena=$('#arena');
  const heroX=252, foeXs=B.foes.length===1?[940]:B.foes.length===2?[800,1060]:[700,930,1130];
  arena.innerHTML=`
   <div class="fighter" id="heroFig" style="left:${heroX-110}px;width:220px">
     <div class="sprite">${sprite(G.hero.art,true)}</div><div class="shadow"></div>
     <div class="nameplate"><div class="nm">${G.hero.name} · ${G.hero.role.split(' ').slice(1).join(' ')}</div>
       <div class="hpbar"><div class="hpfill" style="width:${clamp(G.hp/G.maxhp*100,0,100)}%"></div>
       <div class="hptext">❤️ ${G.hp}/${G.maxhp}</div></div>
       ${B.block?`<div class="blockbadge">🛡️ ${B.block} Block</div>`:''}
       <div class="statusrow">${statusChips({str:B.str,dex:B.dex,thorns:B.thorns,regen:B.regen})}</div>
     </div>
   </div>`+
   B.foes.map((f,i)=>{ const [kind,val]=f.def.moves[f.moveIdx%f.def.moves.length];
     return `<div class="fighter ${f.hp<=0?'dead':''} ${selected>=0&&f.hp>0?'targetable':''}"
        id="foeFig${i}" data-foe="${i}" style="left:${foeXs[i]-105}px;width:210px">
       ${f.hp>0?`<div class="intent ${kind==='buff'?'buff':kind==='block'?'block':''}"><small>INTENT</small>${intentText(f)}</div>`:''}
       <div class="sprite">${sprite(f.def.art,!!f.def.boss)}</div><div class="shadow"></div>
       <div class="nameplate"><div class="nm">${f.def.elite||f.def.boss?'<span class="elite">'+f.def.name+'</span>':f.def.name}</div>
         <div class="hpbar"><div class="hpfill" style="width:${clamp(f.hp/f.maxhp*100,0,100)}%"></div>
         <div class="hptext">❤️ ${Math.max(0,f.hp)}/${f.maxhp}</div></div>
         ${f.block?`<div class="blockbadge">🛡️ ${f.block}</div>`:''}
         <div class="statusrow">${statusChips(f)}</div>
       </div></div>`; }).join('');
  document.querySelectorAll('[data-foe]').forEach(el=>el.onclick=()=>{
    if(selected>=0) playCard(selected,+el.dataset.foe); });
  // energy orbs (fruit)
  $('#energyOrbs').innerHTML=Array.from({length:B.maxEnergy},(_,i)=>
    `<div class="orb ${i<B.energy?'':'spent'}"></div>`).join('');
  $('#energyLabel').innerHTML=`⚡ ENERGY ${B.energy}/${B.maxEnergy}<br><span style="font-size:11px;color:#d8c9f2">TURN ${B.turn} · ripens at dawn</span>`;
  $('#drawPile').querySelector('.n').textContent=B.draw.length;
  $('#discardPile').querySelector('.n').textContent=B.discard.length;
  $('#exhaustPile').querySelector('.n').textContent=B.exhaust.length;
  renderHand(); renderHud();
}
function statusChips(o){
  const chips=[];
  if(o.poison) chips.push(`<span class="stchip st-poison">🧪 Poison ${o.poison}</span>`);
  if(o.weak) chips.push(`<span class="stchip st-weak">🌫️ Weak ${o.weak}</span>`);
  if(o.vuln) chips.push(`<span class="stchip st-vuln">💔 Vuln ${o.vuln}</span>`);
  if(o.str) chips.push(`<span class="stchip st-str">💪 Str ${o.str>0?'+':''}${o.str}</span>`);
  if(o.dex) chips.push(`<span class="stchip st-str">🍃 Dex +${o.dex}</span>`);
  if(o.thorns) chips.push(`<span class="stchip st-poison">🌵 Thorns ${o.thorns}</span>`);
  if(o.regen) chips.push(`<span class="stchip st-poison">🌸 Regen ${o.regen}</span>`);
  return chips.join('');
}
function intentText(f){
  const [kind,val]=f.def.moves[f.moveIdx%f.def.moves.length];
  const atk=v=>Math.max(0,Math.floor((v+f.dmgBonus+f.str)*(f.weak?0.75:1)));
  switch(kind){
    case 'atk': return `⚔️ Attack ${atk(val)}`;
    case 'atk2': return `⚔️ Attack ${atk(val)}×2`;
    case 'block': return `🛡️ Defend ${val}`;
    case 'buff': return `💪 +${val} Strength`;
    case 'debuff': return `🌫️ Weaken you`;
    case 'poison': return `🧪 Poison ${val}`;
    case 'steal': return `🪙 Steal ${val} gold`;
    case 'charge': return `💢 CHARGING…`;
  } return kind;
}
function cardHTML(inst,i,inHand=true){
  const c=CARD[inst.id], stage=inst.stage??0;
  const playable=!inHand||(B&&c.cost<=B.energy);
  const fan=inHand&&B?`transform:rotate(${(i-(B.hand.length-1)/2)*4.2}deg) translateY(${Math.abs(i-(B.hand.length-1)/2)*7}px);z-index:${10+i}`:'';
  const left=inHand&&B?`left:calc(50% + ${(i-(B.hand.length-1)/2)*128}px - 79px);`:'';
  return `<div class="${inHand?'card':'bigcard'} rarity-${c.rarity} ${stage===1?'ripe':stage===2?'rotten':''}
      ${playable?'':'unplayable'} ${i===selected?'selected':''}" data-card="${i}" style="${left}${fan}"
      title="${c.name} — ${c.rarity} ${c.type}">
    <div class="cost">${c.cost}</div>
    ${inHand?`<div class="ripebadge ${STAGE[stage].cls}">${STAGE[stage].n}</div>`:''}
    <div class="cname">${c.name}${inst.up?' <span class="upg">+</span>':''}</div>
    <div class="cart">${cardArt(c)}</div>
    <div class="ctype">${c.type.toUpperCase()} · ${c.rarity.toUpperCase()}</div>
    <div class="ctext">${inHand?cardText(inst):c.text.replace(/\{(\w+)\}/g,(_,k)=>Math.round((c.fx[k]||0)*(inst.up?1.3:1)))}</div>
    ${inHand?`<div class="keyhint">${i+1}</div>`:''}
  </div>`;
}
function renderHand(){
  $('#hand').innerHTML=B.hand.map((inst,i)=>cardHTML(inst,i)).join('');
  document.querySelectorAll('#hand .card').forEach(el=>el.onclick=()=>clickCard(+el.dataset.card));
}
function clickCard(i){
  if(lock||!B||B.over) return;
  const inst=B.hand[i], c=CARD[inst.id];
  if(c.cost>B.energy){ toast(`⚡ Not enough energy for ${c.name} (cost ${c.cost}).`); return; }
  if(needsTarget(c)&&livingFoes().length>1){
    selected=(selected===i?-1:i); sfx.click();
    log(selected>=0?`🎯 Choose a target for <b>${c.name}</b> (${STAGE[inst.stage].n})`:'');
    renderBattle(); return;
  }
  playCard(i,B.foes.findIndex(f=>f.hp>0));
}
function dmgNum(x,y,text,color='#ffd76a',size=36){
  if(AUTOTEST) return;
  const d=document.createElement('div'); d.className='dmgnum'; d.textContent=text;
  d.style.left=x+'px'; d.style.top=y+'px'; d.style.color=color; d.style.fontSize=size+'px';
  $('#stage').appendChild(d); setTimeout(()=>d.remove(),1080);
}
function particles(x,y,color,n=14){
  if(AUTOTEST) return;
  for(let i=0;i<n;i++){ const p=document.createElement('div'); p.className='particle';
    const s=4+rnd()*7; p.style.cssText=`left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${color}`;
    $('#stage').appendChild(p);
    const a=rnd()*Math.PI*2, v=40+rnd()*110;
    p.animate([{transform:'translate(0,0)',opacity:1},
      {transform:`translate(${Math.cos(a)*v}px,${Math.sin(a)*v-46}px)`,opacity:0}],
      {duration:560+rnd()*420,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>p.remove(); }
}
function foeXY(i){ const xs=B.foes.length===1?[940]:B.foes.length===2?[800,1060]:[700,930,1130];
  return {x:xs[i],y:250}; }

function hurtFoe(f,amount,srcCard){
  let dmg=amount;
  if(f.vuln>0) dmg=Math.floor(dmg*1.5);
  const blocked=Math.min(f.block,dmg); f.block-=blocked; dmg-=blocked;
  f.hp-=dmg;
  const i=B.foes.indexOf(f), {x,y}=foeXY(i);
  dmgNum(x-24,y-40,blocked&&!dmg?'🛡️ BLOCKED':'-'+dmg,dmg>=20?'#ff5c5c':'#ffd76a',dmg>=20?46:36);
  particles(x,y+40,dmg>0?'#e5484d':'#9fd0f0',dmg>0?16:8);
  const el=document.getElementById('foeFig'+i);
  if(el){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  if(srcCard){ G.stats.biggest=Math.max(G.stats.biggest,dmg); if(dmg>=40) feat('big'); }
  if(f.hp<=0&&!f.counted){ f.counted=true; G.stats.kills++; sfx.death();
    particles(x,y+60,'#f2c14e',26); log(`💀 <b>${f.def.name}</b> is compost now.`); }
  return dmg;
}
function hurtHero(amount,ignoreBlock=false){
  let dmg=amount;
  if(!ignoreBlock){ const blocked=Math.min(B?B.block:0,dmg); if(B)B.block-=blocked; dmg-=blocked; }
  G.hp-=dmg;
  if(dmg>0){ dmgNum(228,196,'-'+dmg,'#ff8a96',38); particles(252,276,'#e5484d',14); sfx.hurt();
    const el=$('#heroFig'); if(el){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); } }
  else if(amount>0){ dmgNum(218,196,'🛡️ BLOCKED','#9fd0f0',26); sfx.block(); }
  if(G.hp<=0){ G.hp=0; }
  return dmg;
}
function playCard(i,targetIdx){
  if(lock||!B||B.over) return;
  const inst=B.hand[i]; if(!inst) return;
  const c=CARD[inst.id];
  if(c.cost>B.energy) return;
  selected=-1;
  const m=cardMult(inst), stage=inst.stage, ripe=stage>=1;
  B.energy-=c.cost; B.firstPlayed=true;
  B.hand.splice(i,1);
  G.stats.cardsPlayed++;
  if(stage===1){ G.stats.ripePlayed++; feat('ripe'); sfx.ripe(); }
  if(stage===2){ G.stats.rottenPlayed++; feat('rotten'); sfx.rotten();
    const bite=G.hero.id==='pell'?0:Math.max(0,3-(hasRelic('gloves')?1:0));
    if(bite){ hurtHero(bite,true); log(`🍄 <b>${c.name}</b> was ROTTEN — it bites you for ${bite}, then exhausts.`); } }
  else sfx.play();
  const fx=c.fx, val=k=>Math.round((fx[k]||0)*m);
  const targets=fx.aoe?livingFoes():[B.foes[targetIdx]].filter(f=>f&&f.hp>0);
  const heroEl=$('#heroFig'); if(heroEl){ heroEl.classList.remove('lunge'); void heroEl.offsetWidth; heroEl.classList.add('lunge'); }
  let killed=false;
  if(fx.dmg){ const hits=fx.hits||1;
    for(const f of targets) for(let h=0;h<hits;h++){
      const before=f.hp;
      hurtFoe(f,val('dmg')+B.str+(hasRelic('shears')?1:0)+(ripe&&fx.ripeDmg?Math.round(fx.ripeDmg*m):0),true);
      if(before>0&&f.hp<=0) killed=true;
    }
    if(val('dmg')>=14) sfx.bigHit(); else sfx.hit();
  }
  for(const f of targets){
    if(fx.poison){ f.poison+=val('poison'); if(f.poison>=20) feat('poison'); sfx.poison();
      const {x,y}=foeXY(B.foes.indexOf(f)); dmgNum(x-30,y-84,`🧪 +${val('poison')}`,'#a8e063',27); }
    if(fx.doublePoison) f.poison*=2;
    if(fx.weak) f.weak+=fx.weak;
    if(fx.vuln) f.vuln+=fx.vuln;
    if(fx.foeStr) f.str+=fx.foeStr;
  }
  if(fx.block){ B.block+=val('block')+B.dex; sfx.block(); dmgNum(214,238,`🛡️ +${val('block')+B.dex}`,'#9fd0f0',27); }
  if(fx.heal){ G.hp=clamp(G.hp+val('heal'),0,G.maxhp); sfx.heal(); dmgNum(228,182,`💚 +${val('heal')}`,'#8fd14f',29); }
  if(fx.maxhp){ G.maxhp+=fx.maxhp; G.hp+=fx.maxhp; }
  if(fx.str) B.str+=fx.str;
  if(fx.dex) B.dex+=fx.dex;
  if(fx.thorns) B.thorns+=fx.thorns;
  if(fx.regen) B.regen+=fx.regen;
  if(fx.fastRipen) B.fastRipen=1;
  if(fx.energy) B.energy+=fx.energy;
  if(fx.nextEnergy) B.nextEnergy+=fx.nextEnergy;
  if(fx.gold){ G.gold+=val('gold'); sfx.gold(); if(G.gold>=250) feat('rich'); }
  if(fx.seed) for(let s=0;s<fx.seed;s++) addToHand('sprout',fx.seedRipe?1:0);
  if(fx.ripenAll){ B.hand.forEach(h=>h.stage=Math.min(2,h.stage+1)); sfx.ripe();
    log('⏩ <b>Quick Ripen!</b> Your whole hand ages a stage.'); }
  if(fx.cleanse){ /* hero debuffs are foe-side in this orchard; heal already applied */ }
  let draws=(fx.draw||0)+(ripe&&fx.ripeDraw?fx.ripeDraw:0);
  if(fx.compost) draws+=Math.min(3,B.composted);
  if(ripe&&fx.ripeEnergy) B.energy+=fx.ripeEnergy;
  if(fx.killBonus&&killed){ B.energy+=2; draws+=2; toast('💀 <b>Gloam Reaper</b> harvests: +2 Energy, draw 2.'); }
  if(draws){ drawCards(draws); sfx.draw(); }
  if(fx.exhaust||stage===2) B.exhaust.push(inst); else B.discard.push({...inst,stage:0});
  log(`${c.icon} <b>${c.name}${inst.up?'+':''}</b> ${stage?`(${STAGE[stage].n})`:''} played.`);
  renderBattle();
  checkBattleEnd();
}
function endTurn(){
  if(lock||!B||B.over) return;
  selected=-1; lock=true;
  // poison ticks on foes
  for(const f of livingFoes()) if(f.poison>0){ f.hp-=f.poison;
    const {x,y}=foeXY(B.foes.indexOf(f)); dmgNum(x-26,y-70,`🧪 -${f.poison}`,'#a8e063',30);
    f.poison=Math.max(0,f.poison-1);
    if(f.hp<=0&&!f.counted){ f.counted=true; G.stats.kills++; } }
  renderBattle();
  if(checkBattleEnd()){ lock=false; return; }
  const step=()=>{
    for(const f of livingFoes()){
      const [kind,val]=f.def.moves[f.moveIdx%f.def.moves.length];
      const el=document.getElementById('foeFig'+B.foes.indexOf(f));
      if(el){ el.classList.remove('lungeL'); void el.offsetWidth; el.classList.add('lungeL'); }
      const atk=v=>Math.max(0,Math.floor((v+f.dmgBonus+f.str)*(f.weak>0?0.75:1)));
      if(kind==='atk'||kind==='atk2'){ const hits=kind==='atk2'?2:1;
        for(let h=0;h<hits;h++){ hurtHero(atk(val));
          if(B.thorns&&f.hp>0){ f.hp-=B.thorns; if(f.hp<=0&&!f.counted){f.counted=true;G.stats.kills++;} } }
        log(`⚔️ <b>${f.def.name}</b> hits you for ${atk(val)}${hits>1?' ×2':''}.`);
      }
      else if(kind==='block'){ f.block+=val; log(`🛡️ <b>${f.def.name}</b> defends (+${val} Block).`); }
      else if(kind==='buff'){ f.str+=val; log(`💪 <b>${f.def.name}</b> grows stronger (+${val} Str).`); }
      else if(kind==='debuff'){ B.str-=1; log(`🌫️ <b>${f.def.name}</b> weakens you (−1 Str this battle).`); }
      else if(kind==='poison'){ hurtHero(val,true); log(`🧪 <b>${f.def.name}</b> poisons you for ${val}.`); }
      else if(kind==='steal'){ const s=Math.min(G.gold,val); G.gold-=s;
        log(`🪙 <b>${f.def.name}</b> steals ${s} gold!`); sfx.gold(); }
      else if(kind==='charge'){ log(`💢 <b>${f.def.name}</b> is CHARGING a huge blow…`); }
      f.moveIdx++;
      if(f.weak>0)f.weak--; if(f.vuln>0)f.vuln--;
      if(G.hp<=0) break;
    }
    renderBattle();
    if(G.hp<=0){ lock=false; return gameOver(false); }
    if(checkBattleEnd()){ lock=false; return; }
    dawn();
    lock=false;
  };
  if(AUTOTEST) step(); else setTimeout(step,420);
}
function dawn(){
  B.turn++;
  B.block=0;
  if(B.regen) G.hp=clamp(G.hp+B.regen,0,G.maxhp);
  if(hasRelic('boots')) B.block+=4;
  // THE RIPENING: every card held ages; stage 3 composts
  const composted=[];
  B.hand=B.hand.filter(inst=>{
    inst.stage+=1+(B.fastRipen?1:0);
    if(inst.stage>=3){ composted.push(inst); return false; }
    return true;
  });
  for(const inst of composted){
    B.composted++; G.stats.composted++; feat('compost');
    B.discard.push({...inst,stage:0});
    if(hasRelic('compostbin')) B.block+=3;
    if(G.hero.id==='pell') livingFoes().forEach(f=>f.poison+=3);
    log(`♻️ <b>${CARD[inst.id].name}</b> composted${hasRelic('compostbin')?' (+3 Block)':''}${G.hero.id==='pell'?' — spores poison all foes':''}.`);
  }
  B.energy=B.maxEnergy+B.nextEnergy; B.nextEnergy=0; B.firstPlayed=false;
  drawCards(3+(hasRelic('waterwheel')?1:0));
  banner(`🌅 DAWN ${B.turn}`);
  const ripe=B.hand.filter(c=>c.stage===1).length, rotten=B.hand.filter(c=>c.stage===2).length;
  if(ripe||rotten) log(`🌅 Dawn ${B.turn}: your hand ripened — <b style="color:var(--ripe)">${ripe} RIPE</b>${rotten?`, <b style="color:var(--rot)">${rotten} ROTTEN</b> (play now or compost!)`:''}.`);
  sfx.turn(); renderBattle();
}
function checkBattleEnd(){
  if(!B||B.over) return true;
  if(G.hp<=0){ gameOver(false); return true; }
  if(livingFoes().length===0){ B.over=true; battleWon(); return true; }
  return false;
}
function battleWon(){
  G.stats.battles++; feat('firstblood');
  const node=B.node, isBoss=node.type==='boss', isElite=node.type==='elite';
  if(isElite) feat('elite');
  if(isBoss) feat('boss');
  if(G.hp>=B.hpAtStart&&G.hp>=G.maxhp) feat('flawless');
  G.hp=clamp(G.hp+(isBoss||isElite?12:3),0,G.maxhp); // snack on fallen fruit
  if(hasRelic('honeypot')) G.hp=clamp(G.hp+4,0,G.maxhp);
  let gold=Math.round(ri(14,26)*(isElite?2.4:isBoss?4:1)*(hasRelic('goldtooth')?1.25:1));
  G.gold+=gold; G.stats.goldEarned+=gold; if(G.gold>=250) feat('rich');
  sfx.win(); sfx.gold();
  if(isBoss&&node.floor>=14) return gameOver(true);
  const choices=cardChoices(isElite||isBoss);
  const relicGain=(isElite||isBoss)?randomRelic():null;
  const potionGain=rnd()<.35?pick(POTIONS).id:null;
  showOverlay(`<h2>${isBoss?'🌕 THE KING FALLS!':isElite?'👑 ELITE SLAIN!':'⚔️ VICTORY!'}</h2>
    <div class="sub2">+🪙 <b>${gold} gold</b>${relicGain?` · Relic: ${RELIC[relicGain].icon} <b>${RELIC[relicGain].name}</b> — ${RELIC[relicGain].text}`:''}
    ${potionGain?` · Preserve: ${POTION[potionGain].icon} <b>${POTION[potionGain].name}</b>`:''}<br>
    <b>Harvest a card</b> for your deck — or skip and keep it lean:</div>
    <div class="cardrow">${choices.map((id,i)=>cardHTML({id,up:0,stage:0},i,false)).join('')}</div>
    <div style="margin-top:24px"><button class="btn ghost" id="skipCard">Skip — keep deck lean ⏭</button></div>`);
  if(relicGain) gainRelic(relicGain);
  if(potionGain) gainPotion(potionGain);
  document.querySelectorAll('#overlay .bigcard').forEach((el,i)=>el.onclick=()=>{
    G.deck.push({id:choices[i],up:0}); if(G.deck.length>=20) feat('deck20');
    toast(`🃏 <b>${CARD[choices[i]].name}</b> added to your deck (${G.deck.length} cards).`);
    sfx.play(); finishNode(); });
  $('#skipCard').onclick=()=>{ sfx.click(); finishNode(); };
  renderHud();
}
function cardChoices(rareBoost){
  const pool=CARDS.filter(c=>!c.token), out=[];
  for(let i=0;i<3;i++){ const r=rnd();
    const want=rareBoost&&i===0?'rare':r<.55?'common':r<.88?'uncommon':'rare';
    let c; do{ c=pick(pool); }while(c.rarity!==want||out.includes(c.id));
    out.push(c.id); }
  return out;
}
function randomRelic(){ const left=RELICS.filter(r=>!G.relics.includes(r.id));
  return left.length?pick(left).id:null; }
function gainRelic(id){ if(!id||G.relics.includes(id)) return; G.relics.push(id);
  if(id==='acorn'){ G.maxhp+=10; G.hp+=10; } }
function gainPotion(id){ const i=G.potions.indexOf(null);
  if(i>=0) G.potions[i]=id; else toast('🫙 Preserve slots full — the new jar is left behind.'); }
function usePotion(i){
  const id=G.potions[i]; if(!id) return;
  const fx=POTION[id].fx;
  if((fx.energy||fx.block||fx.str||fx.draw||fx.poison)&&!B){ toast('🫙 That preserve only works in battle.'); return; }
  G.potions[i]=null; sfx.heal();
  if(fx.heal) G.hp=clamp(G.hp+fx.heal,0,G.maxhp);
  if(B){ if(fx.energy)B.energy+=fx.energy; if(fx.block)B.block+=fx.block;
    if(fx.str)B.str+=fx.str; if(fx.draw)drawCards(fx.draw);
    if(fx.poison&&livingFoes().length){ const f=pick(livingFoes()); f.poison+=fx.poison; } }
  toast(`${POTION[id].icon} <b>${POTION[id].name}</b> used — ${POTION[id].text}`);
  if(B) renderBattle(); else renderHud();
}

/* ================= non-battle nodes ================= */
function showOverlay(html){ const o=$('#overlay'); o.innerHTML=html; o.classList.add('on'); }
function showEvent(){
  const ev=pick(EVENTS); sfx.click();
  showScreen('map'); // keep map behind
  showOverlay(`<h2>${ev.icon} ${ev.title}</h2><div class="sub2">${ev.body}</div>
    <div class="choiceCol">${ev.choices.map((c,i)=>
      `<button class="choice" data-ev="${i}"><span class="cic">${c.t.split(' ')[0]}</span><span>${c.t.slice(c.t.indexOf(' ')+1)}</span></button>`).join('')}
    </div>`);
  document.querySelectorAll('[data-ev]').forEach(el=>el.onclick=()=>{
    const fx=ev.choices[+el.dataset.ev].fx, notes=[];
    if(fx.gold){ if(fx.gold<0&&G.gold<-fx.gold){ toast('🪙 Not enough gold for that.'); return; }
      G.gold+=fx.gold; notes.push(`${fx.gold>0?'+':''}${fx.gold} gold`); }
    if(fx.heal){ G.hp=clamp(G.hp+fx.heal,0,G.maxhp); notes.push(`healed ${fx.heal}`); }
    if(fx.hp){ G.hp+=fx.hp; notes.push(`${fx.hp} HP`); }
    if(fx.maxhp){ G.maxhp+=fx.maxhp; G.hp+=fx.maxhp; notes.push(`+${fx.maxhp} Max HP`); }
    if(fx.relic){ const r=randomRelic(); if(r){ gainRelic(r); notes.push(`relic ${RELIC[r].icon} ${RELIC[r].name}`); } }
    if(fx.potion){ const p=pick(POTIONS).id; gainPotion(p); notes.push(`preserve ${POTION[p].icon} ${POTION[p].name}`); }
    if(fx.rare||fx.tradeRare){ const rare=pick(CARDS.filter(c=>c.rarity==='rare')).id;
      if(fx.tradeRare&&G.deck.length>5){ const i=ri(0,G.deck.length-1);
        notes.push(`traded ${CARD[G.deck[i].id].name} → ${CARD[rare].name}`); G.deck[i]={id:rare,up:0}; }
      else { G.deck.push({id:rare,up:0}); notes.push(`gained rare ${CARD[rare].name}`); } }
    if(fx.upgrade){ const c=pick(G.deck.filter(c=>!c.up)); if(c){ c.up=1; notes.push(`${CARD[c.id].name} upgraded +`); } }
    if(fx.upgradeAll){ G.deck.forEach(c=>c.up=1); notes.push('ALL cards upgraded +'); }
    if(fx.copyBest){ const best=[...G.deck].sort((a,b)=>(CARD[b.id].fx.dmg||0)-(CARD[a.id].fx.dmg||0))[0];
      G.deck.push({...best}); notes.push(`copied ${CARD[best.id].name}`); }
    if(G.deck.length>=20) feat('deck20');
    if(G.gold>=250) feat('rich');
    sfx.heal();
    if(G.hp<=0) return gameOver(false);
    toast(`${ev.icon} ${notes.length?notes.join(' · '):'You walk on, unharmed and unhelped.'}`);
    finishNode();
  });
}
function showShop(){
  showScreen('map');
  const cards=cardChoices(false).concat(cardChoices(true)[0]);
  const relic=randomRelic(), potion=pick(POTIONS).id;
  const price=id=>CARD[id].rarity==='rare'?150:CARD[id].rarity==='uncommon'?85:50;
  let removed=false, healed=false;
  const render=()=>{
    showOverlay(`<h2>🛒 THE DUSK MARKET</h2>
    <div class="sub2">🪙 You have <b>${G.gold} gold</b>. "Fresh today," lies the pedlar. "Ripened to perfection, some of them."</div>
    <div class="shopgrid">${cards.map((id,i)=>`
      <div class="shopitem ${cards[i]===null?'sold':''}" data-shop="${i}">
        ${cards[i]?cardHTML({id,up:0,stage:0},i,false):'<div class="bigcard"></div>'}
        <div class="price">🪙 ${cards[i]?price(id):'—'}</div></div>`).join('')}
      ${relic?`<div class="shopitem" id="shopRelic"><div class="panel" style="width:150px;height:276px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center">
        <div style="font-size:64px">${RELIC[relic].icon}</div><b>${RELIC[relic].name}</b>
        <span style="font-size:13.5px;line-height:1.45">${RELIC[relic].text}</span></div>
        <div class="price">🪙 160</div></div>`:''}
    </div>
    <div style="display:flex;gap:14px;margin-top:22px">
      <button class="btn ghost" id="shopPotion" ${G.potions.every(p=>p)?'disabled':''}>${POTION[potion].icon} ${POTION[potion].name} · 🪙40</button>
      <button class="btn ghost" id="shopRemove" ${removed?'disabled':''}>✂️ Prune a card from deck · 🪙60</button>
      <button class="btn ghost" id="shopHeal" ${healed?'disabled':''}>🍯 Honey & rest · heal 16 · 🪙45</button>
      <button class="btn gold" id="shopLeave">Leave market ⏭</button>
    </div>`);
    document.querySelectorAll('[data-shop]').forEach(el=>el.onclick=()=>{
      const i=+el.dataset.shop, id=cards[i]; if(!id) return;
      if(G.gold<price(id)){ toast('🪙 Not enough gold.'); return; }
      G.gold-=price(id); G.deck.push({id,up:0}); cards[i]=null;
      if(G.deck.length>=20) feat('deck20');
      toast(`🃏 Bought <b>${CARD[id].name}</b>.`); sfx.gold(); render(); renderHud(); });
    const sr=$('#shopRelic'); if(sr) sr.onclick=()=>{
      if(G.gold<160){ toast('🪙 Not enough gold.'); return; }
      G.gold-=160; gainRelic(relic); toast(`${RELIC[relic].icon} <b>${RELIC[relic].name}</b> is yours.`);
      sfx.gold(); sr.classList.add('sold'); renderHud(); };
    $('#shopPotion').onclick=e=>{ if(G.gold<40){ toast('🪙 Not enough gold.'); return; }
      G.gold-=40; gainPotion(potion); e.target.disabled=true; sfx.gold(); renderHud(); };
    $('#shopHeal').onclick=e=>{ if(G.gold<45){ toast('🪙 Not enough gold.'); return; }
      G.gold-=45; healed=true; G.hp=clamp(G.hp+16,0,G.maxhp); sfx.heal(); render(); renderHud(); };
    $('#shopRemove').onclick=()=>{ if(G.gold<60){ toast('🪙 Not enough gold.'); return; }
      showDeckPicker('✂️ Prune which card from your deck?',inst=>{
        G.gold-=60; removed=true;
        G.deck.splice(G.deck.indexOf(inst),1);
        toast(`✂️ <b>${CARD[inst.id].name}</b> pruned. Deck: ${G.deck.length} cards.`);
        render(); renderHud(); }); };
    $('#shopLeave').onclick=()=>{ sfx.click(); finishNode(); };
  };
  render();
}
function showRest(){
  showScreen('map');
  const healAmt=Math.round(G.maxhp*.3);
  showOverlay(`<h2>🔥 CAMPFIRE CLEARING</h2>
    <div class="sub2">Fireflies. Warm cider. Somewhere above, fruit ripening in the dark. ❤️ ${G.hp}/${G.maxhp}</div>
    <div class="choiceCol">
      <button class="choice" id="restHeal"><span class="cic">😴</span><span><b>Sleep</b> — heal ${healAmt} HP (30% of max)</span></button>
      <button class="choice" id="restUp"><span class="cic">🔨</span><span><b>Graft & sharpen</b> — upgrade a card (+30% numbers, forever)</span></button>
      <button class="choice" id="restDig"><span class="cic">⛏️</span><span><b>Dig for roots</b> — gain 55 gold, lose 5 HP</span></button>
    </div>`);
  $('#restHeal').onclick=()=>{ G.hp=clamp(G.hp+healAmt,0,G.maxhp); sfx.heal();
    toast(`😴 You wake restored. ❤️ ${G.hp}/${G.maxhp}`); finishNode(); };
  $('#restUp').onclick=()=>showDeckPicker('🔨 Upgrade which card?',inst=>{
    inst.up=1; sfx.ripe(); toast(`🔨 <b>${CARD[inst.id].name}+</b> — numbers +30% forever.`); finishNode(); },
    c=>!c.up);
  $('#restDig').onclick=()=>{ G.gold+=55; G.hp-=5; sfx.gold();
    if(G.hp<=0) return gameOver(false);
    toast('⛏️ Buried coins! +55 gold, −5 HP.'); finishNode(); };
}
function showTreasure(){
  showScreen('map');
  const relic=randomRelic(), gold=ri(40,80);
  showOverlay(`<h2>🎁 A BURIED CACHE</h2>
    <div class="sub2" style="font-size:64px;margin:0">🧰</div>
    <div class="sub2">Under the oldest tree: <b>🪙 ${gold} gold</b>${relic?` and ${RELIC[relic].icon} <b>${RELIC[relic].name}</b> — ${RELIC[relic].text}`:''}</div>
    <button class="btn gold" id="treasureTake">Take it all ✨</button>`);
  $('#treasureTake').onclick=()=>{ G.gold+=gold; if(relic)gainRelic(relic);
    if(G.gold>=250) feat('rich'); sfx.gold(); finishNode(); };
}
function showDeckPicker(title,onPick,filter){
  const list=G.deck.map((inst,i)=>({inst,i})).filter(({inst})=>!filter||filter(inst));
  showOverlay(`<h2 style="font-size:32px">${title}</h2><div class="sub2">Click a card.</div>
    <div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;max-width:1120px;max-height:470px;overflow-y:auto;padding:6px">
    ${list.map(({inst,i})=>`<div data-pick="${i}">${cardHTML(inst,i,false)}</div>`).join('')}</div>
    <button class="btn ghost" id="pickCancel" style="margin-top:16px">Cancel</button>`);
  document.querySelectorAll('[data-pick]').forEach(el=>el.onclick=()=>onPick(G.deck[+el.dataset.pick]));
  $('#pickCancel').onclick=()=>{ $('#overlay').classList.remove('on'); showMap(); };
}
function toggleDeck(){
  const v=$('#deckView');
  if(v.classList.contains('on')){ v.classList.remove('on'); return; }
  if(!G) return;
  const counts={}; G.deck.forEach(c=>counts[c.id+(c.up?'+':'')]=(counts[c.id+(c.up?'+':'')]||0)+1);
  v.innerHTML=`<h2>🃏 ${G.hero.name}'s Deck — ${G.deck.length} cards
    <button class="btn ghost" style="float:right;padding:6px 18px;font-size:14px" onclick="document.querySelector('#deckView').classList.remove('on')">Close ✕</button></h2>
    <p style="margin-bottom:14px;color:#d8c9f2">Remember: cards held in hand ripen 🌱×1 → 🍑×1.6 → 🍄×2.4, then compost.
    Relics: ${G.relics.length?G.relics.map(id=>`${RELIC[id].icon} ${RELIC[id].name}`).join(' · '):'none yet'}</p>
    <div id="deckGrid">${Object.entries(counts).map(([k,n])=>{
      const up=k.endsWith('+'), id=up?k.slice(0,-1):k;
      return `<div style="position:relative">${cardHTML({id,up:up?1:0,stage:0},0,false)}
        ${n>1?`<div class="price" style="position:absolute;top:-10px;right:-6px">×${n}</div>`:''}</div>`; }).join('')}
    </div>`;
  v.classList.add('on');
}

/* ================= game over / score ================= */
function score(){ return Math.max(0,G.floor+1)*100+G.gold+G.stats.kills*25+G.feats.size*50
  +G.stats.ripePlayed*5+G.stats.rottenPlayed*10+(G.hp>0?G.hp*2:0); }
function gameOver(won){
  if(G.over) return; G.over=true; B=null;
  if(won) feat('win');
  const sc=score();
  let best=0; try{ best=+localStorage.getItem('gloamharvest_best')||0;
    if(sc>best){ best=sc; localStorage.setItem('gloamharvest_best',sc); } }catch(e){}
  setBg(won?14:Math.max(0,G.floor)); showScreen('map');
  if(won) sfx.win(); else sfx.lose();
  showOverlay(`<h2>${won?'🏆 GLOAMHARVEST!':'🍂 THE ORCHARD KEEPS YOU'}</h2>
    <div class="sub2">${won
      ?'The Mother of Rot sighs, splits, and feeds the whole orchard for a hundred years. You harvested the gloam itself.'
      :`${G.hero.name} falls on floor ${G.floor+1}, and by dawn is only good compost. The orchard ripens on without you.`}</div>
    <div id="endStats">
      <div class="es"><div class="v">${sc}</div><div class="k">SCORE</div></div>
      <div class="es"><div class="v">${Math.max(0,G.floor)+1}/15</div><div class="k">FLOOR</div></div>
      <div class="es"><div class="v">${G.stats.kills}</div><div class="k">FOES COMPOSTED</div></div>
      <div class="es"><div class="v">${G.stats.ripePlayed}🍑 ${G.stats.rottenPlayed}🍄</div><div class="k">RIPE / ROTTEN PLAYED</div></div>
      <div class="es"><div class="v">${best}</div><div class="k">BEST SCORE</div></div>
    </div>
    <div id="featRow">${FEATS.filter(f=>G.feats.has(f.id)).map(f=>
      `<span class="feat" title="${f.text}">${f.icon} ${f.name}</span>`).join('')||'<span class="feat">No feats this run</span>'}</div>
    <div style="display:flex;gap:16px">
      <button class="btn gold" id="againBtn">🌱 New Run</button>
      <button class="btn ghost" id="menuBtn">Menu</button>
    </div>`);
  $('#againBtn').onclick=()=>{ seed=(Math.random()*1e9)|0; showMenu(); };
  $('#menuBtn').onclick=()=>showMenu();
  renderHud();
}

/* ================= input ================= */
$('#endTurn').onclick=()=>endTurn();
$('#drawPile').onclick=()=>toggleDeck();
$('#discardPile').onclick=()=>{ if(B) toast(`♻️ Compost pile: ${B.discard.length} cards — reshuffled when the deck runs out.`); };
$('#exhaustPile').onclick=()=>{ if(B) toast(`🔥 Ash pile: ${B.exhaust.length} exhausted cards, gone for this battle.`); };
addEventListener('keydown',e=>{
  if(e.key==='d'||e.key==='D') return toggleDeck();
  if(e.key==='m'||e.key==='M'){ setMuted(!isMuted()); renderHud(); return; }
  if(e.key==='Escape'){ $('#deckView').classList.remove('on'); selected=-1; if(B)renderBattle(); return; }
  if(!B||B.over||lock) return;
  if(e.key==='e'||e.key==='E'||e.key===' '){ e.preventDefault(); endTurn(); return; }
  const n=parseInt(e.key);
  if(n>=1&&n<=B.hand.length){
    const inst=B.hand[n-1], c=CARD[inst.id];
    if(c.cost>B.energy){ toast(`⚡ Not enough energy for ${c.name}.`); return; }
    // keyboard: strike the weakest living foe
    const foes=livingFoes();
    const target=needsTarget(c)?B.foes.indexOf(foes.sort((a,b)=>a.hp-b.hp)[0]):B.foes.findIndex(f=>f.hp>0);
    playCard(n-1,target);
  }
});

/* ================= screenshot scenes (?shot=…) ================= */
function shotState(){
  newRun('wren');
  G.hp=58; G.gold=214;
  ['sickle','pitchfork','overripe','harvestmoon','quickripen','blightstorm','goldenapple','trellis']
    .forEach(id=>G.deck.push({id,up:id==='pitchfork'?1:0}));
  ['lantern2','shears','honeypot','ripeamulet'].forEach(gainRelic);
  G.potions=['honey','venom',null];
  G.floor=7;
  for(let f=0;f<8;f++) G.map[f].forEach(n=>n.done=f<7);
  G.node=G.map[7][0].id; G.map[7][0].done=true;
}
function shot(name){
  if(name==='menu'){ showMenu(); return; }
  shotState();
  if(name==='map'){ showMap(); return; }
  if(name==='cover'||name==='battle'){
    const node={id:'7-0',floor:7,col:0,cols:1,type:'boss',done:false,next:[]};
    startBattle(node);
    // stage a rich mid-battle: ripe + rotten cards, block, statuses, second foe
    B.foes.push(makeFoe('crow',7)); B.foes[0].hp=104; B.foes[0].poison=6; B.foes[0].vuln=2;
    B.foes[1].hp=19;
    B.hand=[{id:'sickle',up:0,stage:0},{id:'pitchfork',up:1,stage:1},{id:'overripe',up:0,stage:2},
            {id:'bramble',up:0,stage:1},{id:'quickripen',up:0,stage:0},{id:'blightstorm',up:0,stage:1}];
    B.energy=3; B.maxEnergy=4; B.block=9; B.str=2; B.turn=4; B.firstPlayed=true;
    B.draw=B.draw.slice(0,7); B.discard=[{id:'dew',up:0,stage:0},{id:'seedscatter',up:0,stage:0},{id:'mulch',up:0,stage:0}];
    renderBattle();
    log('🌅 Dawn 4: <b style="color:var(--ripe)">3 RIPE</b>, <b style="color:var(--rot)">1 ROTTEN</b> — harvest now, or hold one dawn more?');
    return;
  }
  if(name==='reward'){
    const node={id:'5-1',floor:5,col:1,cols:3,type:'elite',done:false,next:[]};
    G.node=node.id; G.floor=5; B={node,over:true,hpAtStart:G.maxhp,foes:[],hand:[],draw:[],discard:[],exhaust:[]};
    showMap(); battleWon(); return;
  }
  if(name==='win'){ G.floor=14; G.stats={kills:23,battles:11,cardsPlayed:96,ripePlayed:31,rottenPlayed:9,composted:6,biggest:52,goldEarned:640};
    ['firstblood','ripe','rotten','compost','elite','rich','deck20','big','boss','win','poison'].forEach(f=>G.feats.add(f));
    gameOver(true); return; }
  showMenu();
}

/* ================= autotest: greedy bot plays full runs ================= */
function autotest(){
  const results=[];
  for(const heroId of ['wren','bram','pell']){
    seed=(parseInt(params.get('seed')||'12345'))+heroId.length*777;
    newRun(heroId);
    let guard=0;
    while(!G.over&&guard++<400){
      const av=availNodes();
      const node=av.find(n=>G.hp<G.maxhp*.45&&n.type==='rest')||av.find(n=>n.type!=='elite')||av[0];
      if(!node) break;
      enterNode(node.id);
      if(B&&!B.over){ // battle: greedy play
        let bg=0;
        if(G.hp<26){ const pi=G.potions.findIndex(p=>p==='honey'); if(pi>=0) usePotion(pi); }
        while(B&&!B.over&&G.hp>0&&bg++<300){
          let played=true;
          while(played&&B&&!B.over){
            played=false;
            // play rotten first, then ripe attacks, then anything affordable
            const order=B.hand.map((inst,i)=>({inst,i,c:CARD[inst.id]}))
              .filter(x=>x.c.cost<=B.energy)
              .sort((a,b)=>{ const incoming=livingFoes().some(f=>['atk','atk2'].includes(f.def.moves[f.moveIdx%f.def.moves.length][0]));
                const score=x=>(x.inst.stage*10)+((x.c.fx.dmg||0))+(incoming?(x.c.fx.block||0):-(x.c.fx.block||0)*2)+((x.c.fx.poison||0));
                return score(b)-score(a); });
            if(order.length&&livingFoes().length){
              const x=order[0];
              const foes=livingFoes().sort((a,b)=>a.hp-b.hp);
              playCard(x.i,B.foes.indexOf(foes[0]));
              played=true;
            }
          }
          if(B&&!B.over&&G.hp>0) endTurn();
        }
        // battle reward overlay: take first card
        const el=document.querySelector('#overlay .bigcard');
        if(el&&$('#overlay').classList.contains('on')) el.click();
      } else if($('#overlay').classList.contains('on')){
        // event/shop/rest/treasure: pick a safe button
        const btn=$('#treasureTake')||$('#shopLeave')||$('#restHeal')||
          document.querySelector('[data-ev="2"]')||document.querySelector('[data-ev="0"]');
        if(btn) btn.click(); else break;
      }
      if(G.hp<=0&&!G.over) gameOver(false);
    }
    results.push({hero:heroId,floor:G.floor+1,hp:G.hp,gold:G.gold,deck:G.deck.length,
      relics:G.relics.length,kills:G.stats.kills,ripe:G.stats.ripePlayed,
      rotten:G.stats.rottenPlayed,composted:G.stats.composted,feats:G.feats.size,
      score:score(),over:G.over,won:G.floor>=14&&G.hp>0});
  }
  const counts={cards:CARDS.length,foes:FOES.length,relics:RELICS.length,
    potions:POTIONS.length,events:EVENTS.length,feats:FEATS.length,heroes:HEROES.length};
  const out={counts,results};
  document.title='AUTOTEST '+JSON.stringify(out);
  $('#status').textContent='AUTOTEST '+JSON.stringify(out);
  window.__autotest=out;
  console.log('AUTOTEST',JSON.stringify(out));
}

/* ================= init ================= */
fit();
if(AUTOTEST) autotest();
else if(SHOT) shot(SHOT);
else showMenu();
