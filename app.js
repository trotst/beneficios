{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const IC={subir:'M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2',mas:'M4 4h16v16H4zM12 8v8M8 12h8',dia:'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',apps:'M10.5 4a6.5 6.5 0 1 0 .01 0M15.5 15.5 21 21',elegir:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',baja:'M6 9l6 6 6-6',entra:'M9 6l6 6-6 6',atras:'M15 6l-6 6 6 6',ok:'M5 12l5 5 9-10',fuera:'M9 5H5v14h14v-4M13 4h7v7M20 4l-9 9',Comida:'M7 3v6a2 2 0 0 0 4 0V3M9 11v10M17 21V3c-2 1-3 4-3 8h3',Cine:'M4 9h16v11H4zM4 9l1-5 15 0v5M10 4 8 9M15 4l-2 5',Bencina:'M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3 21h13M8 7h3v4H8zM14 12h2v5a1.5 1.5 0 0 0 3 0V9l-3-3',Delivery:'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',Transporte:'M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8 14h.01M16 14h.01',Compras:'M5 8h14l1 12H4zM9 11V7a3 3 0 0 1 6 0v4',Salud:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',Panoramas:'M3 19l6-11 4 7 2-3 6 7zM17 5.5a1.5 1.5 0 1 0 .01 0',Otros:'M5 12h.01M12 12h.01M19 12h.01'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);

/* ---------- catálogo ---------- */
// id, nombre, grupo, otros nombres, apps que se le parecen pero no prueban que la persona tenga esta suscripción o club
const SRV=[
['entel','Entel','Telefonía','club entel|app entel'],['wom','WOM','Telefonía',''],['claro','Claro','Telefonía','claro club|mi claro'],['movistar','Movistar','Telefonía','mi movistar|club movistar'],
['bchile','Banco de Chile','Bancos y tarjetas','mi banco|banco edwards|mi pass|bancochile'],['santander','Santander','Bancos y tarjetas','santander pass'],['bestado','BancoEstado','Bancos y tarjetas','cuentarut|banco estado'],['bci','Bci','Bancos y tarjetas','bci movil'],['liderbci','Lider Bci','Bancos y tarjetas','tarjeta lider'],['falabella','Banco Falabella / CMR','Bancos y tarjetas','banco falabella|cmr|cmr falabella','falabella'],['scotia','Scotiabank','Bancos y tarjetas',''],['cencosud','Cencosud Scotiabank','Bancos y tarjetas','tarjeta cencosud'],['consorcio','Banco Consorcio','Bancos y tarjetas','consorcio'],['ripley','Banco Ripley','Bancos y tarjetas','ripley'],['bice','Banco BICE','Bancos y tarjetas','bice'],['itau','Itaú','Bancos y tarjetas','banco itau'],['hites','Tarjeta Hites','Bancos y tarjetas','hites'],['tenpo','Tenpo','Bancos y tarjetas',''],['mach','MACHBANK','Bancos y tarjetas','mach'],['mpago','Mercado Pago','Bancos y tarjetas',''],['heroes','Prepago Los Héroes','Bancos y tarjetas','los heroes'],['mcard','Alguna Mastercard','Bancos y tarjetas','mastercard'],
['uberone','Uber One','Suscripciones','','uber|uber eats'],['peya','PedidosYa Plus','Suscripciones','','pedidosya|pedidos ya'],['meli','Meli+','Suscripciones','meli mas','mercado libre'],['jumbo','Jumbo Prime','Suscripciones','','jumbo'],
['andes','Caja Los Andes','Clubes y cajas','los andes'],['copec','App Copec / Copec Pay','Clubes y cajas','copec|copec pay|app copec'],['shell','App Shell','Clubes y cajas','shell|micopiloto|mi copiloto'],['aramco','App Aramco','Clubes y cajas','aramco|aramco estaciones|petrobras'],['muvi','Cinemark Muvi Club','Clubes y cajas','muvi club','cinemark'],['cinepolis','Club Cinépolis','Clubes y cajas','','cinepolis'],['cineplanet','Cineplanet Socio','Clubes y cajas','','cineplanet'],
['security','Banco Security','Bancos y tarjetas',''],['internacional','Banco Internacional','Bancos y tarjetas',''],['coopeuch','Coopeuch','Bancos y tarjetas','dale coopeuch'],['abc','Tarjeta ABC','Bancos y tarjetas','abc|abcdin|la polar'],['sbpay','SBpay','Bancos y tarjetas',''],['rutpay','Rutpay','Bancos y tarjetas',''],
['araucana','Caja La Araucana','Clubes y cajas','la araucana'],['cheroes','Caja Los Héroes','Clubes y cajas',''],['caja18','Caja 18','Clubes y cajas',''],['fullcopec','Full Copec','Clubes y cajas',''],['zurich','Mundo Zurich','Clubes y cajas','zurich'],
['buk','Buk','Beneficios del trabajo',''],['pluxee','Pluxee','Beneficios del trabajo','sodexo'],['edenred','Edenred','Beneficios del trabajo',''],['gointegro','GOintegro','Beneficios del trabajo',''],['achs','Mundo ACHS','Beneficios del trabajo','achs']];
// dependen de cada empresa y se ven solo con la cuenta del trabajador: no sirve buscarlos en internet
const TRAB=new Set(['buk','pluxee','edenred','gointegro']);
// página del portal que lista todo lo de cada entidad
const PORTAL={entel:'club-entel',wom:'wom',claro:'claro-club',movistar:'club-movistar',bchile:'banco-de-chile',santander:'banco-santander',bestado:'banco-estado',bci:'bci',liderbci:'lider-bci',falabella:'banco-falabella',scotia:'scotiabank',cencosud:'tarjeta-cencosud',ripley:'banco-ripley',bice:'banco-bice',itau:'banco-itau',tenpo:'tenpo',mach:'mach',mpago:'mercadopago',andes:'caja-los-andes',copec:'copec-pay',fullcopec:'full-copec',security:'banco-security',internacional:'banco-internacional',coopeuch:'coopeuch',abc:'tarjeta-abc',sbpay:'sbpay',rutpay:'rutpay',cheroes:'caja-los-heroes',araucana:'la-araucana',caja18:'caja-18',achs:'mundo-achs',zurich:'mundo-zurich'};
const COMO={entel:'Abre la App Entel, entra a Beneficios y elige este. Muestra en el comercio la pantalla con el código, junto con tu cédula. El código sirve solo el día en que lo pides. Si eres prepago, primero debes registrarte en entel.cl.'};
const CATS=['Comida','Cine','Bencina','Delivery','Transporte','Compras','Salud','Panoramas','Otros'];

/* ---------- fechas y vigencia ---------- */
const L='DLMXJVS',DN=['dom','lun','mar','mié','jue','vie','sáb'],MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mas=n=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)};
const deIso=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d)};
const corta=s=>{const d=deIso(s);return d.getDate()+' '+MES[d.getMonth()]+(d.getFullYear()===new Date().getFullYear()?'':' '+d.getFullYear())};
const fuente=b=>{let u='';try{const x=new URL(b.url);if(x.protocol==='https:'&&!x.username&&!x.port)u=x.href}catch{}return b.deCat?{n:u&&new URL(u).hostname.replace(/^www\./,''),u,d:cata[b.srv]?.fecha}:{n:'Agregado por ti',u,d:b.fecha}};
function vigencia(b,dia){
  if(b.inicia&&b.inicia>dia)return{e:'antes',t:'Desde el '+corta(b.inicia)};
  if(b.hasta){if(b.hasta<dia)return{e:'vencido',t:'Venció el '+corta(b.hasta)};if(b.hasta===iso(mas(0)))return{e:'hoy',t:'Vence hoy'};return{e:'ok',t:'Hasta el '+corta(b.hasta)}}
  const f=fuente(b);if(b.orig==='mano')return{e:'ok',t:'Sin fecha de término'};
  const h=iso(mas(0)),dd=f.d?(deIso(h)-deIso(f.d))/864e5:999;
  if(dd>45){const d=f.d?deIso(f.d):null;return{e:'conf',t:'Por confirmar'+(d?': dato de '+MES[d.getMonth()]+' '+d.getFullYear():'')}}
  return{e:'ok',t:'Sin fecha de término publicada'};
}


