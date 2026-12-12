// Procedural art: layered dusk-orchard backdrop, SVG fighter sprites, card art.
// No external assets — everything is drawn from code.
function rng(seed){ let s=seed>>>0||1; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }

export function background(biome, seed=7){
  const r=rng(seed*131+17), [s0,s1,s2]=biome.sky;
  let stars=''; for(let i=0;i<90;i++){ const x=(r()*1280)|0,y=(r()*300)|0,rad=(r()*1.6+.5).toFixed(1);
    stars+=`<circle cx="${x}" cy="${y}" r="${rad}" fill="#fff" opacity="${(.25+r()*.7).toFixed(2)}"/>`; }
  const tree=(x,y,h,c,op)=>{ const w=h*.34; let apples='';
    for(let i=0;i<9;i++) apples+=`<circle cx="${(x+(r()-.5)*w*1.5).toFixed(0)}" cy="${(y-h*.72+(r()-.5)*h*.4).toFixed(0)}" r="${(2.4+r()*2).toFixed(1)}" fill="#f2a03c" opacity=".9"/>`;
    return `<g opacity="${op}"><path d="M${x-4} ${y} Q${x} ${y-h*.45} ${x-2} ${y-h*.62} L${x+3} ${y-h*.62} Q${x+5} ${y-h*.4} ${x+5} ${y} Z" fill="${c}"/>
    <ellipse cx="${x}" cy="${y-h*.74}" rx="${w}" ry="${h*.3}" fill="${c}"/>
    <ellipse cx="${x-w*.55}" cy="${y-h*.6}" rx="${w*.62}" ry="${h*.2}" fill="${c}"/>
    <ellipse cx="${x+w*.55}" cy="${y-h*.62}" rx="${w*.66}" ry="${h*.21}" fill="${c}"/>${apples}</g>`; };
  let far='',mid='',near='';
  for(let i=0;i<11;i++) far+=tree(40+i*122+r()*50, 452, 120+r()*70, biome.hill, .75);
  for(let i=0;i<8;i++) mid+=tree(-20+i*178+r()*70, 540, 170+r()*90, biome.hill2, .92);
  near=tree(52,720,330,biome.ground,1)+tree(1240,720,360,biome.ground,1)+tree(1160,720,250,biome.ground,.96);
  let grass=''; for(let i=0;i<70;i++){ const x=r()*1280,y=560+r()*150;
    grass+=`<path d="M${x} ${y} q3 -${8+r()*14} 7 -${12+r()*16}" stroke="#3a6e3a" stroke-width="2" fill="none" opacity=".55"/>`; }
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${s0}"/><stop offset=".55" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient>
  <radialGradient id="moonG"><stop offset="0" stop-color="#fff8dc"/><stop offset=".8" stop-color="#f2d98c"/><stop offset="1" stop-color="#e0b85c"/></radialGradient></defs>
  <rect width="1280" height="720" fill="url(#sky)"/>${stars}
  <circle cx="1052" cy="128" r="86" fill="#f2d98c" opacity=".22"/><circle cx="1052" cy="128" r="58" fill="url(#moonG)"/>
  <circle cx="1032" cy="112" r="10" fill="#e8c878" opacity=".7"/><circle cx="1072" cy="146" r="7" fill="#e8c878" opacity=".6"/>
  <path d="M0 430 Q320 372 640 420 T1280 408 V720 H0 Z" fill="${biome.hill}" opacity=".8"/>${far}
  <path d="M0 520 Q360 462 720 512 T1280 500 V720 H0 Z" fill="${biome.hill2}"/>${mid}
  <path d="M0 612 Q420 562 840 600 T1280 592 V720 H0 Z" fill="${biome.ground}"/>${grass}${near}</svg>`;
}

export function cardArt(card){
  const h=card.hue, r=rng(card.id.length*977+h);
  let stars=''; for(let i=0;i<16;i++) stars+=`<circle cx="${(r()*200)|0}" cy="${(r()*56)|0}" r="1.3" fill="#fff" opacity=".8"/>`;
  return `<svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="cg${card.id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="hsl(${h},62%,26%)"/><stop offset=".6" stop-color="hsl(${(h+36)%360},66%,42%)"/>
    <stop offset="1" stop-color="hsl(${(h+64)%360},72%,58%)"/></linearGradient></defs>
  <rect width="200" height="110" fill="url(#cg${card.id})"/>${stars}
  <circle cx="168" cy="24" r="15" fill="#fff3c4" opacity=".92"/>
  <path d="M0 84 Q52 62 104 80 T200 76 V110 H0 Z" fill="hsl(${h},48%,17%)"/>
  <path d="M22 110 Q24 76 20 62 M178 110 Q176 80 182 64" stroke="hsl(${h},45%,12%)" stroke-width="6" fill="none"/>
  <ellipse cx="21" cy="56" rx="24" ry="17" fill="hsl(${h},45%,15%)"/>
  <ellipse cx="181" cy="58" rx="26" ry="18" fill="hsl(${h},45%,15%)"/>
  <circle cx="14" cy="52" r="3" fill="#f2a03c"/><circle cx="30" cy="62" r="3" fill="#f2a03c"/>
  <circle cx="174" cy="54" r="3" fill="#f2a03c"/><circle cx="190" cy="64" r="3" fill="#f2a03c"/>
  <text x="100" y="82" font-size="54" text-anchor="middle">${card.icon}</text></svg>`;
}

const eyes=(x,y,gap=17,r=4.6,c='#1c1026')=>
  `<circle cx="${x-gap}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x+gap}" cy="${y}" r="${r}" fill="${c}"/>
   <circle cx="${x-gap+1.6}" cy="${y-1.6}" r="1.6" fill="#fff"/><circle cx="${x+gap+1.6}" cy="${y-1.6}" r="1.6" fill="#fff"/>`;
const angry=(x,y,gap=17)=>`<path d="M${x-gap-8} ${y-13} L${x-gap+7} ${y-7} M${x+gap+8} ${y-13} L${x+gap-7} ${y-7}" stroke="#1c1026" stroke-width="4" stroke-linecap="round"/>`;

export function sprite(kind, big=false){
  const H=big?268:216;
  const bodies={
   witch:`<path d="M100 96 L52 252 Q100 268 148 252 Z" fill="#4a2a7a"/><path d="M100 96 L66 252 Q100 262 134 252 Z" fill="#5e38a0"/>
     <path d="M58 150 Q28 196 40 228" stroke="#4a2a7a" stroke-width="17" fill="none" stroke-linecap="round"/>
     <path d="M142 148 Q176 128 188 96" stroke="#5e38a0" stroke-width="16" fill="none" stroke-linecap="round"/>
     <path d="M188 96 Q214 66 196 40 Q222 74 200 108" fill="#d8e2f2" stroke="#8a9ab8" stroke-width="2"/>
     <rect x="184" y="92" width="9" height="30" rx="4" fill="#7a4a1e" transform="rotate(24 188 106)"/>
     <circle cx="100" cy="86" r="27" fill="#f2c49b"/><path d="M74 84 Q70 140 84 158 M126 84 Q130 140 116 158" stroke="#3a2414" stroke-width="11" fill="none" stroke-linecap="round"/>
     ${eyes(100,86,10,3.4)}<path d="M92 100 Q100 106 108 100" stroke="#a85a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
     <ellipse cx="100" cy="62" rx="52" ry="12" fill="#33205e"/><path d="M72 62 L96 2 Q104 -6 112 6 L128 62 Z" fill="#402a78"/>
     <path d="M74 56 L126 56 L128 66 L72 66 Z" fill="#f2c14e"/><circle cx="140" cy="34" r="7" fill="#f2c14e"/>
     <circle cx="100" cy="150" r="9" fill="#8fd14f" stroke="#f2c14e" stroke-width="3"/>`,
   beekeeper:`<path d="M100 92 L58 252 Q100 266 142 252 Z" fill="#e8ddc2"/><path d="M100 92 L72 252 Q100 260 128 252 Z" fill="#f4ecd6"/>
     <path d="M62 148 Q34 190 44 224 M138 148 Q170 170 178 140" stroke="#d8cbaa" stroke-width="17" fill="none" stroke-linecap="round"/>
     <rect x="158" y="104" width="42" height="40" rx="7" fill="#c98a2e"/><path d="M158 116 H200 M158 128 H200" stroke="#9a6414" stroke-width="4"/>
     <path d="M166 104 Q179 88 192 104" stroke="#9a6414" stroke-width="5" fill="none"/>
     <circle cx="100" cy="84" r="27" fill="#e0aa7e"/>${eyes(100,84,10,3.4)}
     <path d="M90 100 Q100 108 110 100" stroke="#8a5a34" stroke-width="4" fill="none" stroke-linecap="round"/>
     <ellipse cx="100" cy="60" rx="50" ry="11" fill="#f4ecd6"/><path d="M70 60 Q74 24 100 22 Q126 24 130 60 Z" fill="#fbf4e0"/>
     <path d="M56 62 Q52 118 66 132 L134 132 Q148 118 144 62" fill="#fff" opacity=".28"/>
     <path d="M70 170 H130 M66 202 H134" stroke="#c9b896" stroke-width="6"/>
     <circle cx="52" cy="120" r="6" fill="#f2c14e"/><path d="M47 120 H57" stroke="#33241a" stroke-width="3"/>
     <circle cx="158" cy="74" r="6" fill="#f2c14e"/><path d="M153 74 H163" stroke="#33241a" stroke-width="3"/>`,
   friar:`<path d="M100 98 L54 252 Q100 268 146 252 Z" fill="#5a4a34"/><path d="M100 98 L70 252 Q100 262 130 252 Z" fill="#6e5a40"/>
     <path d="M64 210 H136" stroke="#c9a86a" stroke-width="7"/><circle cx="100" cy="210" r="8" fill="#f2c14e"/>
     <path d="M140 150 Q172 176 176 116" stroke="#5a4a34" stroke-width="16" fill="none" stroke-linecap="round"/>
     <rect x="170" y="60" width="8" height="150" rx="4" fill="#7a4a1e"/>
     <path d="M138 66 Q174 18 210 66 Q174 80 138 66Z" fill="#b565d8"/><circle cx="162" cy="50" r="7" fill="#f2e2f8"/><circle cx="190" cy="56" r="5" fill="#f2e2f8"/>
     <circle cx="100" cy="88" r="26" fill="#e8b48c"/>${eyes(100,86,10,3.4)}
     <path d="M82 102 Q100 138 118 102 Q112 146 100 150 Q88 146 82 102Z" fill="#d8d2c4"/>
     <path d="M68 84 Q66 40 100 36 Q134 40 132 84 L120 78 Q122 52 100 50 Q78 52 80 78 Z" fill="#4a3a28"/>
     <circle cx="76" cy="168" r="8" fill="#8fd14f"/><circle cx="126" cy="182" r="6" fill="#b565d8"/>`,
   crow:`<path d="M96 120 Q40 84 22 150 Q58 168 88 160Z" fill="#2a2a44"/><path d="M104 120 Q162 80 182 148 Q146 168 114 160Z" fill="#34345a"/>
     <ellipse cx="100" cy="166" rx="46" ry="66" fill="#3d3d6e"/><ellipse cx="100" cy="182" rx="30" ry="46" fill="#55558c"/>
     <circle cx="100" cy="96" r="34" fill="#34345e"/><path d="M84 66 Q100 40 118 64 Q104 52 84 66Z" fill="#23233e"/>
     <path d="M126 92 L166 104 L124 116Z" fill="#f2a03c"/>${eyes(96,90,15,5,'#ffd76a')}${angry(96,90,15)}
     <path d="M84 230 L78 254 M116 230 L122 254" stroke="#f2a03c" stroke-width="6" stroke-linecap="round"/>
     <circle cx="150" cy="196" r="13" fill="#f2c14e" stroke="#b8841c" stroke-width="3"/><text x="150" y="203" font-size="16" text-anchor="middle" font-weight="900" fill="#7a5510">G</text>`,
   mole:`<ellipse cx="100" cy="176" rx="66" ry="64" fill="#6e5138"/><ellipse cx="100" cy="196" rx="42" ry="42" fill="#8a6a4a"/>
     <path d="M40 196 Q8 210 20 238 Q44 240 56 222Z M160 196 Q192 210 180 238 Q156 240 144 222Z" fill="#e8b48c"/>
     <circle cx="100" cy="116" r="42" fill="#7d5c40"/><ellipse cx="100" cy="134" rx="20" ry="15" fill="#e89ab0"/>
     <circle cx="93" cy="132" r="3.4" fill="#8c3a54"/><circle cx="107" cy="132" r="3.4" fill="#8c3a54"/>
     ${eyes(100,108,19,4)}<rect x="92" y="146" width="16" height="15" rx="3" fill="#fff"/>
     <path d="M60 168 Q34 150 40 126 M140 168 Q166 150 160 126" stroke="#6e5138" stroke-width="18" fill="none" stroke-linecap="round"/>`,
   moth:`<path d="M92 130 Q14 66 18 160 Q52 196 92 176Z" fill="#c9a8e0"/><path d="M108 130 Q186 66 182 160 Q148 196 108 176Z" fill="#dcc0f2"/>
     <circle cx="52" cy="128" r="17" fill="#8c5ab8"/><circle cx="148" cy="128" r="17" fill="#8c5ab8"/>
     <circle cx="52" cy="128" r="8" fill="#f2d98c"/><circle cx="148" cy="128" r="8" fill="#f2d98c"/>
     <ellipse cx="100" cy="170" rx="27" ry="62" fill="#8a6a9e"/><path d="M76 150 H124 M74 182 H126 M80 212 H120" stroke="#6e4f84" stroke-width="7"/>
     <circle cx="100" cy="104" r="26" fill="#a884c2"/>${eyes(100,102,12,6,'#2a143a')}
     <path d="M88 82 Q66 44 44 42 M112 82 Q134 44 156 42" stroke="#6e4f84" stroke-width="5" fill="none" stroke-linecap="round"/>
     <circle cx="44" cy="42" r="7" fill="#f2d98c"/><circle cx="156" cy="42" r="7" fill="#f2d98c"/>`,
   frog:`<ellipse cx="100" cy="188" rx="72" ry="56" fill="#4a9c4a"/><ellipse cx="100" cy="204" rx="46" ry="38" fill="#cfe8a8"/>
     <path d="M36 214 Q6 226 16 250 L64 250 Q58 224 36 214Z M164 214 Q194 226 184 250 L136 250 Q142 224 164 214Z" fill="#3d8c3d"/>
     <circle cx="66" cy="122" r="21" fill="#4a9c4a"/><circle cx="134" cy="122" r="21" fill="#4a9c4a"/>
     <circle cx="66" cy="120" r="13" fill="#fff"/><circle cx="134" cy="120" r="13" fill="#fff"/>
     <circle cx="66" cy="122" r="6.5" fill="#1c1026"/><circle cx="134" cy="122" r="6.5" fill="#1c1026"/>
     <path d="M56 168 Q100 196 144 168" stroke="#2a5e2a" stroke-width="6" fill="none" stroke-linecap="round"/>
     <path d="M120 182 Q150 210 138 236" fill="#e86a8a"/><circle cx="52" cy="156" r="6" fill="#3d8c3d"/><circle cx="150" cy="150" r="7" fill="#3d8c3d"/>`,
   snail:`<path d="M30 246 Q30 196 84 192 L168 192 Q186 192 186 218 L186 246Z" fill="#a8c686"/>
     <circle cx="86" cy="150" r="66" fill="#8c5a34"/><circle cx="86" cy="150" r="48" fill="#b87a44"/>
     <circle cx="86" cy="150" r="31" fill="#8c5a34"/><circle cx="86" cy="150" r="16" fill="#d89a58"/>
     <path d="M150 192 Q152 140 140 116 M172 192 Q178 146 186 122" stroke="#a8c686" stroke-width="11" fill="none" stroke-linecap="round"/>
     <circle cx="140" cy="112" r="11" fill="#cfe0a8"/><circle cx="188" cy="118" r="11" fill="#cfe0a8"/>
     <circle cx="140" cy="112" r="5" fill="#1c1026"/><circle cx="188" cy="118" r="5" fill="#1c1026"/>
     <path d="M52 96 L66 76 L80 96 M96 84 L110 64 L124 84" stroke="#d8d2c4" stroke-width="6" fill="none"/>`,
   beetle:`<path d="M60 150 Q14 118 22 76 M140 150 Q186 118 178 76" stroke="#2a2a3a" stroke-width="9" fill="none" stroke-linecap="round"/>
     <path d="M52 196 L18 224 M148 196 L182 224 M56 228 L30 252 M144 228 L170 252" stroke="#2a2a3a" stroke-width="9" stroke-linecap="round"/>
     <ellipse cx="100" cy="180" rx="56" ry="66" fill="#3a4a6e"/><path d="M100 118 V244" stroke="#232c44" stroke-width="6"/>
     <path d="M52 156 Q100 176 148 156 M50 200 Q100 220 150 200" stroke="#5a76b0" stroke-width="7" fill="none"/>
     <circle cx="100" cy="106" r="30" fill="#2c3854"/><path d="M100 82 Q92 34 58 22 M100 82 Q108 34 142 22" stroke="#2c3854" stroke-width="11" fill="none" stroke-linecap="round"/>
     <path d="M58 22 L44 8 M58 22 L72 6 M142 22 L128 6 M142 22 L156 8" stroke="#2c3854" stroke-width="8" stroke-linecap="round"/>
     ${eyes(100,104,14,5,'#ffd76a')}${angry(100,104,14)}`,
   fox:`<path d="M146 196 Q214 190 206 122 Q228 196 160 232Z" fill="#e87a2e"/><path d="M196 150 Q214 190 192 214 Q206 178 196 150Z" fill="#fdf0dd"/>
     <ellipse cx="96" cy="190" rx="54" ry="54" fill="#e87a2e"/><ellipse cx="96" cy="208" rx="33" ry="36" fill="#fdf0dd"/>
     <path d="M58 92 L48 34 L92 66Z M134 92 L144 34 L100 66Z" fill="#d86a22"/>
     <path d="M62 82 L57 50 L84 68Z M130 82 L135 50 L108 68Z" fill="#5a3420"/>
     <circle cx="96" cy="108" r="42" fill="#f08a3a"/><path d="M66 122 Q96 168 126 122 Q112 152 96 154 Q80 152 66 122Z" fill="#fdf0dd"/>
     <ellipse cx="96" cy="138" rx="9" ry="7" fill="#2a1a12"/>${eyes(96,104,18,4.6)}${angry(96,104,18)}
     <path d="M70 238 L66 256 M122 238 L126 256" stroke="#5a3420" stroke-width="11" stroke-linecap="round"/>`,
   wasp:`<path d="M88 128 Q24 84 34 148 Q66 168 90 156Z" fill="#cfe8f8" opacity=".8"/><path d="M112 128 Q176 84 166 148 Q134 168 110 156Z" fill="#e2f2fc" opacity=".8"/>
     <ellipse cx="100" cy="186" rx="40" ry="58" fill="#f2c14e"/><path d="M64 160 Q100 176 136 160 M60 196 Q100 212 140 196 M70 230 Q100 242 130 230" stroke="#33241a" stroke-width="13" fill="none"/>
     <path d="M100 244 L88 268 L112 268Z" fill="#33241a"/>
     <circle cx="100" cy="112" r="32" fill="#f7cf5e"/>${eyes(100,108,15,6)}${angry(100,108,15)}
     <path d="M86 84 Q70 52 50 50 M114 84 Q130 52 150 50" stroke="#33241a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
   goat:`<ellipse cx="100" cy="192" rx="58" ry="52" fill="#b8b0a4"/><ellipse cx="100" cy="206" rx="36" ry="34" fill="#d8d2c4"/>
     <path d="M66 84 Q34 60 44 22 Q72 44 78 76Z M134 84 Q166 60 156 22 Q128 44 122 76Z" fill="#8a7a62"/>
     <path d="M54 104 L24 92 L40 124Z M146 104 L176 92 L160 124Z" fill="#a89a86"/>
     <ellipse cx="100" cy="118" rx="38" ry="46" fill="#c9c0b0"/>${eyes(100,108,16,4.6)}${angry(100,108,16)}
     <ellipse cx="100" cy="140" rx="15" ry="11" fill="#e8b8b0"/><circle cx="94" cy="140" r="3" fill="#8c5a54"/><circle cx="106" cy="140" r="3" fill="#8c5a54"/>
     <path d="M88 156 Q100 196 112 156 Q106 204 100 208 Q94 204 88 156Z" fill="#e8e2d4"/>
     <path d="M72 238 L68 258 M128 238 L132 258" stroke="#6e6252" stroke-width="12" stroke-linecap="round"/>`,
   badger:`<ellipse cx="100" cy="192" rx="64" ry="56" fill="#5a5a66"/><ellipse cx="100" cy="210" rx="38" ry="36" fill="#8a8a96"/>
     <path d="M52 210 L24 244 M148 210 L176 244" stroke="#4a4a56" stroke-width="18" stroke-linecap="round"/>
     <circle cx="100" cy="116" r="44" fill="#e8e4da"/><path d="M64 84 Q76 118 72 152 L92 152 Q88 110 84 78Z M136 84 Q124 118 128 152 L108 152 Q112 110 116 78Z" fill="#2c2c38"/>
     ${eyes(100,112,17,4.6)}${angry(100,112,17)}<ellipse cx="100" cy="140" rx="11" ry="8" fill="#2c2c38"/>
     <path d="M84 154 Q100 164 116 154" stroke="#2c2c38" stroke-width="4" fill="none"/>
     <path d="M30 240 L16 254 M40 246 L30 260 M170 240 L184 254 M160 246 L170 260" stroke="#e8e4da" stroke-width="5" stroke-linecap="round"/>`,
   owl:`<path d="M52 140 Q16 190 40 238 Q66 220 70 180Z M148 140 Q184 190 160 238 Q134 220 130 180Z" fill="#7a5a3e"/>
     <ellipse cx="100" cy="178" rx="56" ry="70" fill="#966f4a"/><ellipse cx="100" cy="196" rx="36" ry="48" fill="#e8d8b8"/>
     <path d="M74 176 Q86 186 98 176 M102 176 Q114 186 126 176 M74 204 Q86 214 98 204 M102 204 Q114 214 126 204" stroke="#b89a6e" stroke-width="5" fill="none"/>
     <circle cx="100" cy="104" r="42" fill="#a87e54"/><path d="M64 76 L52 42 L84 62Z M136 76 L148 42 L116 62Z" fill="#7a5a3e"/>
     <circle cx="82" cy="102" r="17" fill="#fdf0dd"/><circle cx="118" cy="102" r="17" fill="#fdf0dd"/>
     <circle cx="82" cy="104" r="8" fill="#1c1026"/><circle cx="118" cy="104" r="8" fill="#1c1026"/>
     <path d="M92 122 L108 122 L100 136Z" fill="#f2a03c"/>`,
   spider:`<path d="M58 150 Q10 120 16 70 M52 182 Q2 176 6 128 M56 214 Q14 232 24 262 M142 150 Q190 120 184 70 M148 182 Q198 176 194 128 M144 214 Q186 232 176 262" stroke="#3a2a4e" stroke-width="10" fill="none" stroke-linecap="round"/>
     <ellipse cx="100" cy="196" rx="52" ry="56" fill="#4e3866"/><circle cx="100" cy="196" r="20" fill="#b565d8" opacity=".55"/>
     <circle cx="100" cy="126" r="34" fill="#5e4478"/>
     <circle cx="84" cy="120" r="7" fill="#e5484d"/><circle cx="116" cy="120" r="7" fill="#e5484d"/>
     <circle cx="94" cy="106" r="4.4" fill="#ff8a96"/><circle cx="106" cy="106" r="4.4" fill="#ff8a96"/>
     <path d="M84 142 L92 162 L100 144 L108 162 L116 142" fill="#fdf6e0"/>`,
   scarecrow:`<rect x="94" y="60" width="12" height="196" fill="#7a5a34"/><rect x="26" y="118" width="148" height="11" rx="5" fill="#7a5a34"/>
     <path d="M100 108 L56 248 L144 248Z" fill="#8c6a3a"/><path d="M100 108 L74 248 L126 248Z" fill="#a87e48"/>
     <path d="M40 124 L18 176 M160 124 L182 176" stroke="#c9a86a" stroke-width="13" stroke-linecap="round"/>
     <circle cx="100" cy="82" r="31" fill="#e8c98a"/><path d="M78 78 h.1 M122 78 h.1" stroke="#33241a" stroke-width="9" stroke-linecap="round"/>
     <path d="M80 100 Q100 112 120 100 M88 104 V112 M100 107 V115 M112 104 V112" stroke="#7a4a1e" stroke-width="4" fill="none"/>
     <ellipse cx="100" cy="56" rx="50" ry="10" fill="#c9a86a"/><path d="M72 56 Q76 24 100 22 Q124 24 128 56Z" fill="#d8ba7e"/>
     <path d="M84 150 l14 14 M98 150 l-14 14" stroke="#5a3a6e" stroke-width="5"/>
     <circle cx="152" cy="92" r="13" fill="#2a2a44"/><path d="M164 90 L180 95 L163 100Z" fill="#f2a03c"/>`,
   boar:`<ellipse cx="100" cy="192" rx="70" ry="58" fill="#6e4a3a"/><path d="M44 160 Q100 118 156 160 L150 190 Q100 156 50 190Z" fill="#54382c"/>
     <circle cx="100" cy="140" r="44" fill="#7d5644"/>
     <path d="M62 112 L44 76 L84 96Z M138 112 L156 76 L116 96Z" fill="#54382c"/>
     <ellipse cx="100" cy="158" rx="24" ry="18" fill="#c98a7a"/><circle cx="91" cy="158" r="4.4" fill="#6e3a34"/><circle cx="109" cy="158" r="4.4" fill="#6e3a34"/>
     <path d="M66 166 Q52 140 70 128 Q66 152 80 162Z M134 166 Q148 140 130 128 Q134 152 120 162Z" fill="#fdf6e0"/>
     ${eyes(100,128,20,4.6)}${angry(100,128,20)}
     <path d="M64 242 L60 260 M136 242 L140 260" stroke="#4a3026" stroke-width="14" stroke-linecap="round"/>`,
   stag:`<ellipse cx="100" cy="206" rx="56" ry="48" fill="#4a3a6e"/><ellipse cx="100" cy="220" rx="34" ry="32" fill="#6e5a96"/>
     <path d="M78 78 Q40 44 30 4 M78 78 Q58 40 62 8 M122 78 Q160 44 170 4 M122 78 Q142 40 138 8" stroke="#d8c9a8" stroke-width="8" fill="none" stroke-linecap="round"/>
     <path d="M52 40 L30 34 M64 32 L46 18 M148 40 L170 34 M136 32 L154 18" stroke="#d8c9a8" stroke-width="6" stroke-linecap="round"/>
     <path d="M60 108 L26 92 L44 128Z M140 108 L174 92 L156 128Z" fill="#5e4a84"/>
     <ellipse cx="100" cy="124" rx="36" ry="48" fill="#5e4a84"/>${eyes(100,114,16,4.8,'#ffd76a')}${angry(100,114,16)}
     <ellipse cx="100" cy="150" rx="14" ry="10" fill="#33244e"/>
     <circle cx="100" cy="196" r="10" fill="#f2c14e"/><path d="M72 248 L68 264 M128 248 L132 264" stroke="#382a54" stroke-width="12" stroke-linecap="round"/>`,
   queen:`<path d="M86 122 Q6 62 22 146 Q58 172 88 152Z" fill="#e8c9f8" opacity=".85"/><path d="M114 122 Q194 62 178 146 Q142 172 112 152Z" fill="#f2dcfc" opacity=".85"/>
     <ellipse cx="100" cy="192" rx="44" ry="62" fill="#e8a83c"/><path d="M60 164 Q100 182 140 164 M56 202 Q100 220 144 202 M68 238 Q100 250 132 238" stroke="#4a2a5e" stroke-width="14" fill="none"/>
     <path d="M100 254 L86 280 L114 280Z" fill="#4a2a5e"/>
     <circle cx="100" cy="112" r="34" fill="#f2bc4e"/>${eyes(100,108,16,6.4)}${angry(100,108,16)}
     <path d="M76 84 L70 52 L92 72 L100 44 L108 72 L130 52 L124 84Z" fill="#f2c14e" stroke="#b8841c" stroke-width="3"/>
     <circle cx="100" cy="66" r="6" fill="#e5484d"/>`,
   bear:`<ellipse cx="100" cy="196" rx="72" ry="62" fill="#6e4a2e"/><ellipse cx="100" cy="214" rx="44" ry="42" fill="#a87e54"/>
     <path d="M40 176 Q6 206 26 240 M160 176 Q194 206 174 240" stroke="#5e3e26" stroke-width="26" fill="none" stroke-linecap="round"/>
     <circle cx="58" cy="78" r="19" fill="#5e3e26"/><circle cx="142" cy="78" r="19" fill="#5e3e26"/>
     <circle cx="58" cy="78" r="9" fill="#c9a87e"/><circle cx="142" cy="78" r="9" fill="#c9a87e"/>
     <circle cx="100" cy="118" r="48" fill="#7d5636"/><ellipse cx="100" cy="140" rx="24" ry="18" fill="#c9a87e"/>
     <ellipse cx="100" cy="132" rx="10" ry="7.5" fill="#2a1a12"/>${eyes(100,110,19,4.8)}${angry(100,110,19)}
     <path d="M86 152 Q100 162 114 152 M92 158 L96 168 M108 158 L104 168" stroke="#2a1a12" stroke-width="4" fill="none"/>
     <circle cx="160" cy="150" r="17" fill="#e8a83c"/><path d="M146 142 H174 M144 154 H176" stroke="#b87a1c" stroke-width="5"/>`,
   king:`<rect x="94" y="70" width="12" height="190" fill="#6e4f2a"/><rect x="14" y="122" width="172" height="12" rx="6" fill="#6e4f2a"/>
     <path d="M100 112 L42 262 L158 262Z" fill="#7a2a44"/><path d="M100 112 L68 262 L132 262Z" fill="#96355a"/>
     <path d="M52 262 L64 222 L80 262 L96 218 L112 262 L128 222 L142 262" fill="#f2c14e" opacity=".85"/>
     <path d="M34 128 L8 190 M166 128 L192 190" stroke="#c9a86a" stroke-width="15" stroke-linecap="round"/>
     <circle cx="100" cy="86" r="34" fill="#f0b85c"/><path d="M76 74 Q84 66 92 74 M108 74 Q116 66 124 74" stroke="#5a2a10" stroke-width="5" fill="none"/>
     <circle cx="84" cy="84" r="5" fill="#e5484d"/><circle cx="116" cy="84" r="5" fill="#e5484d"/>
     <path d="M78 106 Q100 120 122 106 M88 111 V120 M100 114 V123 M112 111 V120" stroke="#5a2a10" stroke-width="4.4" fill="none"/>
     <path d="M68 58 L62 18 L88 44 L100 10 L112 44 L138 18 L132 58Z" fill="#f2c14e" stroke="#b8841c" stroke-width="3"/>
     <circle cx="100" cy="38" r="7" fill="#e5484d"/><circle cx="78" cy="46" r="5" fill="#5aa8d8"/><circle cx="122" cy="46" r="5" fill="#8fd14f"/>
     <circle cx="100" cy="168" r="13" fill="#f2c14e" stroke="#b8841c" stroke-width="3"/><text x="100" y="175" font-size="17" text-anchor="middle">👑</text>`,
   mother:`<path d="M100 130 L46 262 Q100 278 154 262Z" fill="#5e4478"/><path d="M100 130 L70 262 Q100 272 130 262Z" fill="#7a5a96"/>
     <path d="M58 180 Q22 206 34 240 M142 180 Q178 206 166 240" stroke="#6e4f84" stroke-width="17" fill="none" stroke-linecap="round"/>
     <ellipse cx="100" cy="112" rx="30" ry="34" fill="#e8d8c8"/>
     <circle cx="88" cy="108" r="5.4" fill="#2a143a"/><circle cx="112" cy="108" r="5.4" fill="#2a143a"/>
     <path d="M88 130 Q100 138 112 130" stroke="#8c5a7a" stroke-width="4" fill="none" stroke-linecap="round"/>
     <path d="M16 96 Q100 6 184 96 Q100 122 16 96Z" fill="#8c3ab8"/>
     <path d="M16 96 Q100 6 184 96 Q100 66 16 96Z" fill="#a855d8"/>
     <circle cx="66" cy="62" r="13" fill="#f2e2f8"/><circle cx="118" cy="44" r="10" fill="#f2e2f8"/><circle cx="146" cy="74" r="8" fill="#f2e2f8"/><circle cx="40" cy="84" r="7" fill="#f2e2f8"/>
     <circle cx="82" cy="196" r="11" fill="#b565d8"/><circle cx="122" cy="222" r="8" fill="#8fd14f"/><circle cx="100" cy="240" r="6" fill="#f2a03c"/>`,
  };
  return `<svg viewBox="0 0 200 285" height="${H}" width="${Math.round(H*200/285)}">${bodies[kind]||bodies.crow}</svg>`;
}
