/* motor do app Preço de Festa (cópia de partes do index.html do app) */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{if(typeof v==='number')return isFinite(v)?v:0;const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
const numIn=num;
const brl=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const brl0=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0,minimumFractionDigits:0});
const nf=(v,d=0)=>(+v||0).toLocaleString('pt-BR',{maximumFractionDigits:d});
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=(n,l=2)=>String(n).padStart(l,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>iso(new Date());
const pd=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const dd=s=>s?pd(s).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):'';
const dl=s=>s?pd(s).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}):'';
const dfull=s=>s?pd(s).toLocaleDateString('pt-BR'):'';
const daysTo=s=>Math.round((pd(s)-pd(today()))/864e5);
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const MESL=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const first=s=>String(s||'').trim().split(/\s+/)[0]||'';
const onlyDig=s=>String(s||'').replace(/\D/g,'');
const waNum=s=>{let d=onlyDig(s);if(!d)return'';if(d.length<=11)d='55'+d;return d};
const roundUp=(v,st)=>{st=num(st)||1;return Math.ceil((v-1e-9)/st)*st};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const joinE=a=>a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:(a[0]||'');
const md2dm=s=>s?s.slice(3,5)+'/'+s.slice(0,2):'';
const dm2md=s=>{const m=String(s).match(/(\d{1,2})\D+(\d{1,2})/);return m?pad(m[2])+'-'+pad(m[1]):''};

const TIPOS={
 pm:{n:'Pegue e monte',d:'Cliente retira e monta',retira:true,prep:1.5,mont:0,desm:0,viag:0,ret:-1,dev:1},
 mini:{n:'Mini festa',d:'Você leva e monta',prep:1.5,mont:2,desm:1,viag:2,ret:0,dev:0},
 comp:{n:'Decoração completa',d:'Festa no salão',prep:3,mont:4,desm:2,viag:2,ret:0,dev:0},
 mesa:{n:'Mesa posta',d:'Mesa decorada',prep:1,mont:1.5,desm:1,viag:2,ret:0,dev:0},
 bal:{n:'Só balões',d:'Arco, painel, coluna',prep:2,mont:1.5,desm:0,viag:1,ret:0,dev:0}
};
const ORIG=['Instagram','WhatsApp','Indicação','Já é cliente','Google','Facebook','Feira ou evento','Outro'];
const SIZES=['5','9','11','16'];
const defCfg=()=>({nome:'',logo:'',lw:0,lh:0,cor:'#952249',layout:'classico',whats:'',insta:'',cidade:'',pix:'',pixTipo:'auto',pixNome:'',pixCidade:'',
 hora:30,lucro:30,km:1.1,taxa:4.5,sinal:50,validade:7,arred:10,festas:8,meta:0,hig:1,pin:'',
 fixos:[{id:uid(),n:'MEI (DAS)',v:76},{id:uid(),n:'Internet e celular',v:90},{id:uid(),n:'Reposição e produtos de limpeza',v:60}],
 dSab:10,dDom:5,dUtil:-10,altas:[{id:uid(),n:'Dezembro e festas de fim de ano',ini:'12-01',fim:'12-31',pct:10},{id:uid(),n:'Dia das Crianças',ini:'10-01',fim:'10-12',pct:10}],
 urgDias:5,urgPct:15,parc:[4.5,6.5,7.5,8.5,9.5,10.5],parcMax:3,
 bairros:[],
 pag:'Pix, dinheiro ou cartão (cartão com acréscimo da taxa da maquininha).',
 cond:'A data só fica reservada após o pagamento do sinal.\nO restante é pago até o dia da retirada (pegue e monte) ou da montagem.\nPeças danificadas ou não devolvidas são cobradas pelo valor de reposição.',
 naoInc:'Bolo, doces, salgados e bebidas não estão inclusos.',
 multa1:10,multa2:30,prazo:30,atraso:20,devHora:'12:00',
 simples:false,fonte:'n',capDia:1,cuidados:'Não use cola quente, fita adesiva ou pregos nas peças.\nNão deixe velas ou faíscas perto dos painéis e tecidos.\nLimpe só com pano seco.\nGuarde cada peça na embalagem em que ela veio.\nSe algo quebrar, me avise antes da devolução.',
 bal:{'5':{pac:50,p:12},'9':{pac:50,p:16},'11':{pac:50,p:22},'16':{pac:10,p:18}}
});

