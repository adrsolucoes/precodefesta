/* Mascote Preço de Festa (balãozinho). Desenho em SVG, poses e boca. */
(function(){
const W='#952249',WD='#6d1534',WL='#c23a68',G='#FFD27A',G2='#E2B54E',INK='#2a0a17';
const POSES={
 oi:{nome:'Oi',fala:'Oi! Me diz: qual é o seu <em>nome</em>?',
  L:'M54 150 Q34 170 42 192',hl:[42,194],R:'M186 146 Q214 120 210 90',hr:[210,86],wave:true,boca:'sorri'},
 pensa:{nome:'Pergunta',fala:'Como você faz o orçamento <em>hoje</em>?',
  L:'M54 150 Q34 170 42 192',hl:[42,194],R:'M186 152 Q206 176 172 178',hr:[168,177],prop:'duvida',boca:'o'},
 mostra:{nome:'Mostra a tela',fala:'Olha aqui: <em>frete</em> e montagem na conta.',
  L:'M54 150 Q34 170 42 192',hl:[42,194],R:'M186 146 Q212 142 224 124',hr:[226,121],olhar:5,boca:'sorri'},
 mic:{nome:'Teste de voz',fala:'Toca no <em>microfone</em> e fala.',
  L:'M54 150 Q34 170 42 192',hl:[42,194],R:'M186 154 Q206 190 184 194',hr:[182,194],prop:'mic',boca:'sorri'},
 conta:{nome:'Preço',fala:'Um pagamento só, <em>sem mensalidade</em>.',
  L:'M54 150 Q30 160 40 132',hl:[40,128],R:'M186 150 Q210 160 200 132',hr:[200,128],prop:'moeda',boca:'sorri'},
 festa:{nome:'Aprovou!',fala:'A cliente <em>aprovou</em>!',
  L:'M54 146 Q30 118 36 88',hl:[36,84],R:'M186 146 Q210 118 204 88',hr:[204,84],prop:'confete',boca:'aberta',olhos:'feliz'},
 joia:{nome:'Final',fala:'Toca no botão e <em>faz o seu</em>.',
  L:'M54 150 Q34 170 42 192',hl:[42,194],R:'M186 150 Q214 150 222 128',hr:[222,124],prop:'joia',boca:'sorri',olhos:'pisca'}
};
function boca(t){
 if(t==='o')return `<ellipse cx="120" cy="158" rx="6" ry="7" fill="${INK}"/>`;
 if(t==='aberta')return `<path d="M106 152 Q120 172 134 152 Z" fill="${INK}"/><path d="M113 162 Q120 168 127 162 Q120 158 113 162" fill="#ff7aa0"/>`;
 return `<path d="M108 153 Q120 165 132 153" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`}
function olhos(t,dx){dx=dx||0;
 if(t==='feliz')return `<path d="M90 132 Q99 120 108 132" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M132 132 Q141 120 150 132" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
 const e=(x)=>`<g class="olho"><ellipse cx="${x+dx}" cy="128" rx="9.5" ry="12.5" fill="${INK}"/><circle cx="${x+dx+3.5}" cy="123" r="3.6" fill="#fff"/><circle cx="${x+dx-3}" cy="133" r="1.6" fill="#fff" opacity=".8"/></g>`;
 if(t==='pisca')return e(99)+`<path d="M132 130 Q141 136 150 130" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
 return e(99)+e(141)}
function prop(p){
 if(p==='mic')return `<g transform="rotate(-30 176 178)"><rect x="170" y="166" width="12" height="36" rx="6" fill="#efe3e8" stroke="#6d1534" stroke-width="2"/><circle cx="176" cy="160" r="16" fill="${G}"/><path d="M164 154h24M162 160h28M164 166h24" stroke="${G2}" stroke-width="2"/></g>`;
 if(p==='moeda')return `<g class="flut"><circle cx="186" cy="50" r="19" fill="${G}" stroke="${G2}" stroke-width="3"/><text x="186" y="57" text-anchor="middle" font-family="Sora,Inter,sans-serif" font-weight="800" font-size="19" fill="#8a5a0a">R$</text></g>`;
 if(p==='duvida')return `<g class="flut"><circle cx="190" cy="52" r="20" fill="#ffffff" opacity=".95"/><circle cx="174" cy="74" r="5" fill="#fff" opacity=".95"/><text x="190" y="61" text-anchor="middle" font-family="Sora,Inter,sans-serif" font-weight="800" font-size="25" fill="${W}">?</text></g>`;
 if(p==='confete'){let s='';const C=[G,'#ff7aa0','#fff',G2,'#7fd6ff'];for(let i=0;i<16;i++){const x=26+((i*53)%188),y=14+((i*37)%60),r=(i*47)%180;s+=`<rect class="conf" style="animation-delay:${(i%5)*.12}s" x="${x}" y="${y}" width="7" height="12" rx="2" fill="${C[i%5]}" transform="rotate(${r} ${x} ${y})"/>`}return s}
 if(p==='joia')return `<rect x="216" y="100" width="11" height="22" rx="5.5" fill="${WL}" stroke="${WD}" stroke-width="3"/>`;
 return ''}
function mascote(k,opt){const p=POSES[k];opt=opt||{};const id='g'+Math.random().toString(36).slice(2,7);
 const hand=(h)=>`<circle cx="${h[0]}" cy="${h[1]}" r="11" fill="${WL}" stroke="${WD}" stroke-width="3"/>`;
 return `<svg viewBox="0 0 240 300" xmlns="http://www.w3.org/2000/svg" class="m ${opt.anim?'anim':''}">
<defs><radialGradient id="${id}b" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#e2557f"/><stop offset=".55" stop-color="${W}"/><stop offset="1" stop-color="#5e1230"/></radialGradient>
<linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${G}"/><stop offset="1" stop-color="${G2}"/></linearGradient></defs>
${prop(p.prop==='confete'?'confete':'')}
<ellipse cx="120" cy="288" rx="46" ry="7" fill="#000" opacity=".28" class="sombra"/>
<g class="corpo">
<path d="M120 214 C118 240 128 256 116 286" fill="none" stroke="${G2}" stroke-width="2.5" stroke-linecap="round" class="fio"/>
<path d="M${p.L.slice(1)}" fill="none" stroke="${WD}" stroke-width="7" stroke-linecap="round"/>${hand(p.hl)}
<g class="${p.wave?'aceno':''}" style="transform-origin:186px 146px"><path d="M${p.R.slice(1)}" fill="none" stroke="${WD}" stroke-width="7" stroke-linecap="round"/>${hand(p.hr)}${p.prop==='joia'?prop('joia'):''}</g>
<path d="M111 216 L129 216 L120 206 Z" fill="${WD}"/>
<ellipse cx="120" cy="132" rx="72" ry="82" fill="url(#${id}b)"/>
<ellipse cx="88" cy="88" rx="20" ry="30" fill="#fff" opacity=".28" transform="rotate(-24 88 88)"/>
<ellipse cx="80" cy="76" rx="6" ry="9" fill="#fff" opacity=".7" transform="rotate(-24 80 76)"/>
<g transform="rotate(14 120 56)"><path d="M96 62 L144 62 L122 4 Z" fill="url(#${id}h)"/><path d="M104 44 L137 44 M111 26 L131 26" stroke="${W}" stroke-width="5" opacity=".75"/><ellipse cx="120" cy="62" rx="25" ry="5" fill="${G2}"/><circle cx="122" cy="4" r="8" fill="#fff"/></g>
<g class="rosto">${olhos(p.olhos,p.olhar)}
<ellipse cx="82" cy="152" rx="10" ry="6.5" fill="#ff8fb3" opacity=".55"/><ellipse cx="158" cy="152" rx="10" ry="6.5" fill="#ff8fb3" opacity=".55"/>
<g class="boca">${boca(p.boca)}</g></g>
${p.prop&&!['confete','joia'].includes(p.prop)?prop(p.prop):''}
</g></svg>`}
const css=document.createElement('style');css.textContent=`
.m.anim .corpo{animation:flut 2.6s ease-in-out infinite;transform-origin:120px 150px}
.m.anim .sombra{animation:somb 2.6s ease-in-out infinite;transform-origin:120px 288px}
.m.anim .olho{animation:pisca 4.2s infinite;transform-origin:120px 128px;transform-box:fill-box}
.m.anim .aceno{animation:aceno .9s ease-in-out infinite}
.m.anim .flut{animation:flut 1.8s ease-in-out infinite}
.m.anim .conf{animation:conf 1.6s ease-in infinite}
.m.anim .fio{animation:fio 2.6s ease-in-out infinite;transform-origin:120px 214px}
@keyframes flut{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes somb{0%,100%{transform:scaleX(1);opacity:.28}50%{transform:scaleX(.86);opacity:.18}}
@keyframes pisca{0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.1)}}
@keyframes aceno{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}
@keyframes conf{0%{transform:translateY(-10px);opacity:0}15%{opacity:1}100%{transform:translateY(90px);opacity:0}}
@keyframes fio{0%,100%{transform:rotate(0)}50%{transform:rotate(4deg)}}`;document.head.appendChild(css);

window.Mascote={POSES,svg:mascote,boca};
})();
