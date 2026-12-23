'use strict';
const C=window.CONTENIDO,API='https://n8n.consultorarz.com/webhook/';
const $=s=>document.querySelector(s),app=$('#app');
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const azar=a=>a[Math.floor(Math.random()*a.length)],mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const may=s=>s.toLocaleUpperCase('es-AR'),plano=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const espera=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- Lo que se guarda, solo en este aparato ---------- */
let mem;try{mem=JSON.parse(localStorage.pepe||'{}')}catch{mem={}}
mem.id||=(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''));mem.chicos||={};
const guardar=()=>{try{localStorage.pepe=JSON.stringify(mem)}catch{}};
const yo=()=>mem.chicos[mem.actual];

/* ---------- Registro anónimo: nunca viaja el nombre ---------- */
const enviar=d=>fetch(API+'pepe-registro',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({id:mem.id,...d}),keepalive:true});
const anotar=tipo=>enviar({tipo,edad:yo()?.edad}).catch(()=>{});

/* ---------- Sonido ---------- */
let ctx,medidor,fuente,turno=0;const cache={};
function audio(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();medidor=ctx.createAnalyser();medidor.fftSize=512;medidor.connect(ctx.destination);moverBoca()}if(ctx.state!=='running')ctx.resume();return ctx}
function moverBoca(){const d=new Uint8Array(512);const f=()=>{medidor.getByteTimeDomainData(d);let m=0;for(const v of d)m=Math.max(m,Math.abs(v-128));$('#pepe').style.setProperty('--boca',Math.min(1,m/70).toFixed(2));requestAnimationFrame(f)};f()}
const traer=u=>cache[u]||=fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.arrayBuffer()}).then(b=>audio().decodeAudioData(b)).catch(e=>{delete cache[u];throw e});
function callar(){turno++;try{fuente?.stop()}catch{}fuente=null;window.speechSynthesis?.cancel()}
function tocar(buf,tramo,vel=1){return new Promise(ok=>{const s=audio().createBufferSource();s.buffer=buf;s.playbackRate.value=vel;s.connect(medidor);s.onended=ok;const [a,b]=tramo||[0,buf.duration];s.start(0,a,Math.max(.05,b-a));fuente=s;setTimeout(ok,(b-a)/vel*1000+600)})}
/* decir('p-pato') · decir(['h-escucha','p-pato']) · [clave, número de sílaba, función al empezar] */
async function decir(lista,pausa=180){
  callar();const mio=turno;audio();
  for(const x of [].concat(typeof lista==='string'?[lista]:lista)){
    const [k,i=0,al]=Array.isArray(x)?x:[x];
    try{const b=await traer((k.includes("/")?k:`audio/${k}.mp3`)+"?v=2");if(mio!==turno)return false;al?.();await tocar(b,C.cortes[k]?.[i])}catch{}
    if(mio!==turno)return false;await espera(pausa);if(mio!==turno)return false}
  return true}
async function decirNombre(cual){ // "hola" o "bravo": voz grabada si el nombre es común; si no, la voz del aparato
  const n=yo()?.nombre;if(!n)return;const c=plano(n);
  if(NOMBRES.includes(c))return decir(`audio/nombres/${c}-${cual}.mp3`);
  if(!window.speechSynthesis)return decir(cual==='hola'?'h-hola':'h-bien1');
  callar();const mio=turno;return new Promise(ok=>{const u=new SpeechSynthesisUtterance(cual==='hola'?`¡Hola, ${n}!`:`¡Muy bien, ${n}!`);const v=speechSynthesis.getVoices();u.lang='es-AR';u.voice=v.find(x=>/es[-_]AR/i.test(x.lang))||v.find(x=>/es[-_](419|MX|US)/i.test(x.lang))||v.find(x=>/^es/i.test(x.lang))||null;u.rate=.9;u.onend=u.onerror=()=>ok(mio===turno);speechSynthesis.speak(u);setTimeout(()=>ok(mio===turno),4000)})}
const saltar=()=>{const p=$('#pepe');p.classList.remove('salta');void p.getBoundingClientRect();p.classList.add('salta')};