/* ---------- datos de la persona: quedan solo en su celular ---------- */
const LS='misben.v1';let docs={};
try{docs=JSON.parse(localStorage.getItem(LS)||'{}').docs||{}}catch{}
// lista que se actualiza sola: un archivo por entidad, más un índice con la cantidad de cada una
const LC='misben.cat',REG=['Arica y Parinacota','Tarapacá','Antofagasta','Atacama','Coquimbo','Valparaíso','Metropolitana',"O'Higgins",'Maule','Ñuble','Biobío','La Araucanía','Los Ríos','Los Lagos','Aysén','Magallanes y de la Antártica Chilena'];
let cata={},indice=null;
try{const g=JSON.parse(localStorage.getItem(LC)||'{}');cata=g.cata||{};indice=g.indice||null}catch{}
const auto=id=>Number(indice?.n?.[id])||0;
const vivos=id=>{const h=iso(mas(0));return Math.max(0,auto(id)-Object.entries(indice?.v?.[id]||{}).reduce((s,[f,n])=>s+(f<h?+n||0:0),0))};
const guardarCat=()=>{try{const m=new Set(mios());localStorage.setItem(LC,JSON.stringify({indice,cata:Object.fromEntries(Object.entries(cata).filter(([k])=>m.has(k)))}))}catch{}};
const TX=['com','big','det','dias','cat','hasta','nota','como','url','inicia','desde','con'];
const pulir=(i,srv,k)=>{const o={srv,k,deCat:1};for(const x of TX)o[x]=typeof i?.[x]==='string'?i[x]:'';for(const x of['hasta','inicia','desde'])if(!/^\d{4}-\d\d-\d\d$/.test(o[x]))o[x]='';if(!CATS.includes(o.cat))o.cat='Otros';o.com=o.com.replace(/([a-záéíóúñ]{3})-?[1-9]$/,'$1');if(Array.isArray(i?.reg))o.reg=i.reg;return o};
const leer=p=>fetch('datos/'+p+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null);
const vistos=new Set();let sinRed=false;
function recibir(id,n,d){
  const c=cata[id]||(cata[id]={fecha:'',partes:1,p:{}}),f=String(d.fecha||'');c.f||={};
  if(f<(c.f[n]||''))return;
  const antes=JSON.stringify([c.fecha,c.partes,c.p[n]]);
  c.f[n]=f;c.p[n]=(Array.isArray(d.items)?d.items:[]).map((i,j)=>pulir(i,id,'c-'+id+'-'+n+'-'+j)).filter(i=>i.com&&i.big);
  if(n===1){c.fecha=f;c.partes=Math.min(20,Number(d.partes)||1);for(let k=2;k<=c.partes;k++)seguirDoc(id,k)}
  if(antes!==JSON.stringify([c.fecha,c.partes,c.p[n]])){guardarCat();if(S.v)pintar()}
}
function recibirIndice(x){
  if(!x||!x.n||String(x.fecha||'')<(indice?.fecha||'')||JSON.stringify([x.fecha,x.n,x.v,x.r])===JSON.stringify([indice?.fecha,indice?.n,indice?.v,indice?.r])){seguir();return}
  indice={fecha:String(x.fecha||''),n:{...x.n},v:{...x.v},r:{...x.r}};guardarCat();seguir();if(S.v)pintar();
}
function seguirDoc(id,n){
  const p=n>1?id+'-'+n:id;
  if(!vistos.has(p)){vistos.add(p);leer(p).then(d=>{if(d)recibir(id,n,d)}).catch(()=>{vistos.delete(p);if(!sinRed){sinRed=true;if(S.v)pintar()}})}
}
const seguir=()=>{for(const id of mios())if(auto(id))seguirDoc(id,1)};
const deCata=id=>{const c=cata[id];return c?Object.entries(c.p||{}).filter(([n])=>+n<=c.partes).flatMap(([,x])=>x):[]};
const guardar=()=>{try{localStorage.setItem(LS,JSON.stringify({docs}))}catch{}};
const put=(k,d)=>{docs[k]=d;guardar();enlazar();if(k.startsWith('s-'))seguir()};
const del=k=>{delete docs[k];guardar();enlazar()};
// el enlace lleva las apps marcadas (después de #, así no viaja a ningún servidor): sirve para mandarlo y para que no se pierdan al instalarla
const enlace=()=>{const a=mios().filter(i=>SRV.some(s=>s[0]===i)),r=REG.indexOf(region());return location.pathname+(a.length?'#a='+a.join(',')+(r<0?'':'&r='+r):'')};
const enlazar=()=>{try{history.replaceState(history.state,'',enlace())}catch{}};
function importar(){
  if(mios().length)return;
  const p=new URLSearchParams(location.hash.slice(1)),a=(p.get('a')||'').split(',').filter(i=>SRV.some(s=>s[0]===i)),r=/^\d{1,2}$/.test(p.get('r')||'')?REG[+p.get('r')]:'';
  if(!a.length)return;for(const i of a)docs['s-'+i]={on:true};if(r)docs['c-region']={r};guardar();
}
const nombre=id=>SRV.find(s=>s[0]===id)?.[1]||docs['s-'+id]?.nombre||id;
const mios=()=>Object.keys(docs).filter(k=>k.startsWith('s-')).map(k=>k.slice(2)).sort((a,b)=>nombre(a).localeCompare(nombre(b),'es'));
const region=()=>docs['c-region']?.r||'';
const enRegion=b=>!region()||!b.reg||!b.reg.length||b.reg.includes(region());
const fijos=()=>mios().flatMap(deCata).filter(enRegion);
const todos=()=>[...fijos(),...Object.entries(docs).filter(([k])=>k.startsWith('b-')).map(([k,d])=>({...d,k,propio:1}))];
const reconocer=t=>{const n=norm(t);return n?SRV.find(s=>norm(s[1])===n||s[3].split('|').some(a=>a&&a===n)):null};
const parecida=t=>{const n=norm(t);return SRV.find(s=>(s[4]||'').split('|').some(a=>a&&a===n))};
const idDe=t=>reconocer(t)?.[0]||('x-'+slug(t));