let S=null;

const P=id=>S&&S.pecas.find(p=>p.id===id), K=id=>S&&S.kits.find(k=>k.id===id), O=id=>S&&S.orcs.find(o=>o.id===id);
const sumFix=()=>S.cfg.fixos.reduce((a,f)=>a+num(f.v),0);


function newOrc(tipo='pm'){const t=TIPOS[tipo],c=S.cfg;S.seq=(S.seq||0)+1;
 return{id:uid(),num:S.seq,status:'rascunho',criado:today(),tipo,cli:{nome:'',whats:''},data:'',hora:'',local:'',bairro:'',tema:'',homen:'',idade:'',origem:'',
  retDate:'',devDate:'',itens:[],retira:!!t.retira,prep:t.prep,mont:t.mont,desm:t.desm,ajud:0,diaria:120,km:8,viag:t.viag,freteFixo:0,extra:0,
  lucro:c.lucro,taxa:0,desconto:0,preco:0,sinal:c.sinal,obs:'',brief:{},refs:[],opts:[],optNome:'',adds:[],pags:[],danos:[],sep:{}}}


/* ================= cálculo ================= */
function expand(o){const pecas={};let mat=0,bal=0,kitH=0;
 for(const it of o.itens||[]){const q=num(it.q)||1;
  if(it.t==='kit'){const k=K(it.ref);if(!k)continue;for(const x of k.pecas)pecas[x.id]=(pecas[x.id]||0)+num(x.q)*q;for(const m of k.mats)mat+=num(m.v)*q;kitH+=num(k.horas)*q}
  else if(it.t==='peca')pecas[it.ref]=(pecas[it.ref]||0)+q;
  else if(it.t==='mat'||it.t==='parc')mat+=num(it.v)*q;
  else if(it.t==='bal')bal+=num(it.v)*q}
 return{pecas,mat,bal,kitH}}
function dataAdj(o){const c=S.cfg,a=[];if(!o.data)return a;const wd=pd(o.data).getDay();
 if(wd===6&&num(c.dSab))a.push(['Sábado',num(c.dSab)]);else if(wd===0&&num(c.dDom))a.push(['Domingo',num(c.dDom)]);else if(wd>=1&&wd<=5&&num(c.dUtil))a.push(['Dia de semana',num(c.dUtil)]);
 const md=o.data.slice(5);for(const t of c.altas||[]){if(!t.ini||!t.fim||!num(t.pct))continue;const inR=t.ini<=t.fim?(md>=t.ini&&md<=t.fim):(md>=t.ini||md<=t.fim);if(inR){a.push([t.n||'Alta temporada',num(t.pct)]);break}}
 const ant=Math.round((pd(o.data)-pd(o.criado||today()))/864e5);if(ant>=0&&ant<num(c.urgDias)&&num(c.urgPct))a.push([`Em cima da hora (${ant} dia${ant===1?'':'s'})`,num(c.urgPct)]);
 return a}
function calc(o){
 const c=S.cfg,e=expand(o);let desg=0;
 for(const id in e.pecas){const p=P(id);if(p)desg+=e.pecas[id]*num(p.custo)/Math.max(1,num(p.vida))}
 const horas=num(o.prep)+num(o.mont)+num(o.desm)+e.kitH,trab=horas*num(c.hora),ajud=num(o.ajud)*num(o.diaria);
 const frete=o.retira?0:(num(o.freteFixo)>0?num(o.freteFixo):num(o.km)*2*num(o.viag)*num(c.km));
 const fixos=sumFix()/Math.max(1,num(c.festas)),extra=num(o.extra);
 const ad=(o.adds||[]).filter(x=>x.on),addV=ad.reduce((s,x)=>s+num(x.v),0),addC=ad.reduce((s,x)=>s+num(x.c),0);
 const base0=e.mat+e.bal+desg+trab+ajud+frete+fixos+extra,custo=base0+addC;
 const L=num(o.lucro)/100,T=num(o.taxa)/100,div=Math.max(.05,1-L-T),adj=dataAdj(o),adjP=adj.reduce((s,x)=>s+x[1],0);
 const sug=roundUp(base0/div*(1+adjP/100),c.arred),min=Math.ceil(base0/Math.max(.05,1-T));
 let tab=0,allKits=(o.itens||[]).length>0;for(const it of o.itens||[]){if(it.t==='kit'&&num(K(it.ref)?.preco)>0)tab+=num(K(it.ref).preco)*(num(it.q)||1);else allKits=false}
 const base=num(o.preco)>0?num(o.preco):sug,final=Math.max(0,base-num(o.desconto))+addV,taxaV=final*T,lucroV=final-taxaV-custo;
 const sinalV=Math.round(final*num(o.sinal))/100,danos=(o.danos||[]).reduce((s,x)=>s+num(x.v),0),receb=(o.pags||[]).reduce((s,x)=>s+num(x.v),0);
 return{e,desg,horas,trab,ajud,frete,fixos,extra,mat:e.mat,bal:e.bal,custo,sug,min,adj,adjP,tab:allKits?tab:0,base,addV,final,taxaV,lucroV,bolso:lucroV+trab,sinalV,saldo:final-sinalV,danos,receb,falta:Math.max(0,Math.round((final+danos-receb)*100)/100)}}