/* ---------- Micrófono: la voz del nene queda en la memoria y se borra al pasar de tarjeta ---------- */
let flujo,grabador;
const cortarMic=()=>{try{grabador?.state==='recording'&&grabador.stop()}catch{}flujo?.getTracks().forEach(t=>t.stop());flujo=null;$('#pepe').classList.remove('escucha')};
async function grabar(){callar();flujo=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}});
  const p=[];grabador=new MediaRecorder(flujo);const fin=new Promise(ok=>grabador.onstop=ok);grabador.ondataavailable=e=>p.push(e.data);grabador.start();$('#pepe').classList.add('escucha');
  const tope=setTimeout(cortarMic,8000);await fin;clearTimeout(tope);cortarMic();return audio().decodeAudioData(await new Blob(p,{type:p[0]?.type}).arrayBuffer())}
function nivelar(b){const d=b.getChannelData(0);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m>.01&&m<.7){const g=.8/m;for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c);for(let i=0;i<x.length;i++)x[i]*=g}}return m>.01}

/* ---------- Qué sonidos tiene cada palabra ---------- */
const SONIDOS={s:['S',/s|z|c[eiéí]|x/],l:['L',/(^|[^lpbcfg])l(?!l)/],c:['C y K',/c(?![eiéíh])|qu|k/],g:['G',/g(?![eiéí])/],j:['J',/j|g[eiéí]/],d:['D',/d/],f:['F',/f/],ch:['CH',/ch/],ll:['LL',/ll|y/],nh:['Ñ',/ñ/],r:['R suave',/[aeiouáéíóú]r(?!r)/],rr:['R fuerte',/^r|rr/],tr:['Trabadas (pla, bra, tre)',/[pbcfg]l(?!l)|[pbtdcfg]r/]};
const tiene=(w,k)=>!k||SONIDOS[k][1].test(w.t.toLowerCase());