/* ---------- vistas ---------- */
const S={v:'',ver:{},dia:0,cat:'',facil:false,app:'',qa:'',qe:'',form:null};
// qué complica cobrar un beneficio; vacío = basta con mostrar el código o pagar con la tarjeta
const PM=new WeakMap();
// descuentos de bencineras que además exigen una tarjeta (con = su id) o ser de un grupo (con = '*')
const falta=b=>!b.con?'':b.con==='*'?(/ para /.test(b.com)?'Solo para ese grupo':'Necesitas esa tarjeta'):docs['s-'+b.con]?'':'Necesitas '+nombre(b.con);
function pide(b){if(falta(b))return falta(b);if(!PM.has(b))PM.set(b,calcPide(b));return PM.get(b)}
function calcPide(b){
  const t=norm([b.big,b.det,b.nota].join(' ')),c=norm(b.como);
  if(/nuev[oa]s|primera (compra|suscripcion)/.test(t))return'Solo clientes nuevos';
  if(/compra minima|minim[ao] de|(compras?|pedidos?) sobre/.test(t))return'Compra mínima';
  if(/canje|cambia tus|puntos/.test(t)&&!/\b(acumula|suma)\b/.test(t))return'Usa tus puntos';
  if(/cupon|sorteo/.test(t+' '+c.replace(/sin cupon/g,''))||/registra tu/.test(c))return'Cupón o registro previo';
  if(/american express|platinum|black|signature|infinite|limitless|visa credito|solo con /.test(t))return'Tarjeta o plan específico';
  return'';
}
const pc=b=>/%$/.test(b.big)?parseInt(b.big)||0:0;
const orden=(a,b)=>!!pide(a)-!!pide(b)||(a.big==='Ver')-(b.big==='Ver')||a.dias.length-b.dias.length||pc(b)-pc(a);
const esNuevo=b=>!!b.desde&&edad(b.desde)<=14;
const edad=f=>Math.round((deIso(iso(mas(0)))-deIso(f))/864e5);
const DL=['los domingos','los lunes','los martes','los miércoles','los jueves','los viernes','los sábados'];
const cuando=s=>s==='*'?'Todos los días':!s?'Día no informado':s.length===1?'Solo '+DL[L.indexOf(s)]:(x=>'Los '+x.slice(0,-1).join(', ')+' y '+x.at(-1))([...'LMXJVSD'].filter(c=>s.includes(c)).map(c=>DL[L.indexOf(c)].slice(4)));
// con qué se cobra, según las condiciones publicadas
const medio=b=>{const n=b.nota||'',x=nombre(b.con&&b.con!=='*'?b.con:b.srv).replace(/^Alguna/,'alguna');if(/d[ée]bito|prepago/i.test(n)||!/tarjetas?( de|:) cr[ée]dito/i.test(n))return'Con '+x;const v=/visa/i.test(n),m=/mastercard/i.test(n);return'Con tarjeta de crédito '+(v!==m?(v?'Visa ':'Mastercard '):'')+x};
const pasos=b=>b.como||(b.srv==='entel'?COMO.entel:'')||'La fuente no da los pasos. '+({'Bancos y tarjetas':`Lo habitual es pagar con ${nombre(b.srv)} y avisar antes.`,'Telefonía':`Lo habitual es mostrar en caja el código que da la app de ${nombre(b.srv)}.`,'Clubes y cajas':/^Caja/.test(nombre(b.srv))?`Lo habitual es decir en el local que eres de ${nombre(b.srv)} y dar tu RUT.`:'Lo habitual es activarlo o pagar desde su app.'}[SRV.find(s=>s[0]===b.srv)?.[2]]||'')+' Confírmalo antes de pagar.';
// en portada no se repite el monto que ya va en grande: "30% dcto. en todo el menú" queda "En todo el menú"
const breve=b=>{const m=/^(?:obt[ée]n |aprovecha |disfruta )?(?:un |de )?(\d+ ?%)(?: de\b)?(?: (?:dcto|dto|descuento)\b\.?)?\s*/i.exec(b.det),r=m&&m[1].replace(' ','')===b.big?b.det.slice(m[0].length):b.det;return r.length>3?r[0].toUpperCase()+r.slice(1):''};
function cupon(b,dia,corto){
  const v=vigencia(b,dia),f=fuente(b);
  const g=[v.e==='ok'?'':`<span class="tag ${v.e==='hoy'?'hoy':''}">${esc(v.t)}</span>`,esNuevo(b)?'<span class="tag">Nuevo</span>':'',pide(b)?`<span class="tag">${esc(pide(b))}</span>`:''].join('');
  return `<details class="cup ${v.e==='vencido'?'vencido':''}"><summary><span class="monto ${String(b.big).length>5?'l':''}">${esc(b.big)}</span><span class="cuerpo"><b>${esc(b.com)}</b>${b.det==='Descuento'||corto&&!breve(b)?'':`<span${corto?' class="una"':''}>${esc(corto?breve(b):b.det)}</span>`}<span>${esc(medio(b))}</span><small>${esc(corto?'':[cuando(b.dias),(b.nota||'').match(/tope (de )?\$[\d.]*\d/i)?.[0],b.hasta&&v.e==='ok'?v.t:''].filter(Boolean).join('. '))}</small>${g?`<span class="tags">${g}</span>`:''}</span>${ic('baja')}</summary><div class="mas">${corto?`<p><b>Qué es</b>${esc(b.det.replace(/\.$/,''))}. ${esc(cuando(b.dias))}${b.hasta?'. '+esc(v.t):''}.</p>`:''}<p><b>Cómo usarlo</b>${esc(pasos(b))}</p>${b.nota?`<p><b>Condiciones</b>${esc(b.nota)}</p>`:''}<p>${f.u?`<a href="${esc(f.u)}" target="_blank" rel="noopener noreferrer">Abrir ${esc(f.n)}${ic('fuera')}</a>`:esc(f.n)}</p>${b.propio?`<div class="fila"><button class="txt" data-a="editar" data-k="${esc(b.k)}">Editar</button><button class="txt" data-a="borrar" data-k="${esc(b.k)}">Eliminar</button></div>`:''}</div></details>`;
}
const lista=(bs,dia,k)=>{const n=k?S.ver[k]||30:bs.length;return`<div class="lista">${bs.slice(0,n).map(b=>cupon(b,dia,!k)).join('')}</div>${bs.length>n?`<button class="ver-mas" data-a="ver-mas" data-k="${esc(k)}">Ver más (quedan ${bs.length-n})</button>`:''}`};
const tit=(t,n)=>`<div class="tit"><h2>${t}</h2>${n?`<small>${n} ${n===1?'beneficio':'beneficios'}</small>`:''}</div>`;
const vacio=(t,p,b)=>`<div class="vacio"><b>${t}</b><span>${p}</span>${b||''}</div>`;
// cadenas que hay en casi todo Chile: van primero en las sugerencias
const CAD=/starbucks|dunkin|doggis|juan maestro|tommy beans|tarragona|\bkfc\b|burger king|mcdonald|wendy|papa john|domino.?s|telepizza|pizza hut|subway|castano|cruz verde|salcobrand|ahumada|dr\.? simi|jumbo|\blider\b|santa isabel|unimarc|tottus|copec|shell|aramco|cinemark|cinepolis|cineplanet|cine ?hoyts|rappi|pedidosya|uber|cabify|\bdidi\b|\beasy\b|sodimac|falabella|\bparis\b|ripley|turbus|pullman|\blatam\b|\bsky\b|jetsmart|adidas|\bnike\b|\bgmo\b|rotter|natura|preunic|maicao/;
const local=b=>b.reg?.length&&b.reg.length<13&&!(region()&&b.reg.includes(region()))||/\ben (vitacura|las condes|lo barnechea|providencia|vina del mar|concepcion|la dehesa|nunoa|santiago)\b|\bregiones\b/.test(norm(b.det+' '+b.nota));
const pop=b=>CAD.test(norm(b.com))&&!local(b)?1:0;
function sugeridos(v,d,fijo){
  const p=b=>(CAD.test(norm(b.com))?100:0)+(fijo(b,d)?30:0)-(local(b)?80:0)+Math.min(pc(b),50)/2;
  const comun=b=>pop(b)||!local(b)&&!['Otros','Panoramas'].includes(b.cat);
  const c=v.filter(b=>b.dias&&!pide(b)&&b.com.length<27&&/[1-9]/.test(b.big)&&vigencia(b,iso(d)).e!=='conf').map(b=>[p(b),b]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),r=[],com=new Set(),n={},bueno=c.filter(comun);
  for(let tope=1;tope<4&&r.length<6;tope++)for(const b of bueno.length>2?bueno:c){const k=slug(b.com);if(r.length>5)break;if(com.has(k)||(n[b.cat]||0)>=tope)continue;com.add(k);n[b.cat]=(n[b.cat]||0)+1;r.push(b)}
  return r;
}
// de los vigentes en un día: si el banco y la bencinera publican el mismo, queda el que dice cuánto se descuenta por litro
const utiles=bs=>{const l=b=>/\/L$/.test(b.big),par=(o,b)=>o.con===b.srv&&norm(b.com).includes(o.srv);return bs.filter(b=>b.con?!bs.some(x=>par(b,x)&&l(x)):l(b)||!bs.some(o=>o.con&&par(o,b)&&o.dias===b.dias))};
function pintarDia(){
  const m=new Set(mios()),bs=todos().filter(b=>m.has(b.srv)&&!falta(b)),D=[0,1,2,3,4,5,6].map(mas),ini=!S.cat;
  const val=(b,d)=>!['vencido','antes'].includes(vigencia(b,iso(d)).e),fijo=(b,d)=>b.dias&&b.dias!=='*'&&b.dias.includes(L[d.getDay()]);
  const sirven=(x,d)=>utiles(x.filter(b=>val(b,d))),sirve=(b,d)=>!b.dias||b.dias==='*'||fijo(b,d),tipo=b=>b.cat||'Otros';
  $('l-ini').hidden=!ini;$('semana').hidden=$('cats').hidden=$('l-dia').hidden=ini;
  if(ini){
    if(!m.size){$('l-ini').innerHTML=vacio('Primero marca tus apps','Así aparecen solo los descuentos que puedes usar.','<button class="pri" data-a="ir" data-v="elegir">Elegir mis apps</button>');return}
    const espera=mios().some(i=>auto(i)&&!cata[i]);
    if(!bs.length&&(espera||!indice)){$('l-ini').innerHTML=sinRed?vacio('Sin conexión','Conéctate a internet para traer tus descuentos la primera vez.','<button class="pri" data-a="reintentar">Reintentar</button>'):vacio('Cargando tus descuentos','Toma unos segundos.');return}
    if(!bs.length){$('l-ini').innerHTML=vacio('Todavía no hay descuentos para mostrar','Marca otra app o tarjeta que tengas. Si tu trabajo usa Buk o algo parecido, puedes anotar esos beneficios en Buscar.','<button class="pri" data-a="ir" data-v="elegir">Marcar otra app</button>');return}
    const v=sirven(bs,D[0]).filter(b=>sirve(b,D[0])),r=sugeridos(v,D[0],fijo);
    $('l-ini').innerHTML=(r.length?tit('Puedes usar hoy')+'<p class="nota">Toca uno para ver cómo se usa.</p>'+lista(r,iso(D[0])):v.length?'':vacio('Hoy no hay descuentos','Los nuevos aparecerán aquí cuando se publiquen.'))+(v.length?tit('¿Qué vas a comprar?')+`<div class="tipos">${CATS.map(c=>[c,v.filter(b=>tipo(b)===c).length]).filter(x=>x[1]).map(([c,n])=>`<button data-a="cat" data-c="${c}" aria-label="${c}, ${n} ${n===1?'descuento':'descuentos'}">${ic(c)}${c}<small>${n}</small></button>`).join('')}</div>`:'')+'<button class="ver-mas" data-a="cat" data-c="todo">Ver todo y otros días</button>';
    return;
  }
  const deTipo=bs.filter(b=>S.cat==='todo'||tipo(b)===S.cat),N=D.map(d=>sirven(deTipo,d).filter(b=>fijo(b,d)).length),tope=Math.max(...N,1);
  $('dias').innerHTML=D.map((d,i)=>`<button data-a="dia" data-n="${i}" aria-pressed="${S.dia===i}" aria-label="${DN[d.getDay()]} ${d.getDate()}, ${N[i]} ${N[i]===1?'beneficio':'beneficios'}"><div class="bar" style="height:${Math.round(N[i]/tope*76)}%"><i>${N[i]}</i></div><span>${i?DN[d.getDay()]:'Hoy'}</span><b>${d.getDate()}</b></button>`).join('');
  $('cats').innerHTML=`<button data-a="cat" data-c="">${ic('atras')}Volver</button><button data-a="facil" aria-pressed="${S.facil}">${ic('ok')}Solo fáciles</button>`;
  const d=D[S.dia],di=iso(d),ver=sirven(deTipo,d).filter(b=>!S.facil||!pide(b)).sort((a,b)=>!!pide(a)-!!pide(b)||(a.big==='Ver')-(b.big==='Ver')||pop(b)-pop(a)||orden(a,b)),a=ver.filter(b=>fijo(b,d)),t=ver.filter(b=>b.dias==='*'),x=ver.filter(b=>!b.dias);
  const cual=S.dia?'el '+['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][d.getDay()]:'hoy',que=S.cat==='todo'?'Solo':S.cat+', solo';
  $('l-dia').innerHTML=(a.length?tit(que+' '+cual,a.length)+lista(a,di,'a'):'')+(t.length?tit('Todos los días',t.length)+lista(t,di,'t'):'')+(x.length?tit('Sin día informado',x.length)+`<p class="nota">La fuente no dice qué días sirven. Confírmalo antes de pagar.</p>${lista(x,di,'x')}`:'')||vacio('Nada para '+cual,'Prueba con otro día.');
}
function pintarApps(){
  const h=iso(mas(0)),q=norm(S.qa),ms=mios();
  if(!ms.length){$('filtro-apps').innerHTML='';$('l-apps').innerHTML=vacio('Todavía no marcas ninguna app','Elige las que tienes para ver qué te da cada una.','<button class="pri" data-a="ir" data-v="elegir">Elegir mis apps</button>');return}
  if(S.app&&!ms.includes(S.app))S.app='';
  $('filtro-apps').innerHTML=S.app&&ms.length>1?`<button data-a="ver-app" data-id="">${ic('atras')}Todas mis apps</button>`:'';$('filtro-apps').hidden=!S.app;
  if(!S.app&&!q&&ms.length>1){
    const T=todos().filter(b=>vigencia(b,h).e!=='vencido');
    $('l-apps').innerHTML=tit('Tus apps')+ms.map(id=>{const x=T.filter(b=>b.srv===id),nv=x.filter(esNuevo).length;return`<button class="app" data-a="ver-app" data-id="${esc(id)}"><span><b>${esc(nombre(id))}</b><small>${TRAB.has(id)&&!x.length?'Agrega los beneficios de tu empresa':nv?nv+(nv===1?' nuevo':' nuevos')+' en los últimos 14 días':x.length?(x.length===1?'Beneficio disponible':'Beneficios disponibles'):'Sin beneficios vigentes por ahora'}</small></span><span class="monto">${x.length}</span>${ic('entra')}</button>`}).join('');
    return;
  }
  const estado=id=>TRAB.has(id)?'Depende de cada empresa. Entra a la app y anota aquí los que veas.':auto(id)?'Se actualiza sola. Última vez: '+corta(indice.r?.[id]||cata[id]?.fecha||indice.fecha)+'.':'Todavía no tenemos la lista de esta app. Anota aquí los descuentos que conozcas.';
  const out=ms.filter(id=>!S.app||S.app===id).map(id=>{
    const deApp=norm(nombre(id)).includes(q),bs=todos().filter(b=>b.srv===id&&(!q||deApp||norm([b.com,b.det,b.cat].join(' ')).includes(q)));
    if(q&&!bs.length)return'';
    const v=bs.filter(b=>vigencia(b,h).e!=='vencido').sort((a,b)=>esNuevo(b)-esNuevo(a)||!!pide(a)-!!pide(b)||(a.big==='Ver')-(b.big==='Ver')||pc(b)-pc(a)),z=bs.filter(b=>vigencia(b,h).e==='vencido');
    const acc=`<button data-a="nuevo" data-id="${esc(id)}">Agregar uno</button>`;
    return`<div class="grupo">${tit(esc(nombre(id)),v.length)}${q?'':`<p class="nota">${estado(id)}${PORTAL[id]?` <a href="https://portalbeneficios.cl/beneficios/${PORTAL[id]}" target="_blank" rel="noopener">Ver lista completa</a>`:''}</p>${TRAB.has(id)?`<div class="fila">${acc}</div>`:''}`}${v.length?lista(v,h,'s-'+id):q?'':vacio('Sin beneficios vigentes',TRAB.has(id)?'Los que agregues quedarán ordenados por día.':'Los nuevos aparecerán aquí cuando se publiquen.')}${z.length&&!q?`<details class="venc"><summary>Vencidos (${z.length})</summary>${lista(z,h,'z-'+id)}</details>`:''}${q||TRAB.has(id)?'':`<details class="extra"><summary>¿Falta alguno?</summary><div class="fila">${acc}</div></details>`}</div>`}).join('');
  $('l-apps').innerHTML=out||vacio('Sin resultados','Prueba con otro nombre.');
}
function pintarElegir(){
  const m=new Set(mios()),q=norm(S.qe),h=iso(mas(0)),bs=todos();
  const chip=(id,n)=>{const c=auto(id)&&!(m.has(id)&&cata[id])?vivos(id):bs.filter(b=>b.srv===id&&vigencia(b,h).e!=='vencido').length;return`<button data-a="marcar" data-id="${esc(id)}" aria-pressed="${m.has(id)}">${esc(n)}<small>${c?c+(c===1?' beneficio':' beneficios'):TRAB.has(id)?'Los agregas tú':'Sin vigentes hoy'}</small><span class="v">${ic('ok')}</span></button>`};
  const gs=[...new Set(SRV.map(s=>s[2]))].map(g=>[g,SRV.filter(s=>s[2]===g&&(!q||norm(s[1]+' '+s[3]+' '+(s[4]||'')).includes(q))).map(s=>chip(s[0],s[1]))]);
  gs.unshift(['Otras que agregaste',[...m].filter(i=>!SRV.some(s=>s[0]===i)&&(!q||norm(nombre(i)).includes(q))).map(i=>chip(i,nombre(i)))]);
  const t=S.qe.trim(),nuevo=t.length>1&&!reconocer(t)&&!m.has(idDe(t))&&slug(t);
  $('l-elegir').innerHTML=(nuevo?`<div class="grupo"><button class="pri" data-a="otra">Agregar “${esc(t)}”</button></div>`:'')+gs.filter(g=>g[1].length).map(g=>`<div class="grupo">${tit(g[0])}<div class="chips">${g[1].join('')}</div></div>`).join('');
  $('listo').disabled=!m.size;document.querySelector('nav').hidden=!m.size;$('listo').textContent=m.size?'Listo, ver mis descuentos':'Toca al menos una';$('region').value=region();$('enviar').hidden=!m.size;
}
function pintar(){
  const d=new Date();$('fecha').textContent=d.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(region()?' · '+region().replace(' y de la Antártica Chilena',''):'')+(indice?.fecha&&edad(indice.fecha)>2?' · lista del '+corta(indice.fecha):'');
  if(indice?.fecha)$('al-dia').textContent='Lista actualizada el '+corta(indice.fecha)+'.';
  for(const v of['dia','apps','elegir'])$('v-'+v).hidden=S.v!==v;
  document.querySelector('nav').hidden=!mios().length&&S.v==='elegir';
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===S.v));
  ({dia:pintarDia,apps:pintarApps,elegir:pintarElegir})[S.v]();pintarInstalar();
}
// cada pantalla deja un paso en el historial: el gesto o botón de volver del celular funciona como en cualquier app
const paso=()=>{try{history.pushState({v:S.v,cat:S.cat,app:S.app,n:(history.state?.n||0)+1},'')}catch{}};
const volver=()=>{if(history.state?.n){history.back();return true}};
const ir=v=>{const cambia=v!==S.v||S.cat||S.app;S.v=v;S.app=S.cat='';S.dia=0;if(cambia)paso();pintar();scrollTo(0,0)};