const optPrice=(o,itens)=>calc(Object.assign({},o,{itens,preco:0,desconto:0,adds:[]})).final;

const BT={org:{n:'Arco orgânico',u:'m',s:'m',lv:[22,28,35],mix:{'5':30,'9':25,'11':40,'16':5},h:'Desconstruído, balões de vários tamanhos'},
 cla:{n:'Arco clássico',u:'m',s:'m',lv:[12,16,20],mix:{'5':0,'9':0,'11':100,'16':0},h:'Cachos de 4 balões iguais'},
 col:{n:'Coluna',u:'m de altura',s:'m',lv:[12,16,20],mix:{'5':0,'9':0,'11':100,'16':0},h:'Mais 1 balão grande no topo',top:1},
 pai:{n:'Painel / parede',u:'m²',s:'m²',lv:[35,45,60],mix:{'5':35,'9':30,'11':30,'16':5},h:'Parede cheia de balões'},
 cen:{n:'Centro de mesa',u:'arranjos',s:'arranjo',lv:[3,5,7],mix:{'5':40,'9':0,'11':60,'16':0},h:'Arranjos pequenos'}};
function bcDef(){return{tp:'org',med:3,lv:1,dens:0,perda:10,mix:null,cores:[{n:'Rosa',c:'#E79AB4',p:50},{n:'Dourado',c:'#D4AF37',p:30},{n:'Branco',c:'#F4F1EC',p:20}],apoio:15}}
function bcCalc(b){const t=BT[b.tp],dens=num(b.dens)||t.lv[b.lv],mix=b.mix||t.mix;
 const tot=Math.ceil(num(b.med)*dens*(1+num(b.perda)/100)),tm=SIZES.reduce((a,s)=>a+num(mix[s]),0)||1,por={};
 SIZES.forEach(s=>{por[s]=Math.ceil(tot*num(mix[s])/tm)});if(t.top&&num(b.med)>0)por['16']+=1;
 const c=S.cfg.bal;let custo=0;const pac={};SIZES.forEach(s=>{if(por[s]){pac[s]=Math.ceil(por[s]/Math.max(1,num(c[s].pac)));custo+=pac[s]*num(c[s].p)}});
 custo+=num(b.apoio);const total=SIZES.reduce((a,s)=>a+por[s],0),ct=b.cores.reduce((a,x)=>a+num(x.p),0)||1;
 return{dens,por,pac,custo,total,cores:b.cores.map(x=>({...x,q:Math.round(total*num(x.p)/ct)}))}}

const normT=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();