/* ---------- Dibujos ---------- */
const I={oreja:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',repe:'<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg>'};
function boca(k){ // forma de los labios, dientes y lengua vista de frente
  const L='#D8564B',D='#5B1020',lab=(rx,ry,x='')=>`<ellipse cx="60" cy="40" rx="${rx+7}" ry="${ry+7}" fill="${L}"/><ellipse cx="60" cy="40" rx="${rx}" ry="${ry}" fill="${D}"/><clipPath id="cb"><ellipse cx="60" cy="40" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#cb)">${x}</g>`;
  const dA=y=>`<rect x="20" y="${y}" width="80" height="9" fill="#fff"/>`,len=(y,ry=12)=>`<ellipse cx="60" cy="${y}" rx="20" ry="${ry}" fill="#F08A8A"/>`;
  const f={a:lab(27,26,dA(12)+len(64)),e:lab(33,15,dA(23)+len(56)),i:lab(38,9,dA(30)+dA(41)),o:lab(16,19),u:lab(8,9),labios:`<path d="M20 40q20-17 40-8 20-9 40 8-20 17-40 17T20 40z" fill="${L}"/><path d="M22 40q38 6 76 0" stroke="${D}" stroke-width="3" fill="none"/>`,dientes:lab(31,16,len(40,13)+dA(23)),s:lab(35,10,dA(30)+dA(40)+'<path d="M20 39.5h80" stroke="#9AB" stroke-width="1.5"/>'),f:lab(30,11,dA(29))+`<path d="M28 43q32 24 64 0-32 6-64 0z" fill="${L}"/>`,atras:lab(26,20,dA(18)+len(48,15)),r:lab(29,17,len(38,14)+dA(22))+'<path d="M8 30q-6 10 0 20M112 30q6 10 0 20" stroke="#1B2A6B" stroke-width="3" fill="none" stroke-linecap="round"/>'};
  return `<svg class="boca" viewBox="0 0 120 80" role="img" aria-label="Así se pone la boca">${f[k]||f.a}</svg>`}
const dib=i=>`<img class="dibujo" src="img/${i}.svg" alt="">`;

/* ---------- Pantallas ---------- */
let limpiar=null;
function pantalla(titulo,html,clase=''){callar();cortarMic();limpiar?.();limpiar=null;$('#barra').hidden=!titulo;$('#titulo').textContent=titulo||'';$('#escena').hidden=false;app.className=clase;app.innerHTML=html;scrollTo(0,0);pluma(0)}
function pluma(n=1){const y=yo();if(!y)return;y.plumas=(y.plumas||0)+n;$('#plumas b').textContent=y.plumas;if(n)guardar()}
const clic=(s,f)=>app.querySelectorAll(s).forEach(b=>b.addEventListener('click',e=>f(b,e)));

function portada(){
  const otros=Object.keys(mem.chicos);
  pantalla('',`<h1>Hola, soy Pepe</h1><p>Soy un loro que está aprendiendo a hablar. ¿Practicamos juntos?</p>
  ${otros.length?`<div class="fila">${otros.map(n=>`<button class="grande" data-n="${esc(n)}">Soy ${esc(mem.chicos[n].nombre)}</button>`).join('')}</div>`:''}
  <form><label for="nombre">${otros.length?'O escribí otro nombre':'¿Cómo te llamás?'}</label><input id="nombre" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" required pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{2,20}" title="Solo letras">
  <div class="fila"><label for="edad">Edad</label><select id="edad" style="width:auto"><option value="">Elegir</option>${['3','4','5','6','7','8','9','10+'].map(e=>`<option>${e}</option>`).join('')}</select></div>
  <button class="grande verde">¡Vamos!</button></form>
  <button class="texto" id="p-fam">Para la familia</button><p id="contador" class="chico"></p>`,'centro');
  clic('[data-n]',b=>entrar(b.dataset.n));clic('#p-fam',familia);
  app.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const n=$('#nombre').value.trim().replace(/\s+/g,' ').toLowerCase().replace(/(^| )(.)/g,(m,a,l)=>a+may(l)),k=plano(n);if(n.length<2)return;mem.chicos[k]||={plumas:0,sabe:{}};Object.assign(mem.chicos[k],{nombre:n,edad:$('#edad').value||mem.chicos[k].edad||''});guardar();entrar(k)});
  fetch(API+'pepe-numeros').then(r=>r.json()).then(d=>{const c=$('#contador');if(c&&d.personas>1)c.textContent=`Pepe ya se usó en ${d.personas.toLocaleString('es-AR')} teléfonos y computadoras.`}).catch(()=>{})}

async function entrar(k){mem.actual=k;guardar();anotar('visita');inicio(false);saltar();if(await decirNombre('hola')&&!yo().vio){yo().vio=1;guardar();decir('h-hola')}}

function inicio(hablar=true){const y=yo();if(!y)return portada();
  pantalla('Hola, '+y.nombre,`<div class="menu"><button class="hoy" data-v="hoy">Practicar hoy</button>
  <button data-v="nombre"><span class="ej">${esc(may(y.nombre[0]))}</span>Mi nombre</button><button data-v="letras"><span class="ej">ABC</span>Letras</button><button data-v="junta"><span class="ej">M+A</span>Juntar</button>
  <button data-v="palabras"><img src="img/duck.svg" alt="">Palabras</button><button data-v="dificil"><img src="img/elephant.svg" alt="">Difíciles</button><button data-v="frases"><img src="img/open-book.svg" alt="">Frases</button></div>
  <div class="fila"><button class="blanco" data-v="espejo">Espejo</button><button class="blanco" data-v="aire">Respirar con Pepe</button></div>
  <div class="fila"><button class="texto" data-v="familia">Para la familia</button><button class="texto" data-v="buzon">¿Te sirvió?</button><button class="texto" data-v="portada">Cambiar de nombre</button></div>`);
  const V={hoy,nombre:miNombre,letras,junta,palabras:()=>elegir([1,2],'Palabras'),dificil:()=>elegir([3,4],'Difíciles'),frases:()=>serie(C.frases.filter(f=>f.n<=(y.nivel||4)).map(x=>['frase',x]),'Frases'),espejo,aire,familia,buzon,portada};
  clic('[data-v]',b=>{audio();V[b.dataset.v]()})}