/* ---------- avisos y diálogos ---------- */
let reloj;function aviso(t,deshacer){clearTimeout(reloj);const a=$('aviso');a.textContent=t;if(deshacer){const b=document.createElement('button');b.textContent='Deshacer';b.onclick=()=>{a.hidden=true;deshacer()};a.append(b)}a.hidden=false;reloj=setTimeout(()=>a.hidden=true,6000)}
const dlg=$('dlg');
const abrir=h=>{dlg.innerHTML=h;if(!dlg.open)dlg.showModal()};
const soltar=()=>{S.form=null;dlg.innerHTML=''};
const cerrar=()=>{if(dlg.open)dlg.close();soltar()};
// 'close' llega con retraso: si ya se abrió otro cuadro, no hay que vaciarlo
dlg.addEventListener('close',()=>{if(!dlg.open)soltar()});
function formulario(f){
  S.form=f;
  abrir(`<h2>${f.k?'Editar beneficio':'Nuevo beneficio'}</h2><form id="fb"><p>De ${esc(nombre(f.srv))}</p>
<label>Dónde se usa<input id="f-com" required maxlength="60" value="${esc(f.com)}" placeholder="Starbucks"></label>
<label>Cuánto<input id="f-big" required maxlength="12" value="${esc(f.big)}" placeholder="30%, 2x1, $5.000"></label>
<label>En qué<input id="f-det" maxlength="140" value="${esc(f.det)}" placeholder="Descuento en bebidas"></label>
<fieldset><legend>Días (sin marcar: no lo sé)</legend><div class="sem">${[...'LMXJVSD'].map(c=>`<label>${DN[L.indexOf(c)]}<input type="checkbox" id="f-${c}" ${f.dias==='*'||(f.dias||'').includes(c)?'checked':''}></label>`).join('')}</div></fieldset>
<label>Tipo<select id="f-cat">${CATS.map(c=>`<option ${c===(f.cat||'Otros')?'selected':''}>${c}</option>`).join('')}</select></label>
<label>Vence (opcional)<input id="f-hasta" type="date" value="${esc(f.hasta)}"></label>
<label>Cómo usarlo<textarea id="f-como" rows="2" maxlength="400">${esc(f.como)}</textarea></label>
<label>Condiciones<textarea id="f-nota" rows="2" maxlength="300">${esc(f.nota)}</textarea></label>
<div class="fila"><button class="pri">Guardar</button><button type="button" class="txt" data-a="cerrar">Cancelar</button></div></form>`);
}
const leerForm=()=>{const s=[...'LMXJVSD'].filter(c=>$('f-'+c).checked).join('');return{...S.form,com:$('f-com').value.trim(),big:$('f-big').value.trim(),det:$('f-det').value.trim(),dias:s.length===7?'*':s,cat:$('f-cat').value,hasta:$('f-hasta').value,como:$('f-como').value.trim(),nota:$('f-nota').value.trim()}};
dlg.addEventListener('input',()=>{if($('fb'))S.form=leerForm()});
const nuevoId=()=>'b-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
dlg.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='fb'){const{k,propio,...f}=leerForm();if(!f.com||!f.big)return;put(k||nuevoId(),{...f,orig:f.orig||'mano',fecha:f.fecha||iso(mas(0))});cerrar();pintar();aviso('Beneficio guardado')}
});

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const{a,id,k}=b.dataset;
  if(a==='ir')ir(b.dataset.v);
  if(a==='ver-mas'){S.ver[k]=(S.ver[k]||30)+60;const y=scrollY;pintar();scrollTo(0,y)}
  if(a==='dia'){S.dia=+b.dataset.n;S.ver={};pintarDia();$('dias').children[S.dia].focus()}
  if(a==='cat'&&!(b.dataset.c===''&&volver())){S.cat=b.dataset.c;if(S.cat)paso();S.dia=0;S.ver={};S.facil=false;pintarDia();scrollTo(0,0);if(S.cat)$('cats').firstElementChild.focus({preventScroll:true})}
  if(a==='marcar'){const x=docs['s-'+id];if(x){del('s-'+id);if(x.nombre)aviso(x.nombre+' quitada',()=>{put('s-'+id,x);pintar()})}else put('s-'+id,{on:true});pintarElegir();document.querySelector(`[data-a=marcar][data-id="${CSS.escape(id)}"]`)?.focus()}
  if(a==='otra'){const t=S.qe.trim().slice(0,40);put('s-'+idDe(t),{nombre:t});S.qe=$('q-elegir').value='';pintarElegir();aviso(t+' agregada')}
  if(a==='nuevo')formulario({srv:id});
  if(a==='editar')formulario({...docs[k],k});
  if(a==='borrar'){const x=docs[k];del(k);pintar();aviso('Beneficio eliminado',()=>{put(k,x);pintar()})}
  if(a==='cerrar')cerrar();
  if(a==='facil'){S.facil=!S.facil;pintarDia()}
  if(a==='ver-app'&&!(id===''&&volver())){if(id)S.volver=scrollY;S.app=id;if(id)paso();S.qa=$('q-apps').value='';pintarApps();scrollTo(0,id?0:S.volver||0);(id?$('filtro-apps').firstElementChild:$('l-apps').querySelector('button'))?.focus({preventScroll:true})}
  if(a==='enviar')enviar();
  if(a==='qr')mostrarQR();
  if(a==='instalar'){pedido?.prompt();pedido=null;pintarInstalar()}
  if(a==='no-instalar'){try{localStorage.setItem('misben.inst','1')}catch{}pintarInstalar()}
  if(a==='reintentar'){sinRed=false;pintar();traer()}
});
$('q-apps').addEventListener('input',e=>{S.qa=e.target.value;pintarApps()});
$('q-elegir').addEventListener('input',e=>{S.qe=e.target.value;pintarElegir()});
$('region').append(...REG.map(r=>new Option(r.replace(' y de la Antártica Chilena',''),r)));
$('region').addEventListener('change',e=>{e.target.value?put('c-region',{r:e.target.value}):del('c-region');pintar()});
addEventListener('popstate',e=>{if(!mios().length){importar();if(mios().length)seguir()}const p=e.state||{v:mios().length?'dia':'elegir',cat:'',app:''};if(dlg.open)cerrar();Object.assign(S,{v:p.v,cat:p.cat,app:p.app,dia:0});enlazar();pintar();scrollTo(0,S.v==='apps'&&!S.app?S.volver||0:0)});
// código QR (versiones 1 a 10, corrección M), hecho aquí mismo: el enlace no pasa por ningún servicio ajeno
function qr(texto){
  const T=[[1,16,10,0],[1,28,16,0],[1,44,26,0],[2,32,18,0],[2,43,24,0],[4,27,16,0],[4,31,18,0],[2,38,22,2],[3,36,22,2],[4,43,26,1]],G=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
  const d=[...new TextEncoder().encode(texto)],cabe=t=>t[0]*t[1]+t[3]*(t[1]+1);let v=1;while(v<11&&d.length+(v>9?3:2)>cabe(T[v-1]))v++;if(v>10)return'';
  const [cortos,largo,ec,largos]=T[v-1],cap=cabe(T[v-1]),B=[],mete=(x,n)=>{for(let i=n-1;i>=0;i--)B.push(x>>>i&1)};
  mete(4,4);mete(d.length,v>9?16:8);d.forEach(x=>mete(x,8));mete(0,Math.min(4,cap*8-B.length));while(B.length%8)B.push(0);for(let p=236;B.length<cap*8;p^=253)mete(p,8);
  const D=[];for(let i=0;i<B.length;i+=8)D.push(parseInt(B.slice(i,i+8).join(''),2));
  const por=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*285;z^=(b>>>i&1)*a}return z};
  const gen=Array(ec).fill(0);gen[ec-1]=1;for(let i=0,r=1;i<ec;i++,r=por(r,2))for(let k=0;k<ec;k++){gen[k]=por(gen[k],r);if(k+1<ec)gen[k]^=gen[k+1]}
  const bl=[];for(let i=0,k=0;i<cortos+largos;i++){const n=largo+(i>=cortos?1:0),x=D.slice(k,k+n),r=Array(ec).fill(0);k+=n;for(const b of x){const f=b^r.shift();r.push(0);gen.forEach((g,q)=>r[q]^=por(g,f))}bl.push([x,r])}
  const C=[];for(let i=0;i<=largo;i++)for(const b of bl)if(i<b[0].length)C.push(b[0][i]);for(let i=0;i<ec;i++)for(const b of bl)C.push(b[1][i]);
  const n=17+4*v,M=Array.from({length:n},()=>Array(n).fill(0)),F=M.map(f=>f.slice()),pon=(x,y,c)=>{if(x>=0&&y>=0&&x<n&&y<n){M[y][x]=c?1:0;F[y][x]=1}};
  for(let i=0;i<n;i++){pon(6,i,i%2===0);pon(i,6,i%2===0)}
  for(const[a,b]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const r=Math.max(Math.abs(x),Math.abs(y));pon(a+x,b+y,r!==2&&r!==4)}
  const g=G[v-1],u=g.length-1;g.forEach((a,i)=>g.forEach((b,k)=>{if(!(i===0&&k===0||i===0&&k===u||i===u&&k===0))for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)pon(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!==1)}));
  const formato=m=>{let r=m;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*1335;const b=(m<<10|r)^21522,t=i=>b>>>i&1;for(let i=0;i<6;i++)pon(8,i,t(i));pon(8,7,t(6));pon(8,8,t(7));pon(7,8,t(8));for(let i=9;i<15;i++)pon(14-i,8,t(i));for(let i=0;i<8;i++)pon(n-1-i,8,t(i));for(let i=8;i<15;i++)pon(8,n-15+i,t(i));pon(8,n-8,1)};
  formato(0);if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*7973;const b=v<<12|r;for(let i=0;i<18;i++){const x=n-11+i%3,y=i/3|0;pon(x,y,b>>>i&1);pon(y,x,b>>>i&1)}}
  let k=0;for(let r=n-1;r>0;r-=2){if(r===6)r=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){const x=r-j,y=(r+1&2)===0?n-1-q:q;if(!F[y][x]&&k<C.length*8){M[y][x]=C[k>>>3]>>>7-(k&7)&1;k++}}}
  const K=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2],tapa=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&K[m](x,y)===0)M[y][x]^=1};
  const costo=()=>{let c=0,o=0;for(let a=0;a<n;a++)for(const f of[i=>M[a][i],i=>M[i][a]])for(let i=1,s=1;i<=n;i++){if(i<n&&f(i)===f(i-1))s++;else{if(s>4)c+=s-2;s=1}}for(let y=0;y<n;y++)for(let x=0;x<n;x++){o+=M[y][x];if(x&&y&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x]&&M[y][x]===M[y-1][x-1])c+=3}return c+(Math.abs(o*20-n*n*10)/(n*n)|0)*10};
  let mejor=0,min=1e9;for(let m=0;m<8;m++){tapa(m);formato(m);const c=costo();if(c<min){min=c;mejor=m}tapa(m)}tapa(mejor);formato(mejor);
  let p='';M.forEach((f,y)=>f.forEach((c,x)=>{if(c)p+=`M${x+4} ${y+4}h1v1h-1z`}));
  return`<svg class="qr" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="Código QR para abrir la app"><path fill="#fff" d="M0 0h${n+8}v${n+8}H0z"/><path fill="#000" d="${p}"/></svg>`;
}
function mostrarQR(){
  const s=qr(location.origin+enlace());
  abrir(`<h2>Apunta la cámara aquí</h2>${s?`<p>Con el otro celular, abre la cámara y apunta a este código.</p>${s}<p class="nota">Lleva escrito qué apps marcaste (${esc(mios().map(nombre).join(', '))}). Muéstraselo solo a esa persona.</p>`:'<p style="margin-bottom:14px">Son demasiadas apps para un código. Usa “Enviar enlace”.</p>'}<button class="pri" data-a="cerrar">Listo</button>`);
}
async function enviar(){
  const url=location.origin+enlace();
  try{if(navigator.share){await navigator.share({title:'Mis beneficios',url});return}}catch(e){if(e?.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);aviso('Enlace copiado')}catch{abrir(`<h2>Copia este enlace</h2><p style="overflow-wrap:anywhere;margin-bottom:14px">${esc(url)}</p><button class="pri" data-a="cerrar">Listo</button>`)}
}