const NUMW={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,meio:.5,meia:.5};
const MESN={janeiro:1,fevereiro:2,marco:3,abril:4,maio:5,junho:6,julho:7,agosto:8,setembro:9,outubro:10,novembro:11,dezembro:12};
const WDN={domingo:0,segunda:1,terca:2,quarta:3,quinta:4,sexta:5,sabado:6};
const NUMRX='(\\d+(?:[.,]\\d+)?|'+Object.keys(NUMW).join('|')+')';
const toN=s=>{s=String(s||'').trim();if(NUMW[s]!==undefined)return NUMW[s];return parseFloat(s.replace(',','.'))||0};
const capW=s=>String(s||'').trim().split(/\s+/).map(w=>/^(de|da|do|das|dos|e)$/i.test(w)?w.toLowerCase():w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
const STOPN=/^(tema|dia|de|da|do|festa|pegue|mini|com|aniversario|niver|no|na|e|que|pra|para|um|uma|mais|kit|decoracao|completa|arco|as|a|o|whatsapp|zap|telefone|numero|cliente|orcamento|anos?|cha|montar|levar|buscar|ela|ele|mim|voce|minha|meu|amanha|sabado|domingo|segunda|terca|quarta|quinta|sexta|proximo|proxima|semana|mes|retirar|entregar|casa|salao|ate|sem|so)$/;
function nextDate(d,m){const t=pd(today());let dt=new Date(t.getFullYear(),m-1,d);if(dt<t)dt=new Date(t.getFullYear()+1,m-1,d);return iso(dt)}
const escRx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function capFrom(raw,t,frag,from){const st=t.indexOf(frag,from||0);return st<0?capW(frag):capW(raw.substr(st,frag.length))}
function parseVoz(raw){
 raw=String(raw||'').replace(/\s+/g,' ').trim();const t=normT(raw),R={tipo:'',nome:'',whats:'',tema:'',homen:'',idade:'',data:'',hora:'',bairro:null,retira:null,itens:[],chips:[],av:[],ok:false};
 if(!t)return R;
 const tn=t.replace(/\b(vinte|trinta) e (um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove)\b/g,(m,a,b)=>String(NUMW[a]+NUMW[b]));
 // tipo
 if(/pegue[ -]?e[ -]?monte|pegue monte|pega e monta/.test(t))R.tipo='pm';
 else if(/mini ?(festa|table|tabel)/.test(t))R.tipo='mini';
 else if(/decoracao completa|festa completa|\bno salao\b/.test(t))R.tipo='comp';
 else if(/mesa posta/.test(t))R.tipo='mesa';
 else if(/(so|apenas|somente) (de )?(balao|baloes)/.test(t))R.tipo='bal';
 // whatsapp
 const ws=raw.match(/(?:\(?\d{2}\)?[\s.-]*)9?\s?\d{4}[\s.-]?\d{4}/);if(ws){const d=ws[0].replace(/\D/g,'');if(d.length>=10&&d.length<=11)R.whats=d.length===11?`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`:`(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`}
 // cliente
 for(const cm of t.matchAll(/\b(?:cliente|(?:orcamento )?(?:para|pra)(?: a| o)?)\s+([a-z]+(?: [a-z]+)?)/g)){const ws2=[];for(const w of cm[1].split(' ')){if(STOPN.test(w))break;ws2.push(w)}if(ws2.length){R.nome=capFrom(raw,t,ws2.join(' '),cm.index);break}}
 // tema
 const tm=t.match(/\btema (?:de |do |da )?(.+?)(?=,|\.|;| para | pra | dia | no dia | com | mais | e (?:um|uma|dois|duas|arco|o|a|\d)| aniversario| niver| festa| kit| pegue| do | da | \d|$)/);
 if(tm){const cut=tm[1].replace(new RegExp('\\s(?:(?:\\d+|primeiro|'+Object.keys(NUMW).join('|')+')(?: e [a-z]+)? de (?:'+Object.keys(MESN).join('|')+')|dia|amanha|depois|sabado|domingo|segunda|terca|quarta|quinta|sexta|whatsapp|as \\d).*$'),'').replace(/[.,;]+$/,'');if(cut)R.tema=capFrom(raw,t,cut,tm.index)}
 // aniversariante e idade
 const am=t.match(/(?:aniversario|niver|festa|aniversariante|mesversario|batizado) (?:do|da) ([a-z]+)/)||t.match(/\banos? (?:do|da) ([a-z]+)/);
 if(am&&!STOPN.test(am[1]))R.homen=capFrom(raw,t,am[1],am.index);
 const im=tn.match(new RegExp('\\b'+NUMRX+' anos?\\b'));
 if(im){R.idade=String(toN(im[1]));if(!R.homen){const bf=tn.slice(0,im.index).trim().split(' ');let w=bf[bf.length-1];if(/^(de|faz|com|que)$/.test(w))w=bf[bf.length-2];if(w&&!STOPN.test(w)&&!/\d/.test(w)&&!normT(R.tema).split(' ').includes(w))R.homen=capFrom(raw,t,w,Math.max(0,t.lastIndexOf(w,im.index+20)-1))}}
 // data
 let dm=tn.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
 if(dm){const d=+dm[1],m=+dm[2];if(d>=1&&d<=31&&m>=1&&m<=12){if(dm[3]){let y=+dm[3];if(y<100)y+=2000;R.data=iso(new Date(y,m-1,d))}else R.data=nextDate(d,m)}}
 if(!R.data){dm=tn.match(new RegExp('\\b(\\d{1,2}|primeiro|'+Object.keys(NUMW).join('|')+') de ('+Object.keys(MESN).join('|')+')\\b'));if(dm){const d=dm[1]==='primeiro'?1:toN(dm[1]);if(d>=1&&d<=31)R.data=nextDate(d,MESN[dm[2]])}}
 if(!R.data){dm=tn.match(/\bdia (\d{1,2})\b/);if(dm){const d=+dm[1],h=pd(today());let dt=new Date(h.getFullYear(),h.getMonth(),d);if(dt<h)dt=new Date(h.getFullYear(),h.getMonth()+1,d);if(d>=1&&d<=31)R.data=iso(dt)}}
 if(!R.data){if(/depois de amanha/.test(t))R.data=addD(today(),2);else if(/\bamanha\b/.test(t))R.data=addD(today(),1);else{const wd=t.match(/\b(?:(?:no|na|neste|nesse|este|esse|proximo|proxima)\s+)?(domingo|segunda|terca|quarta|quinta|sexta|sabado)\b/);if(wd){const c0=pd(today()).getDay();let n=(WDN[wd[1]]-c0+7)%7;if(n===0)n=7;R.data=addD(today(),n)}}}
 // hora
 const hm=tn.match(/\b(?:as|a partir das|horario das|comeca as)\s+(\d{1,2})(?:[:h](\d{2}))?\s*(?:h|horas?)?(\s*da\s+(?:tarde|noite))?/)||tn.match(/\b(\d{1,2})\s*(?:h|horas)\s*(\d{2})?\b(\s*da\s+(?:tarde|noite))?/);
 if(hm){let h=+hm[1];const mi=hm[2]?+hm[2]:0;if(hm[3]&&h<12)h+=12;if(h>=6&&h<=23&&mi<60)R.hora=pad(h)+':'+pad(mi)}
 // bairro e retirada
 for(const b of S.cfg.bairros){const bn=normT(b.n);if(bn&&new RegExp('\\b'+escRx(bn)+'\\b').test(t)){R.bairro=b;break}}
 if(/\b(retira|retirada|vai buscar|busca no atelie|ela busca|ele busca)\b/.test(t))R.retira=true;
 if(/\b(eu levo|levar e montar|com montagem|eu monto|montar no local|entrega e montagem)\b/.test(t))R.retira=false;
 // kits
 const GEN=/^(kit|pegue|e|monte|de|da|do|decoracao|festa|mini|completa|com|o|a|para|pra|table)$/;let kitHit=false;
 for(const k of S.kits){const kn=normT(k.nome),tok=kn.split(/\s+/).filter(w=>w.length>2&&!GEN.test(w));if(!tok.length)continue;
  if(t.includes(kn)||tok.every(w=>new RegExp('\\b'+escRx(w.replace(/s$/,''))+'s?\\b').test(t))){const qm=tn.match(new RegExp('\\b'+NUMRX+' (?:kits? )?'+escRx(tok[0])));
   R.itens.push({id:uid(),t:'kit',ref:k.id,q:qm?Math.max(1,Math.round(toN(qm[1]))):1});kitHit=true;if(!R.tipo)R.tipo=k.tipo}}
 if(!kitHit&&R.tipo){const ks=S.kits.filter(k=>k.tipo===R.tipo);if(ks.length===1){R.itens.push({id:uid(),t:'kit',ref:ks[0].id,q:1});kitHit=true;R.av.push(`Usei o kit ${ks[0].nome}, o único de ${TIPOS[R.tipo].n.toLowerCase()} cadastrado.`)}}
 // balões
 const brx=new RegExp('\\b(arco(?!\\s+de\\s+(?:ferro|metal|madeira))|meio arco|guirlanda|colunas?|painel de baloes|parede de baloes|centro de mesa)(?:\\s+(?:de\\s+)?(?:baloes|balao|organico|desconstruido|bexigas?))*(?:\\s+(?:de|com)\\s+'+NUMRX+'(?:\\s+e\\s+meio)?\\s*(metros?|m2|m)?\\b(?:\\s+e\\s+meio)?)?','g');let bm,semB=tn;
 while((bm=brx.exec(tn))){const w=bm[1],tp=/coluna/.test(w)?'col':/painel|parede/.test(w)?'pai':/centro/.test(w)?'cen':'org';let med=bm[2]?toN(bm[2])+(/e meio/.test(bm[0])?.5:0):0;
  if(!med){med=tp==='cen'?3:2;R.av.push(`${BT[tp].n} sem tamanho: usei ${nf(med,1)} ${BT[tp].u}. Ajuste no orçamento.`)}
  if(w==='colunas'&&!bm[2])med*=2;const b={...bcDef(),tp,med},r=bcCalc(b);
  R.itens.push({id:uid(),t:'bal',n:`${BT[tp].n} ${nf(med,1)} ${BT[tp].u}`,v:Math.round(r.custo*100)/100,q:1,por:r.por});semB=semB.replace(bm[0],' ')}
 // peças
 for(const p of S.pecas){const pn=normT(p.nome).replace(/\s*\(.*\)/,'').replace(/^(trio|kit|par|jogo|conjunto) de /,'');const head=pn.split(/\s/)[0].replace(/s$/,'');if(head.length<4)continue;
  if(['arco','coluna','balao','capa','estrutura'].includes(head)&&!semB.includes(pn))continue;
  const re=new RegExp('(?:\\b(mais|extra|adicional)\\s+)?(?:\\b'+NUMRX+'\\s+)?(?:(?:trios?|pares?|jogos?|kits?)\\s+de\\s+)?\\b'+escRx(head)+'(?:s|es)?\\b(?!\\s+(?:de\\s+bal|posta))','g');let m,q=0,extra=false,nd=false;
  while((m=re.exec(semB))){if(m[1])extra=true;if(m[2]){q+=toN(m[2]);nd=true}else q+=1}
  if(!q||(kitHit&&!extra&&!nd))continue;R.itens.push({id:uid(),t:'peca',ref:p.id,q:Math.max(1,Math.round(q))})}
 if(!R.tipo)R.tipo=R.itens.length&&R.itens.every(i=>i.t==='bal')?'bal':'pm';
 const C=R.chips;C.push(['Tipo',TIPOS[R.tipo].n]);if(R.nome)C.push(['Cliente',R.nome]);if(R.whats)C.push(['WhatsApp',R.whats]);if(R.tema)C.push(['Tema',R.tema]);
 if(R.homen||R.idade)C.push(['Aniversariante',[R.homen,R.idade&&R.idade+' ano'+(R.idade==='1'?'':'s')].filter(Boolean).join(', ')]);
 if(R.data)C.push(['Data',dfull(R.data)+(R.hora?' às '+R.hora:'')]);else if(R.hora)C.push(['Horário',R.hora]);
 if(R.bairro)C.push(['Frete',R.bairro.n+' · '+brl0(R.bairro.v)]);if(R.retira===true)C.push(['Entrega','Cliente retira']);
 for(const i of R.itens)C.push([i.t==='kit'?'Kit':i.t==='peca'?'Peça':'Balões',i.t==='kit'?(i.q>1?i.q+'× ':'')+(K(i.ref)?.nome||''):i.t==='peca'?(i.q>1?i.q+'× ':'')+(P(i.ref)?.nome||''):i.n+' · custo '+brl0(i.v)]);
 if(!R.itens.length)R.av.push('Não reconheci nenhum kit, peça ou balão. Fale o nome do kit do jeito que está cadastrado no app.');
 R.ok=R.itens.length>0||!!(R.nome||R.data||R.tema);return R}

function setTipo(o,v){const t=TIPOS[v];Object.assign(o,{tipo:v,retira:!!t.retira,prep:t.prep,mont:t.mont,desm:t.desm,viag:t.viag});if(o.data){o.retDate=addD(o.data,t.ret);o.devDate=addD(o.data,t.dev)}}