$('#b-inicio').addEventListener('click',()=>inicio());

/* Letras: en orden de dificultad, no alfabético */
const ETAPAS={1:'Las vocales',2:'Las primeras',3:'Las que siguen',4:'Las que más tardan'};
function letras(){const y=yo();pantalla('Letras',Object.entries(ETAPAS).map(([e,t])=>`<h2>${t}</h2><div class="fichas" style="justify-content:start">${C.letras.filter(l=>l.e==e).map(l=>`<button class="ficha ${y.sabe['l-'+l.id]>1?'sabida':''}" data-l="${l.id}">${l.l}</button>`).join('')}</div>`).join(''));
  clic('[data-l]',b=>{const i=C.letras.findIndex(l=>l.id===b.dataset.l),e=C.letras[i].e;serie(C.letras.slice(i).filter(l=>l.e===e).map(l=>['letra',l]),'Letras',letras)})}

function miNombre(){const n=yo().nombre;const ls=[];const s=n.toLowerCase();for(let i=0;i<s.length;i++){let t=s[i];if(t===' ')continue;if((t==='c'&&s[i+1]==='h')||(t==='l'&&s[i+1]==='l')){t+=s[++i]}ls.push(t)}
  const bus=t=>C.letras.find(l=>l.l.toLowerCase()===(t==='ñ'?t:plano(t)));
  pantalla('Mi nombre',`<div class="tarjeta"><div class="fichas">${ls.map((t,i)=>`<button class="ficha" data-i="${i}">${esc(may(t))}</button>`).join('')}</div><div id="det"></div></div><div class="fila"><button class="grande" id="todo">Escuchar mi nombre</button></div>`,'');
  clic('[data-i]',b=>{const l=bus(ls[b.dataset.i]);if(!l)return;app.querySelectorAll('.ficha').forEach(x=>x.classList.toggle('suena',x===b));$('#det').innerHTML=`<div class="tarjeta" style="padding:0">${boca(l.b)}<p class="pista">${l.pista}</p></div>`;decir('l-'+l.id)});
  clic('#todo',()=>decirNombre('hola'));decir('h-tunombre')}

/* Juntar consonante + vocal */
function junta(){const filas=C.silabas.filter(s=>s.id!=='s-vocales');let f=filas[0],usados=new Set;
  pantalla('Juntar',`<div class="fichas" id="cons">${filas.map(s=>`<button class="ficha" style="font-size:1.25rem;min-width:3.2rem;min-height:3.2rem" data-f="${s.id}">${s.l}</button>`).join('')}</div><div class="tarjeta"><p class="letrota" id="res">M</p></div><div class="fichas" id="voc"></div>`);
  const voc=()=>{$('#res').textContent=f.l.split(' ')[0];$('#cons').querySelectorAll('button').forEach(b=>b.classList.toggle('elegida',b.dataset.f===f.id));$('#voc').innerHTML='AEIOU'.split('').map((v,i)=>`<button class="ficha" data-v="${i}">${v}</button>`).join('');clic('[data-v]',b=>{const i=+b.dataset.v;app.querySelectorAll('#voc .ficha').forEach(x=>x.classList.toggle('suena',x===b));$('#res').textContent=may(f.s[i]);usados.add(f.id+i);if(usados.size%5===0){pluma();saltar()}decir([[f.id,i]])})};
  clic('[data-f]',b=>{f=filas.find(s=>s.id===b.dataset.f);voc();decir([0,1,2,3,4].map(i=>[f.id,i,()=>{const r=$('#res');if(r)r.textContent=may(f.s[i])}]),250)});voc();decir('h-junta')}