/* ---------- dejarla como app en el celular ---------- */
const instalada=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,apple=/iphone|ipad|ipod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;let pedido=null;
function pintarInstalar(){
  let no=instalada||S.v!=='dia'||!mios().length||!(apple||pedido);try{no=no||localStorage.getItem('misben.inst')==='1'}catch{}
  const c=$('instalar');c.hidden=no;if(no)return;
  c.innerHTML=`<div><b>Déjala como app en tu celular</b>${apple?`<ol><li>${ic('subir')}<span>1. Toca Compartir en Safari</span></li><li>${ic('mas')}<span>2. Elige “Agregar a inicio”</span></li></ol>`:''}<div class="fila">${apple?'':'<button class="pri" data-a="instalar">Instalar</button>'}<button class="txt" data-a="no-instalar">Ahora no</button></div></div>`;
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e;pintarInstalar()});addEventListener('appinstalled',()=>{pedido=null;pintarInstalar()});
let ult=iso(mas(0));document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(ult!==iso(mas(0))){ult=iso(mas(0));S.dia=0;pintar()}if(Date.now()-traido>18e5)traer()});
addEventListener('online',()=>{sinRed=false;traer()});

/* ---------- arranque ---------- */
let traido=0;
function traer(){traido=Date.now();vistos.clear();leer('indice').then(recibirIndice).catch(()=>{sinRed=true;seguir();pintar()})}
document.querySelectorAll('nav button').forEach(b=>b.insertAdjacentHTML('afterbegin',ic(b.dataset.v)));
importar();S.v=mios().length?'dia':'elegir';enlazar();pintar();traer();
if(!apple){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)}
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