function elegir(ns,t){const y=yo(),ws=C.palabras.filter(w=>ns.includes(w.n)&&tiene(w,y.foco));const lista=ws.length>2?ws:C.palabras.filter(w=>ns.includes(w.n));
  pantalla(t,`${y.foco?`<p>Practicando: <b>${SONIDOS[y.foco][0]}</b>${ws.length>2?'':'. Acá no hay suficientes palabras con ese sonido, van todas.'}</p>`:''}<div class="menu">${lista.map(w=>`<button data-w="${w.id}"><img src="img/${w.i}.svg" alt=""><span style="font:700 1.05rem Andika;overflow-wrap:anywhere">${may(w.t)}</span></button>`).join('')}</div>`);
  clic('[data-w]',b=>{const i=lista.findIndex(w=>w.id===b.dataset.w);serie([...lista.slice(i),...lista.slice(0,i)].map(w=>['palabra',w]),t,()=>elegir(ns,t))})}

/* Práctica de hoy: 8 pasos cortos, de fácil a difícil, y vuelve lo que costó */
function hoy(){const y=yo(),s=y.sabe,nivel=y.nivel||1,ord=(a,p)=>mezcla(a).sort((x,z)=>(s[p+x.id]??.5)-(s[p+z.id]??.5));
  const lets=ord(C.letras.filter(l=>l.e<=Math.min(4,nivel+1)),'l-').slice(0,2),foco=C.palabras.filter(w=>w.n<=nivel+1&&tiene(w,y.foco)),pool=foco.length>4?foco:C.palabras.filter(w=>w.n<=nivel+1);
  const ws=ord(pool,'p-').slice(0,4).sort((a,b)=>a.n-b.n),fr=azar(C.frases.filter(f=>f.n<=nivel));
  serie([['letra',lets[0]],['palabra',ws[0]],['armar',ws[1].s.length>1?ws[1]:C.palabras[0]],['letra',lets[1]],['palabra',ws[2]],['armar',ws[3].s.length>1?ws[3]:C.palabras[1]],['palabra',ws[3]],['frase',fr]],'Practicar hoy',inicio,true)}

function serie(pasos,titulo,volver=inicio,esHoy=false){let i=0;const ver=()=>{if(i>=pasos.length)return esHoy?final():volver();
    const [tipo,x]=pasos[i],sig=()=>{i++;ver()};pantalla(titulo,esHoy?`<div class="avance" role="img" aria-label="Paso ${i+1} de ${pasos.length}">${pasos.map((_,k)=>`<i class="${k<=i?'ya':''}"></i>`).join('')}</div><div id="paso" style="display:grid;gap:1rem"></div>`:'<div id="paso" style="display:grid;gap:1rem"></div>');
    (tipo==='armar'?armar:practicar)($('#paso'),tipo,x,sig)};ver()}

function practicar(caja,tipo,x,sig){
  const clave=tipo==='letra'?'l-'+x.id:tipo==='palabra'?'p-'+x.id:x.id;let voz=null;
  const cara=tipo==='letra'?`<div class="fila"><p class="letrota">${x.l}${x.l.toLowerCase()}</p>${boca(x.b)}</div><p class="pista">${x.pista}</p><div class="fila">${dib(x.i).replace('dibujo"','dibujo" style="width:4rem"')}<b style="font-size:1.6rem">${may(x.p)}</b></div>`
   :tipo==='palabra'?`${dib(x.i)}<p class="palabra">${x.s.map((s,i)=>`<button data-s="${i}">${may(s)}</button>`).join('')}</p>`:`${dib(x.i)}<p class="frase">${x.t}</p>`;
  caja.innerHTML=`<div class="tarjeta">${cara}</div><div class="acciones"><button id="oir">${I.oreja}Escuchar</button><button id="mic" class="mic">${I.mic}<span>Hablar</span></button><button id="repe" disabled>${I.repe}Mi voz</button></div><p id="av" class="chico" style="text-align:center" role="status"></p><div class="como"><button class="blanco" data-r="2">Me salió</button><button class="blanco" data-r="1">Casi</button><button class="blanco" data-r="0">Después</button></div>`;
  const marca=i=>()=>caja.querySelectorAll('[data-s]').forEach((b,k)=>b.classList.toggle('suena',k===i));
  const modelo=async()=>{if(tipo==='palabra'&&x.s.length>1)await decir([clave,...x.s.map((_,i)=>['c-'+x.id,i,marca(i)]),[clave,0,marca(-1)]],260);else await decir(clave);};
  $('#oir').onclick=modelo;
  clic('[data-s]',b=>{const i=+b.dataset.s;marca(i)();decir(x.s.length>1?[['c-'+x.id,i]]:clave)});
  const mic=$('#mic');mic.onclick=async()=>{if(flujo){cortarMic();return}
    if(!navigator.mediaDevices||!window.MediaRecorder){$('#av').textContent='Este navegador no deja grabar. Igual pueden practicar en voz alta.';return}
    mic.classList.add('graba');mic.querySelector('span').textContent='Listo';$('#av').textContent='Te escucho. Tocá «Listo» cuando termines.';
    try{const b=await grabar();if(!mic.isConnected)return;if(nivelar(b)){voz=b;$('#repe').disabled=false;$('#av').textContent='';await espera(200);callar();const mio=turno;await tocar(voz);if(mio===turno&&mic.isConnected)saltar()}else $('#av').textContent='No te escuché. Acercate un poquito y probá otra vez.'}
    catch(e){if(mic.isConnected)$('#av').textContent=e.name==='NotAllowedError'?'Falta el permiso del micrófono. Un adulto puede darlo desde el candado de la dirección.':'No pude usar el micrófono. Igual pueden practicar en voz alta.'}
    mic.classList.remove('graba');mic.querySelector('span').textContent='Hablar'};
  $('#repe').onclick=()=>{if(voz){callar();tocar(voz)}};
  clic('[data-r]',async b=>{const r=+b.dataset.r,y=yo();app.querySelectorAll('[data-r]').forEach(q=>q.disabled=true);cortarMic();const v=y.sabe[clave]??0;y.sabe[clave]=r===2?Math.min(3,v+1):r===1?Math.max(0,v-.5):0;
    if(r)pluma();guardar();if(r===2){saltar();Math.random()<.35?await decirNombre('bravo'):await decir('h-'+azar(['bien1','bien2','bien3','bien4','bien5']))}else await decir('h-'+(r?azar(['casi1','casi2']):'luego'));if(b.isConnected)sig()});
  modelo()}

/* Armar la palabra con sus sílabas */
function armar(caja,_,x,sig){let k=0;caja.innerHTML=`<div class="tarjeta">${dib(x.i)}<div class="huecos">${x.s.map(()=>'<span></span>').join('')}</div></div><div class="fichas"></div>`;
  let orden=mezcla(x.s.map((_,i)=>i));if(orden.every((v,i)=>v===i))orden.reverse();
  const f=caja.querySelector('.fichas');f.innerHTML=orden.map(i=>`<button class="ficha" data-i="${i}">${may(x.s[i])}</button>`).join('');
  clic('.ficha[data-i]',async b=>{const i=+b.dataset.i;if(x.s[i]!==x.s[k]){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');decir('h-otra');return}
    b.classList.add('usada');b.disabled=true;caja.querySelectorAll('.huecos span')[k].textContent=may(x.s[i]);k++;
    if(k<x.s.length)return decir([['c-'+x.id,i]]);pluma();saltar();await decir([['c-'+x.id,i],'p-'+x.id,'h-armaste']);if(b.isConnected)sig()});
  decir(['h-toca','p-'+x.id])}

function final(){const y=yo();y.sesiones=(y.sesiones||0)+1;const h=C.palabras.filter(w=>(y.sabe['p-'+w.id]||0)>=2).length;y.nivel=Math.min(4,Math.max(y.nivel||1,1+Math.floor(h/8)));guardar();anotar('sesion');
  pantalla('¡Listo por hoy!',`<h1>¡Muy bien, ${esc(y.nombre)}!</h1><p>Ya tenés ${y.plumas} plumas. Mañana seguimos.</p><img src="img/feather.svg" alt="" width="110"><button class="grande" id="ini">Volver al inicio</button><button class="texto" id="bz">Contanos si te sirvió</button>`,'centro');
  clic('#ini',()=>inicio());clic('#bz',buzon);saltar();decirNombre('bravo').then(ok=>ok&&decir('h-fin'))}

async function espejo(){pantalla('Espejo','<video id="espejo" autoplay playsinline muted></video><p class="centro" style="text-align:center" id="av">Tocá una boca y copiala.</p><div class="fichas" id="bs"></div>');
  let v;const aqui=$('#espejo');limpiar=()=>{v?.getTracks().forEach(t=>t.stop());v=null};
  const L=['a','e','i','o','u','m','f','s','l','r'].map(id=>C.letras.find(l=>l.id===id));$('#bs').innerHTML=L.map(l=>`<button class="ficha" data-l="${l.id}">${boca(l.b).replace('class="boca"','class="boca" style="width:4.5rem;display:block"')}${l.l}</button>`).join('');
  clic('[data-l]',b=>{const l=L.find(z=>z.id===b.dataset.l);$('#av').textContent=l.pista;decir('l-'+l.id)});decir('h-espejo');
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});if(!aqui.isConnected)return s.getTracks().forEach(t=>t.stop());v=s;aqui.srcObject=s}catch{if(aqui.isConnected){aqui.hidden=true;$('#av').textContent='No pude abrir la cámara. Pueden usar un espejo de verdad, sirve igual.'}}}

function aire(){pantalla('Respirar con Pepe','<div class="globo"></div><h2 id="ai">Tomamos aire</h2><p>Tres veces, despacito. Sirve para calmarse antes de practicar.</p>','centro');decir('h-aire');let i=0;const t=setInterval(()=>{const a=$('#ai');if(!a)return clearInterval(t);i++;a.textContent=i>=6?'¡Listo! ¿Practicamos?':i%2?'Lo soltamos':'Tomamos aire';if(i>=6)clearInterval(t)},4000);limpiar=()=>clearInterval(t)}

function familia(){const y=yo();pantalla('Para la familia',`<div class="leer">
<p class="aviso"><b>Pepe acompaña, no diagnostica.</b> Es una práctica para casa. No reemplaza a una fonoaudióloga, un psicólogo ni al pediatra.</p>
${y?`<h2>Ajustes de ${esc(y.nombre)}</h2><label for="foco">Sonido que quieren practicar</label><select id="foco"><option value="">Todos</option>${Object.entries(SONIDOS).map(([k,v])=>`<option value="${k}" ${y.foco===k?'selected':''}>${v[0]}</option>`).join('')}</select><label for="niv">Nivel de la práctica diaria</label><select id="niv">${['Palabras cortas','Palabras medianas','Palabras largas','Palabras difíciles'].map((t,i)=>`<option value="${i+1}" ${(y.nivel||1)===i+1?'selected':''}>${t}</option>`).join('')}</select><p class="chico">Si ya va a la fonoaudióloga, pregúntenle qué sonido conviene. El nivel sube solo a medida que las palabras salen.</p>`:''}
<h2>Cómo acompañar</h2><ul><li><b>Poco y seguido.</b> Entre 5 y 10 minutos por día, a la hora en que esté descansado. Si se cansa, se corta.</li><li><b>Primero escucha, después habla.</b> Pónganse a su altura, que les vea la boca.</li><li><b>No le digan «decilo bien».</b> Repitan ustedes la palabra correcta con naturalidad. Si dice «el pedo come», respondan «sí, el perro come».</li><li><b>Denle tiempo.</b> No terminen las palabras por él o ella.</li><li><b>Celebren que probó,</b> no solo que le salió. Por eso Pepe da plumas también por el «casi».</li><li><b>Nada de imitarlo, apurarlo ni hacerlo hablar delante de otros.</b> La vergüenza hace que hable menos.</li><li><b>Llévenlo a la vida real.</b> Busquen en la cocina o en la calle las palabras del día.</li></ul>
<h2>Cuándo consultar</h2><p>Cada chico tiene su ritmo y la erre es de los sonidos que más tardan. Pidan una consulta con fonoaudiología si:</p><ul><li>a los 4 años o más, las personas de afuera de la familia no le entienden;</li><li>a los 6 años sigue cambiando o salteando varios sonidos;</li><li>arma frases muy cortas o no entiende consignas simples;</li><li>se traba con esfuerzo, se tapa la boca o evita hablar;</li><li>tuvo muchas otitis, pide que le repitan o sube mucho el volumen;</li><li><b>perdió palabras o habilidades que ya tenía: en ese caso, cuanto antes.</b></li></ul><p>El primer paso suele ser un control de audición. Si sufre, se aísla o lo cargan en la escuela, sumen también a un psicólogo o psicóloga infantil.</p>
<h2>Qué guardamos</h2><ul><li>El nombre y los avances quedan en este aparato.</li><li>La voz y la cámara no se envían ni se guardan en ningún lado. La grabación se borra al pasar de tarjeta.</li><li>Contamos cuántos aparatos usan Pepe, cuántas prácticas terminan y la edad elegida, con un número al azar y sin nombre.</li><li>Si dejan un mensaje en el buzón, lo leemos nosotros. No pongan apellido ni teléfono.</li></ul>
<h2>En qué se basa</h2><p>Escuchar un modelo, probar, oírse, juntar sílabas y volver sobre lo que cuesta son recursos habituales de la fonoaudiología. No incluimos ejercicios de soplar o mover la lengua como tratamiento, porque su utilidad para corregir sonidos no está demostrada.</p><ul class="chico"><li><a href="https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/" rel="noopener">ASHA: trastornos de los sonidos del habla</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11606383/" rel="noopener">Revisión sobre práctica del habla en casa (2025)</a></li><li><a href="https://talkbank.org/phon/access/0docs/vivar2009.pdf" rel="noopener">Desarrollo de los sonidos del español entre los 3 y los 5 años (Vivar y León, 2009)</a></li><li><a href="https://www.nidcd.nih.gov/health/speech-and-language" rel="noopener">NIDCD: hitos del habla y el lenguaje</a></li></ul>
${y?`<button class="texto" id="borrar">Borrar los datos de ${esc(y.nombre)} de este aparato</button>`:''}</div>`);$('#escena').hidden=true;
  if(y){$('#foco').onchange=e=>{y.foco=e.target.value;guardar()};$('#niv').onchange=e=>{y.nivel=+e.target.value;guardar()};
    clic('#borrar',b=>{if(b.dataset.ok){delete mem.chicos[mem.actual];delete mem.actual;guardar();portada()}else{b.dataset.ok=1;b.textContent='Tocá otra vez para borrar. No se puede deshacer.'}})}}

function buzon(){pantalla('¿Te sirvió?',`<form><p>Este buzón lo completa un adulto. Nos ayuda a mejorar a Pepe.</p><fieldset style="border:0;padding:0"><legend style="font-weight:700;margin-bottom:.5rem">¿Le sirvió?</legend><div class="opcion">${[['si','Sí'],['poco','Un poco'],['no','No']].map(([v,t])=>`<label><input type="radio" name="s" value="${v}" required>${t}</label>`).join('')}</div></fieldset>
  <label for="quien">Quién escribe</label><select id="quien"><option>Familia</option><option>Docente</option><option>Fonoaudiología</option><option>Psicología</option><option>Otra persona</option></select>
  <label for="msj">Qué funcionó o qué le falta (opcional)</label><textarea id="msj" rows="4" maxlength="600"></textarea><p class="chico">No pongan apellidos, teléfonos ni datos de salud.</p><button class="grande verde">Enviar mensaje</button><p id="av" role="status"></p></form>`,'centro');
  app.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;$('#av').textContent='Enviando…';
    try{const r=await enviar({tipo:'opinion',sirvio:f.s.value,mensaje:$('#msj').value,quien:$('#quien').value});if(!r.ok)throw 0;if(!f.isConnected)return;f.innerHTML='<h2>¡Gracias! Mensaje enviado.</h2>';saltar()}catch{b.disabled=false;const a=$('#av');if(a)a.textContent='No se pudo enviar. Revisá la conexión y tocá «Enviar mensaje» de nuevo.'}})}

document.addEventListener('visibilitychange',()=>{if(document.hidden){callar();cortarMic()}});
portada();
