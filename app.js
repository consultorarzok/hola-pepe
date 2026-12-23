'use strict';
const C=window.CONTENIDO,API='https://n8n.consultorarz.com/webhook/',OIDO=true; // OIDO: Pepe evalúa la palabra en nuestro servidor, solo con permiso del adulto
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
const yo=()=>mem.chicos[mem.actual],peque=()=>['3','4','5'].includes(yo()?.edad);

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
    try{const b=await traer((k.includes("/")?k:`audio/${k}.mp3`)+"?v=6");if(mio!==turno)return false;al?.();await tocar(b,C.cortes[k]?.[i])}catch{}
    if(mio!==turno)return false;await espera(pausa);if(mio!==turno)return false}
  return true}
async function decirNombre(cual){ // "hola" o "bravo": voz grabada si el nombre es común; si no, la voz del aparato
  const n=yo()?.nombre;if(!n)return;const c=plano(n);
  if(NOMBRES.includes(c))return decir(`audio/nombres/${c}-${cual}.mp3`);
  if(!window.speechSynthesis)return decir(cual==='hola'?'h-hola':'h-bien1');
  callar();const mio=turno;return new Promise(ok=>{const u=new SpeechSynthesisUtterance(cual==='hola'?`¡Hola, ${n}!`:`¡Muy bien, ${n}!`);const v=speechSynthesis.getVoices();u.lang='es-AR';u.voice=v.find(x=>/es[-_]AR/i.test(x.lang))||v.find(x=>/es[-_](419|MX|US)/i.test(x.lang))||v.find(x=>/^es/i.test(x.lang))||null;u.rate=.9;u.onend=u.onerror=()=>ok(mio===turno);speechSynthesis.speak(u);setTimeout(()=>ok(mio===turno),4000)})}
/* Consigna de cada pantalla: la repite la oreja, tocar a Pepe o, una sola vez, 8 segundos sin tocar nada */
let consigna=null,ocio,ocupado=false;
async function guiar(f){consigna=f;clearTimeout(ocio);const r=await f();if(consigna===f&&r!==false&&!ocupado){clearTimeout(ocio);ocio=setTimeout(()=>{if(consigna===f&&!flujo&&!ocupado)f()},8000)}return r}
const repetir=()=>{clearTimeout(ocio);if(!flujo&&!ocupado)consigna?.()};
$('#b-oir').addEventListener('click',repetir);$('#pepe').addEventListener('click',repetir);addEventListener('pointerdown',()=>clearTimeout(ocio),true);
const saltar=()=>{const p=$('#pepe');p.classList.remove('salta');void p.getBoundingClientRect();p.classList.add('salta')};

/* ---------- Micrófono: la voz del nene queda en la memoria y se borra al pasar de tarjeta ---------- */
let flujo,grabador;
const cortarMic=()=>{try{grabador?.state==='recording'&&grabador.stop()}catch{}flujo?.getTracks().forEach(t=>t.stop());flujo=null;$('#pepe').classList.remove('escucha')};
async function grabar(alAbrir){callar();flujo=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}});
  const p=[],mio=flujo,a=audio(),g=new MediaRecorder(mio);grabador=g;const fin=new Promise(ok=>g.onstop=ok);g.ondataavailable=e=>p.push(e.data);g.start();$('#pepe').classList.add('escucha');alAbrir?.();
  const oye=a.createAnalyser(),src=a.createMediaStreamSource(mio),d=new Float32Array(1024);oye.fftSize=1024;src.connect(oye);let piso=1,voz=0,callado=0;const t0=Date.now();
  const reloj=setInterval(()=>{oye.getFloatTimeDomainData(d);const n=Math.sqrt(d.reduce((x,v)=>x+v*v,0)/d.length);piso=Math.min(piso*1.01+1e-5,n+1e-4);if(n>Math.max(.012,piso*3)){voz++;callado=0}else if(voz>2)callado++;if(callado>=15||Date.now()-t0>7000)cortarMic()},100);
  try{await fin}finally{clearInterval(reloj);src.disconnect()}if(flujo===mio)cortarMic();return a.decodeAudioData(await new Blob(p,{type:p[0]?.type}).arrayBuffer())}
/* La palabra viaja sin nombre ni número: solo el sonido y qué palabra era */
async function evaluar(buf,clave){
  const n=Math.min(Math.ceil(buf.duration*16000),16000*7),o=new OfflineAudioContext(1,n,16000),f=o.createBufferSource();f.buffer=buf;f.connect(o.destination);f.start();
  const x=(await o.startRendering()).getChannelData(0),i=new Int16Array(n);for(let k=0;k<n;k++)i[k]=Math.max(-1,Math.min(1,x[k]))*32767;
  const b=new Uint8Array(i.buffer);let t='';for(let k=0;k<b.length;k+=8192)t+=String.fromCharCode(...b.subarray(k,k+8192));
  const c=new AbortController,q=setTimeout(()=>c.abort(),9000);
  try{const r=await fetch(API+'pepe-oido',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({palabra:clave,audio:btoa(t)}),signal:c.signal});return r.ok?await r.json():null}catch{return null}finally{clearTimeout(q)}}
function nivelar(b){const d=b.getChannelData(0);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m>.01&&m<.7){const g=.8/m;for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c);for(let i=0;i<x.length;i++)x[i]*=g}}return m>.01}

/* ---------- Qué sonidos tiene cada palabra ---------- */
const SONIDOS={s:['S',/s|z|c[eiéí]|x/],l:['L',/(^|[^lpbcfg])l(?!l)/],c:['C y K',/c(?![eiéíh])|qu|k/],g:['G',/g(?![eiéí])/],j:['J',/j|g[eiéí]/],d:['D',/d/],f:['F',/f/],ch:['CH',/ch/],ll:['LL',/ll|y/],nh:['Ñ',/ñ/],r:['R suave',/[aeiouáéíóú]r(?!r)/],rr:['R fuerte',/^r|rr/],tr:['Trabadas (pla, bra, tre)',/[pbcfg]l(?!l)|[pbtdcfg]r/]};
const tiene=(w,k)=>!k||SONIDOS[k][1].test(w.t.toLowerCase());

/* ---------- Dibujos ---------- */
const I={sigue:'<svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',oreja:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',repe:'<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg>'};
function boca(k){ // forma de los labios, dientes y lengua vista de frente
  const L='#D8564B',D='#5B1020',lab=(rx,ry,x='')=>`<ellipse cx="60" cy="40" rx="${rx+7}" ry="${ry+7}" fill="${L}"/><ellipse cx="60" cy="40" rx="${rx}" ry="${ry}" fill="${D}"/><clipPath id="cb"><ellipse cx="60" cy="40" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#cb)">${x}</g>`;
  const dA=y=>`<rect x="20" y="${y}" width="80" height="9" fill="#fff"/>`,len=(y,ry=12)=>`<ellipse cx="60" cy="${y}" rx="20" ry="${ry}" fill="#F08A8A"/>`;
  const f={a:lab(27,26,dA(12)+len(64)),e:lab(33,15,dA(23)+len(56)),i:lab(38,9,dA(30)+dA(41)),o:lab(16,19),u:lab(8,9),labios:`<path d="M20 40q20-17 40-8 20-9 40 8-20 17-40 17T20 40z" fill="${L}"/><path d="M22 40q38 6 76 0" stroke="${D}" stroke-width="3" fill="none"/>`,dientes:lab(31,16,len(40,13)+dA(23)),s:lab(35,10,dA(30)+dA(40)+'<path d="M20 39.5h80" stroke="#9AB" stroke-width="1.5"/>'),f:lab(30,11,dA(29))+`<path d="M28 43q32 24 64 0-32 6-64 0z" fill="${L}"/>`,atras:lab(26,20,dA(18)+len(48,15)),r:lab(29,17,len(38,14)+dA(22))+'<path d="M8 30q-6 10 0 20M112 30q6 10 0 20" stroke="#1B2A6B" stroke-width="3" fill="none" stroke-linecap="round"/>'};
  return `<svg class="boca" viewBox="0 0 120 80" role="img" aria-label="Así se pone la boca">${f[k]||f.a}</svg>`}
const dib=i=>`<img class="dibujo" src="img/${i}.svg" alt="">`;

/* ---------- Pantallas ---------- */
let limpiar=null,noes=0,seguidos=0; // cuántas veces Pepe escuchó otra cosa hoy
function pantalla(titulo,html,clase=''){callar();cortarMic();limpiar?.();limpiar=null;consigna=null;ocupado=false;clearTimeout(ocio);$('#barra').hidden=!titulo;$('#titulo').textContent=titulo||'';$('#escena').hidden=false;app.className=clase;app.innerHTML=html;scrollTo(0,0);pluma(0)}
function pluma(n=1){const y=yo();if(!y)return;y.plumas=(y.plumas||0)+n;$('#plumas b').textContent=y.plumas;if(n)guardar()}
const clic=(s,f)=>app.querySelectorAll(s).forEach(b=>b.addEventListener('click',e=>f(b,e)));

const CREDITO='<footer class="credito"><p>Creado por Consultora RZ</p><img src="img/consultora-rz.png" alt="Consultora RZ &amp; Asociados" width="720" height="141"><a href="https://consultorarz.com" target="_blank" rel="noopener">consultorarz.com</a></footer>';
function portada(){
  const otros=Object.keys(mem.chicos);
  pantalla('',`<h1>Hola, soy Pepe</h1><p>Soy un loro que está aprendiendo a hablar. ¿Practicamos juntos?</p>
  ${otros.length?`<div class="fila">${otros.map(n=>`<button class="grande" data-n="${esc(n)}">Soy ${esc(mem.chicos[n].nombre)}</button>`).join('')}</div>`:''}
  <form><label for="nombre">${otros.length?'O escribí otro nombre':'¿Cómo te llamás?'}</label><input id="nombre" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" required pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{2,20}" title="Solo letras">
  <div class="fila"><label for="edad">Edad</label><select id="edad" style="width:auto"><option value="">Elegir</option>${['3','4','5','6','7','8','9','10+'].map(e=>`<option>${e}</option>`).join('')}</select></div>
  ${OIDO?`<label class="permiso"><input type="checkbox" id="permiso" ${mem.oido?'checked':''}><span>Soy un adulto y dejo que Pepe escuche las palabras para responderle. La voz va a nuestro servidor, se analiza y se descarta: no la guardamos.</span></label>`:''}
  <button class="grande verde">¡Vamos!</button></form>
  <button class="texto" id="p-fam">Para la familia</button><p id="contador" class="chico"></p>${CREDITO}`,'centro');
  clic('[data-n]',b=>entrar(b.dataset.n));clic('#p-fam',familia);const pe=$('#permiso');if(pe)pe.onchange=()=>{mem.oido=pe.checked;guardar()};
  app.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const n=$('#nombre').value.trim().replace(/\s+/g,' ').toLowerCase().replace(/(^| )(.)/g,(m,a,l)=>a+may(l)),k=plano(n);if(n.length<2)return;mem.chicos[k]||={plumas:0,sabe:{}};if(OIDO)mem.oido=$('#permiso').checked;Object.assign(mem.chicos[k],{nombre:n,edad:$('#edad').value||mem.chicos[k].edad||''});guardar();entrar(k)});
  fetch(API+'pepe-numeros').then(r=>r.json()).then(d=>{const c=$('#contador');if(c&&d.personas>1)c.textContent=`Pepe ya se usó en ${d.personas.toLocaleString('es-AR')} teléfonos y computadoras.`}).catch(()=>{})}

async function entrar(k){mem.actual=k;guardar();anotar('visita');inicio(false);saltar();const y=yo();if(await decirNombre('hola')){if(!y.vio2){y.vio2=1;guardar();if(await decir('h-hola'))miNombre()}else guiar(()=>decir(peque()?['h-mjugar','h-mnombre','h-mnido']:'h-mision'))}}
const huevos=n=>`<svg viewBox="0 0 64 48" aria-hidden="true"><ellipse cx="22" cy="20" rx="9" ry="12" fill="#fff" stroke="#8FC4DA" stroke-width="2"/><ellipse cx="42" cy="20" rx="9" ry="12" fill="#FFD23F"/><path d="M4 24q28 12 56 0-2 22-28 22T4 24z" fill="#7A4A2B"/><path d="M10 32q22 9 44 0M16 39q16 6 32 0" stroke="#B98254" stroke-width="2.5" fill="none"/></svg>`;

function inicio(hablar=true){noes=seguidos=0;const y=yo();if(!y)return portada();
  const V={hoy,nombre:miNombre,nido:miNido,cual:()=>serie([['cual'],['cual']],'¿Cuál dije?'),letras,junta,palabras:()=>elegir([1,2],'Palabras'),dificil:()=>elegir([3,4],'Difíciles'),frases:()=>serie(C.frases.filter(f=>f.n<=(y.nivel||4)).map(x=>['frase',x]),'Frases'),espejo,aire,familia,buzon,portada,mas:()=>menu(true)};
  const menu=todo=>{if(peque()&&!todo){pantalla('Hola, '+y.nombre,`<div class="menu tres"><button class="hoy" data-v="hoy"><img src="img/parrot.svg" alt="">Jugar</button><button data-v="nombre"><span class="ej">${esc(may(y.nombre[0]))}</span>Mi nombre</button><button data-v="nido">${huevos()}Mi nido</button></div><div class="fila"><button class="texto" data-v="mas">Más juegos</button><button class="texto" data-v="familia">Para la familia</button><button class="texto" data-v="portada">Cambiar de nombre</button></div>`);
    clic('[data-v]',b=>{audio();V[b.dataset.v]()});if(hablar)guiar(()=>decir(['h-mjugar','h-mnombre','h-mnido']));return}
  pantalla('Hola, '+y.nombre,`<div class="menu"><button class="hoy" data-v="hoy">Practicar hoy</button>
  <button data-v="nombre"><span class="ej">${esc(may(y.nombre[0]))}</span>Mi nombre</button><button data-v="nido">${huevos()}Mi nido</button><button data-v="cual"><img src="img/ear.svg" alt="">¿Cuál dije?</button><button data-v="letras"><span class="ej">ABC</span>Letras</button><button data-v="junta"><span class="ej">M+A</span>Juntar</button>
  <button data-v="palabras"><img src="img/duck.svg" alt="">Palabras</button><button data-v="dificil"><img src="img/elephant.svg" alt="">Difíciles</button><button data-v="frases"><img src="img/open-book.svg" alt="">Frases</button></div>
  <div class="fila"><button class="blanco" data-v="espejo">Espejo</button><button class="blanco" data-v="aire">Respirar con Pepe</button></div>
  <div class="fila"><button class="texto" data-v="familia">Para la familia</button><button class="texto" data-v="buzon">¿Te sirvió?</button><button class="texto" data-v="portada">Cambiar de nombre</button></div>`);
  clic('[data-v]',b=>{audio();V[b.dataset.v]()});if(hablar)guiar(()=>decir('h-mision'))};menu(false)}
$('#b-inicio').addEventListener('click',()=>inicio());

/* Letras: en orden de dificultad, no alfabético */
const ETAPAS={1:'Las vocales',2:'Las primeras',3:'Las que siguen',4:'Las que más tardan'};
function letras(){const y=yo();pantalla('Letras',Object.entries(ETAPAS).map(([e,t])=>`<h2>${t}</h2><div class="fichas" style="justify-content:start">${C.letras.filter(l=>l.e==e).map(l=>`<button class="ficha ${y.sabe['l-'+l.id]>1?'sabida':''}" data-l="${l.id}">${l.l}</button>`).join('')}</div>`).join(''));
  clic('[data-l]',b=>{const i=C.letras.findIndex(l=>l.id===b.dataset.l),e=C.letras[i].e;serie(C.letras.slice(i).filter(l=>l.e===e).map(l=>['letra',l]),'Letras',letras)})}

/* Cómo suena cada letra según la que tiene al lado. Devuelve fichas {t, a: audios, b: boca} */
const RAROS={isabella:['ll'],antonella:['ll'],francesca:['c1'],joel:['j'],giovanni:['g','i'],gianna:['g','i'],gino:['g'],ximena:['x'],xiomara:['x'],michelle:['ch','e1'],charlotte:['ch','e'],jonathan:['j'],jennifer:['j'],jhon:['j'],john:['j'],gianluca:['g','i'],giuliana:['g','i']};
function sonar(nombre){const o=nombre.toLowerCase().replace(/\s/g,''),dier=[...o].map(c=>c==='ü'),s=[...o].map(c=>c==='ñ'?c:plano(c)).join(''),V='aeiou',R=[],v=c=>c!==undefined&&V.includes(c)&&c!=='',boc=id=>C.letras.find(l=>l.id===id)?.b||'a';
  const raro=RAROS[s]||[],visto={};
  for(let i=0;i<s.length;){const c=s[i],d=s[i+1],e=s[i+2],p=s[i-1];let n=1,a,b=boc(c==='ñ'?'nh':c);
    const sil=(fila,vo)=>[fila,V.indexOf(vo)],corta=id=>['l-'+id,'a-corta'];
    if(c==='c'&&d==='k'){n=2;a=corta('k')}
    else if(c==='c'&&d==='h'){n=2;a=v(e)?['a-ch',sil('s-ch',e)]:e==='r'?['a-especial','nombre']:corta('ch');b=boc('ch')}
    else if(c==='l'&&d==='l'){n=2;a=v(e)?['a-ll',sil('s-ll',e)]:corta('l');b=boc('ll')}
    else if(c==='r'&&d==='r'){n=2;a=['a-rr',sil('s-r',v(e)?e:'a')];b=boc('rr')}
    else if(c==='s'&&d==='h'){n=2;a=['a-sh'];b=boc('ch')}
    else if(c==='p'&&d==='h'){n=2;a=['a-ph'];b=boc('f')}
    else if(c===d&&c!=='c'){n=2;a=['a-doble',...(v(c)?['a-'+c,sil('s-vocales',c)]:v(e)?[sil('s-'+(c==='z'?'s':c==='v'?'b':c),e)]:['a-corta'])]}
    else if(v(c)){a=c==='u'&&!dier[i]&&(p==='q'||p==='g')&&(d==='e'||d==='i')?['a-umuda']:['a-'+c,sil('s-vocales',c)]}
    else if(c==='h')a=['a-h'];
    else if(c==='w')a=['a-w'];else if(c==='x')a=['a-x'];
    else if(c==='q')a=['a-q',...(d==='u'&&v(e)?[sil('s-c',e)]:[])];
    else if(c==='y')a=v(d)?['a-y',sil('s-ll',d)]:['a-yvocal','a-i'].slice(0,1);
    else{const cons=c==='ñ'?'nh':c;
      if('pbcfgtd'.includes(c)&&(d==='r'||d==='l')&&v(e)&&C.silabas.some(f=>f.id==='s-'+c+d))a=['a-'+c,sil('s-'+c+d,e)];
      else if((c==='r'||c==='l')&&'pbcfgtd'.includes(p||'-')&&v(d)&&C.silabas.some(f=>f.id==='s-'+p+c))a=['a-'+c,sil('s-'+p+c,d)];
      else{let vo=v(d)?d:d==='h'&&v(e)?e:c==='g'&&d==='u'&&v(e)?e:null;if(c==='g'&&d==='u'&&!dier[i+1]&&(e==='e'||e==='i'))vo=e;
        const suave=vo==='e'||vo==='i',fila=c==='c'?(suave?'s-s':'s-c'):c==='g'?(suave&&d!=='u'?'s-j':'s-g'):c==='z'?'s-s':c==='v'?'s-b':c==='k'?'s-c':c==='r'?(!i||'nls'.includes(p)?'s-r':'s-r-suave'):'s-'+cons;
        if(c==='c'&&suave)b=boc('s');a=vo?['a-'+cons,sil(fila,vo)]:corta(cons)}}
    const t=s.slice(i,i+n);visto[t]=(visto[t]||0)+1;if(raro.includes(t)||raro.includes(t+visto[t]))a=['a-especial','nombre'];
    R.push({t:[...nombre.replace(/\s/g,'')].slice(i,i+n).join(''),a,b});i+=n}
  return R}
function miNombre(){const n=yo().nombre,ls=sonar(n);
  pantalla('Mi nombre',`<div class="tarjeta"><div class="fichas nom">${ls.map((l,i)=>`<button class="ficha" data-i="${i}">${esc(may(l.t))}</button>`).join('')}</div><div id="det">${boca(ls[0].b)}</div></div><div class="acciones"><button id="todo">${I.oreja}Mi nombre</button><button id="mic" class="mic">${I.mic}<span>Hablar</span></button><button id="ya">${I.sigue}Seguir</button></div><p id="av" class="chico" style="text-align:center" role="status"></p>`);
  const caja=$('.nom'),marca=i=>{app.querySelectorAll('.ficha').forEach((x,k)=>x.classList.toggle('suena',k===i));if(ls[i]&&$('#det'))$('#det').innerHTML=boca(ls[i].b)};
  const una=async i=>{marca(i);for(const x of ls[i].a)if(!(await(x==='nombre'?decirNombre('hola'):decir([x],120))))return false;return true};
  const todo=async()=>{if(!await decir('h-nom0'))return false;for(let i=0;i<ls.length;i++)if(!await una(i)||!caja.isConnected)return false;marca(-1);return await decir('h-nom1')&&await decirNombre('hola')&&decir('h-nom2')};
  clic('[data-i]',b=>una(+b.dataset.i));$('#todo').onclick=async()=>{marca(-1);await decirNombre('hola')};$('#ya').onclick=()=>inicio();
  usarMic($('#mic'),async()=>{pluma();saltar();await decirNombre('bravo')});guiar(todo)}

/* El nido: las palabras que ya llevaron a casa */
const alNido=w=>{const y=yo();y.nido||=[];if(!y.nido.includes(w.id))y.nido.push(w.id);guardar()};
function miNido(){const ws=(yo().nido||[]).map(id=>C.palabras.find(w=>w.id===id)).filter(Boolean);
  pantalla('Mi nido',`${ws.length?`<div class="nido">${ws.map(w=>`<button data-w="${w.id}" aria-label="${w.t}"><img src="img/${w.i}.svg" alt=""></button>`).join('')}</div>`:`<div class="nido vacio">${huevos()}</div><p style="text-align:center">Todavía no hay palabras. ¡Vamos a buscar la primera!</p>`}<button class="grande" id="jugar" style="justify-self:center">Jugar</button>`);
  clic('[data-w]',b=>decir('p-'+b.dataset.w));clic('#jugar',hoy);guiar(()=>decir(ws.length?'h-mnido':'h-mision'))}

/* ¿Cuál dije? Se responde tocando el dibujo: entrena el oído antes de hablar */
function cual(caja,_,x,sig){const y=yo(),P=C.pares.map(p=>p.map(id=>C.palabras.find(w=>w.id===id))),l=x?P.filter(p=>p.some(x)):[],par=mezcla(azar(l.length?l:P)),bien=azar(par);
  caja.innerHTML=`<div class="dos">${par.map(w=>`<button data-w="${w.id}" aria-label="${w.t}"><img src="img/${w.i}.svg" alt=""></button>`).join('')}</div>`;
  let hecho=false;clic('[data-w]',async b=>{if(hecho)return;if(b.dataset.w!==bien.id){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return decir(['h-cualno','p-'+bien.id])}
    hecho=true;b.classList.add('suena');pluma();saltar();await decir(['h-cualsi','p-'+bien.id]);if(b.isConnected)sig()});guiar(()=>decir(['h-cual','p-'+bien.id]))}

/* Elegir qué palabra llevar al nido, y después decirla */
function escoger(caja,_,ws,sig){caja.innerHTML=`<div class="dos">${ws.map(w=>`<button data-w="${w.id}" aria-label="${w.t}"><img src="img/${w.i}.svg" alt=""></button>`).join('')}</div>`;const bs=[...caja.querySelectorAll('button')],m=i=>()=>bs.forEach((b,k)=>b.classList.toggle('suena',k===i));
  clic('[data-w]',b=>practicar(caja,'palabra',ws.find(w=>w.id===b.dataset.w),sig));guiar(async()=>{const r=await decir(['h-elegi',...ws.map((w,i)=>['p-'+w.id,0,m(i)])],300);m(-1)();return r})}

/* Juntar consonante + vocal */
function junta(){const filas=C.silabas.filter(s=>s.id!=='s-vocales');let f=filas[0],usados=new Set;
  pantalla('Juntar',`<div class="fichas" id="cons">${filas.map(s=>`<button class="ficha" style="font-size:1.25rem;min-width:3.2rem;min-height:3.2rem" data-f="${s.id}">${s.l}</button>`).join('')}</div><div class="tarjeta"><p class="letrota" id="res">M</p></div><div class="fichas" id="voc"></div>`);
  const voc=()=>{$('#res').textContent=f.l.split(' ')[0];$('#cons').querySelectorAll('button').forEach(b=>b.classList.toggle('elegida',b.dataset.f===f.id));$('#voc').innerHTML='AEIOU'.split('').map((v,i)=>`<button class="ficha" data-v="${i}">${v}</button>`).join('');clic('[data-v]',b=>{const i=+b.dataset.v;app.querySelectorAll('#voc .ficha').forEach(x=>x.classList.toggle('suena',x===b));$('#res').textContent=may(f.s[i]);usados.add(f.id+i);if(usados.size%5===0){pluma();saltar()}decir([[f.id,i]])})};
  clic('[data-f]',b=>{f=filas.find(s=>s.id===b.dataset.f);voc();decir([0,1,2,3,4].map(i=>[f.id,i,()=>{const r=$('#res');if(r)r.textContent=may(f.s[i])}]),250)});voc();decir('h-junta')}

function elegir(ns,t){const y=yo(),ws=C.palabras.filter(w=>ns.includes(w.n)&&tiene(w,y.foco));const lista=ws.length>2?ws:C.palabras.filter(w=>ns.includes(w.n));
  pantalla(t,`${y.foco?`<p>Practicando: <b>${SONIDOS[y.foco][0]}</b>${ws.length>2?'':'. Acá no hay suficientes palabras con ese sonido, van todas.'}</p>`:''}<div class="menu">${lista.map(w=>`<button data-w="${w.id}"><img src="img/${w.i}.svg" alt=""><span style="font:700 1.05rem Andika;overflow-wrap:anywhere">${may(w.t)}</span></button>`).join('')}</div>`);
  clic('[data-w]',b=>{const i=lista.findIndex(w=>w.id===b.dataset.w);serie([...lista.slice(i),...lista.slice(0,i)].map(w=>['palabra',w]),t,()=>elegir(ns,t))})}

/* Práctica de hoy: un solo sonido por día. 5 pasos; 3 pasos de 3 a 5 años */
const LLAVE={r:'rr',rr:'rr'};
const conLetra=l=>{const k=LLAVE[l.id]||l.id;return SONIDOS[k]?w=>tiene(w,k):w=>w.t.includes(l.l.toLowerCase())};
function hoy(){const y=yo(),s=y.sabe,nivel=y.nivel||1,ch=peque(),tope=ch?1:Math.min(4,nivel+1),ord=a=>mezcla(a).sort((x,z)=>(s['p-'+x.id]??.5)-(s['p-'+z.id]??.5));noes=seguidos=0;
  const pal=C.palabras.filter(w=>w.n<=tope&&(!ch||w.s.length<3)),cand='m p t n b l s c d f g j ch ll r'.split(' ').map(id=>C.letras.find(l=>l.id===id)).filter(l=>l.e<=Math.max(ch?2:3,Math.min(4,nivel+1))&&pal.filter(conLetra(l)).length>=3);
  const L=(y.foco&&y.foco!=='tr'&&C.letras.find(l=>l.id===y.foco))||cand[(y.sesiones||0)%cand.length],f=y.foco==='tr'?w=>tiene(w,'tr'):conLetra(L);
  let ws=ord(pal.filter(f));if(ws.length<3)ws=[...ws,...ord(C.palabras.filter(w=>f(w)&&!ws.includes(w))),...ord(pal.filter(w=>!ws.includes(w)))].slice(0,3);
  const a=ws.find(w=>w.s.length>1)||C.palabras[0],[b,c]=ws.filter(w=>w!==a),fr=azar(C.frases.filter(q=>q.n<=nivel));
  serie(ch?[['cual',f],['escoger',[b,c]],['palabra',a]]:[['letra',L],['cual',f],['armar',a],['escoger',[b,c]],['frase',fr]],'Practicar hoy',inicio,true)}

function serie(pasos,titulo,volver=inicio,esHoy=false){let i=0;const ver=()=>{if(i>=pasos.length)return esHoy?final():volver();
    const [tipo,x]=pasos[i],sig=()=>{i++;ver()};pantalla(titulo,esHoy?`<div class="avance" role="img" aria-label="Paso ${i+1} de ${pasos.length}">${pasos.map((_,k)=>`<i class="${k<=i?'ya':''}"></i>`).join('')}</div><div id="paso"></div><button class="texto pausa" id="pausa">Descanso</button>`:'<div id="paso"></div>');
    clic('#pausa',async()=>{inicio(false);await decir('h-descanso')});({armar,cual,escoger}[tipo]||practicar)($('#paso'),tipo,x,sig,w=>pasos.splice(i+1,0,['palabra',w]))};ver()}

/* Botón de micrófono: abre, avisa cuando ya escucha, corta solo y entrega la grabación */
function usarMic(mic,alFin){mic.onclick=async()=>{if(flujo){cortarMic();return}const av=t=>{const a=$('#av');if(a&&mic.isConnected)a.textContent=t},txt=t=>mic.querySelector('span').textContent=t;consigna&&clearTimeout(ocio);
    if(!navigator.mediaDevices||!window.MediaRecorder){av('Este navegador no deja grabar. Igual pueden decirla en voz alta y tocar «Seguir».');return}
    mic.disabled=true;ocupado=true;clearTimeout(ocio);
    try{const b=await grabar(()=>{mic.disabled=false;mic.classList.add('graba');txt('Te escucho')});if(!mic.isConnected)return;mic.classList.remove('graba');txt('Hablar');mic.disabled=true;await alFin(b)}
    catch(e){cortarMic();av(e.name==='NotAllowedError'?'Falta el permiso del micrófono. Un adulto puede darlo desde el candado de la dirección.':'No pude usar el micrófono. Igual pueden decirla en voz alta y tocar «Seguir».')}
    if(!mic.isConnected)return;ocupado=false;mic.classList.remove('graba');txt('Hablar');mic.disabled=false}}
const PISTAS={k:'pk',s:'ps',f:'pf',l:'pl',t:'pt',p:'pp',C:'pch',x:'pj'};
function practicar(caja,tipo,x,sig,facil){
  const clave=tipo==='letra'?'l-'+x.id:tipo==='palabra'?'p-'+x.id:x.id,y=yo();let voz=null,no=0,duda=0,mudo=0,listo=false;
  const cara=tipo==='letra'?`<div class="fila"><p class="letrota">${x.l}${x.l.toLowerCase()}</p>${boca(x.b)}</div><p class="pista">${x.pista}</p><div class="fila">${dib(x.i).replace('dibujo"','dibujo" style="width:4rem"')}<b style="font-size:1.6rem">${may(x.p)}</b></div>`
   :tipo==='palabra'?`${dib(x.i)}<p class="palabra">${x.s.map((s,i)=>`<button data-s="${i}">${may(s)}</button>`).join('')}</p>`:`${dib(x.i)}<p class="frase">${x.t}</p>`;
  caja.innerHTML=`<div class="tarjeta">${cara}</div><div class="acciones"><button id="oir">${I.oreja}Escuchar</button><button id="mic" class="mic">${I.mic}<span>Hablar</span></button><button id="sig">${I.sigue}Seguir</button></div><p id="av" class="chico" style="text-align:center" role="status"></p><div class="fila"><button class="texto" id="repe" hidden>Oír mi voz</button><button class="texto" id="adulto" hidden>Adulto: sí la dijo bien</button></div>`;
  if(OIDO&&!mem.oido&&tipo==='palabra')$('#av').textContent='Pepe no está corrigiendo. Un adulto puede activarlo en «Para la familia».';
  const marca=i=>()=>caja.querySelectorAll('[data-s]').forEach((b,k)=>b.classList.toggle('suena',k===i));
  const pasosDe=()=>tipo==='palabra'&&x.s.length>1?[clave,...x.s.map((_,i)=>['c-'+x.id,i,marca(i)]),[clave,0,marca(-1)]]:[clave],modelo=()=>decir(pasosDe(),260);
  const mic=$('#mic'),sabe=v=>{y.sabe[clave]=Math.max(0,Math.min(3,(y.sabe[clave]??0)+v));guardar()};
  const cerrar=async(frases,v)=>{if(listo)return;listo=true;mic.disabled=true;cortarMic();sabe(v);pluma();if(v>0){if(tipo==='palabra'){alNido(x);frases=[].concat(frases,'h-nido')}saltar()}await decir(frases);if(mic.isConnected)sig()};
  $('#oir').onclick=()=>modelo();$('#sig').onclick=()=>{cortarMic();if(!listo){listo=true;callar();sig()}};$('#repe').onclick=()=>{if(voz){callar();tocar(voz)}};
  $('#adulto').onclick=()=>{noes=Math.max(0,noes-1);seguidos=0;cerrar('h-'+azar(['si1','si2','si3']),1)};
  clic('[data-s]',b=>{const i=+b.dataset.s;marca(i)();decir(x.s.length>1?[['c-'+x.id,i]]:clave)});
  usarMic(mic,async b=>{const copia=b,juzga=OIDO&&mem.oido&&tipo==='palabra';let r=null;
    if(juzga){$('#pepe').classList.add('escucha');r=await evaluar(copia,clave);$('#pepe').classList.remove('escucha');if(!mic.isConnected||listo)return}
    const seOye=nivelar(b);if(seOye){voz=b;$('#repe').hidden=false}
    let k=juzga?r?.r||'duda':'';if(k==='no'&&peque())k='modelo';
    if(!seOye||k==='silencio'){if(++mudo>2)return cerrar(['h-duda2',clave],0);return void await decir('h-silencio')}
    if(k==='si'){seguidos=0;return cerrar('h-'+azar(['si1','si2','si3']),1)}
    if(k==='modelo'||(k==='no'&&noes>=3)){if(++duda>1||k==='no')return cerrar(['h-duda2',...pasosDe()],0);$('#adulto').hidden=false;return void await decir(['h-noentendi',...pasosDe(),'h-probamos'],260)}
    if(k==='duda'){if(++duda>1)return cerrar(['h-duda2',clave],0);$('#adulto').hidden=false;return void await decir('h-duda1')}
    if(k==='no'){noes++;$('#adulto').hidden=false;
      if(++no>1){if(++seguidos>1&&facil){facil(azar(C.palabras.filter(w=>w.n===1&&w.s.length===2)));seguidos=0}return cerrar(['h-no2',...pasosDe()],-.5)}
      const p=PISTAS[r.sonido];return void await decir([r.falta?'h-falta':'h-no1',...pasosDe(),...(p&&!r.falta?['h-'+p]:[]),'h-probamos'],260)}
    callar();const mio=turno;await tocar(voz);if(mio===turno&&mic.isConnected)await cerrar(tipo==='palabra'?'h-bien1':'h-'+azar(['bien1','bien2','bien5']),.5)});
  guiar(async()=>await decir(tipo==='frase'?'h-frase':[])&&await modelo()&&decir(tipo==='palabra'?'h-decila':'h-proba'))}

/* Armar la palabra con sus sílabas */
function armar(caja,_,x,sig){let k=0;caja.innerHTML=`<div class="tarjeta">${dib(x.i)}<div class="huecos">${x.s.map(()=>'<span></span>').join('')}</div></div><div class="fichas"></div>`;
  let orden=mezcla(x.s.map((_,i)=>i));if(orden.every((v,i)=>v===i))orden.reverse();
  const f=caja.querySelector('.fichas');f.innerHTML=orden.map(i=>`<button class="ficha" data-i="${i}">${may(x.s[i])}</button>`).join('');
  clic('.ficha[data-i]',async b=>{const i=+b.dataset.i;if(x.s[i]!==x.s[k]){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');decir('h-otra');return}
    b.classList.add('usada');b.disabled=true;caja.querySelectorAll('.huecos span')[k].textContent=may(x.s[i]);k++;
    if(k<x.s.length)return decir([['c-'+x.id,i]]);pluma();alNido(x);saltar();await decir([['c-'+x.id,i],'p-'+x.id,'h-armaste']);if(b.isConnected)sig()});
  guiar(()=>decir(['h-toca','p-'+x.id]))}

function final(){const y=yo();y.sesiones=(y.sesiones||0)+1;const h=C.palabras.filter(w=>(y.sabe['p-'+w.id]||0)>=2).length;y.nivel=Math.min(4,Math.max(y.nivel||1,1+Math.floor(h/8)));guardar();anotar('sesion');
  pantalla('¡Listo por hoy!',`<h1>¡Muy bien, ${esc(y.nombre)}!</h1><p>Estas palabras ya están en tu nido. Mañana buscamos más.</p><div class="nido">${(y.nido||[]).slice(-6).map(id=>C.palabras.find(w=>w.id===id)).filter(Boolean).map(w=>`<button data-w="${w.id}" aria-label="${w.t}"><img src="img/${w.i}.svg" alt=""></button>`).join('')}</div><button class="grande" id="ini">Volver al inicio</button><button class="texto" id="bz">Contanos si te sirvió</button>`,'centro');
  clic('#ini',()=>inicio());clic('#bz',buzon);clic('[data-w]',b=>decir('p-'+b.dataset.w));saltar();decirNombre('bravo').then(ok=>ok&&decir('h-fin'))}

async function espejo(){pantalla('Espejo','<video id="espejo" autoplay playsinline muted></video><p class="centro" style="text-align:center" id="av">Tocá una boca y copiala.</p><div class="fichas" id="bs"></div>');
  let v;const aqui=$('#espejo');limpiar=()=>{v?.getTracks().forEach(t=>t.stop());v=null};
  const L=['a','e','i','o','u','m','f','s','l','r'].map(id=>C.letras.find(l=>l.id===id));$('#bs').innerHTML=L.map(l=>`<button class="ficha" data-l="${l.id}">${boca(l.b).replace('class="boca"','class="boca" style="width:4.5rem;display:block"')}${l.l}</button>`).join('');
  clic('[data-l]',b=>{const l=L.find(z=>z.id===b.dataset.l);$('#av').textContent=l.pista;decir('l-'+l.id)});decir('h-espejo');
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});if(!aqui.isConnected)return s.getTracks().forEach(t=>t.stop());v=s;aqui.srcObject=s}catch{if(aqui.isConnected){aqui.hidden=true;$('#av').textContent='No pude abrir la cámara. Pueden usar un espejo de verdad, sirve igual.'}}}

function aire(){pantalla('Respirar con Pepe','<div class="globo"></div><h2 id="ai">Tomamos aire</h2><p>Tres veces, despacito. Sirve para calmarse antes de practicar.</p>','centro');decir('h-aire');let i=0;const t=setInterval(()=>{const a=$('#ai');if(!a)return clearInterval(t);i++;a.textContent=i>=6?'¡Listo! ¿Practicamos?':i%2?'Lo soltamos':'Tomamos aire';if(i>=6)clearInterval(t)},4000);limpiar=()=>clearInterval(t)}

function familia(){const y=yo();pantalla('Para la familia',`<div class="leer">
<p class="aviso"><b>Pepe acompaña, no diagnostica.</b> Es una práctica para casa. No reemplaza a una fonoaudióloga, un psicólogo ni al pediatra.</p>
<p class="aviso rojo"><b>Vayan a la guardia o llamen al 107 ya</b> si de golpe deja de hablar o habla raro, se le tuerce la cara, pierde fuerza de un lado o tiene una convulsión. Si de golpe deja de oír, consulten ese mismo día.</p>
${OIDO?`<h2>El oído de Pepe</h2><label class="permiso"><input type="checkbox" id="perm2" ${mem.oido?'checked':''}><span>Dejo que Pepe escuche las palabras y le responda si las entendió.</span></label><p>Compara los sonidos con los de la palabra. Puede equivocarse: por eso está el botón «Adulto: sí la dijo bien», y ustedes mandan. Con la erre y las trabadas no corrige, solo muestra cómo se dice. No sirve para diagnosticar.</p>`:''}
${y?`<h2>Ajustes de ${esc(y.nombre)}</h2><label for="foco">Sonido que quieren practicar</label><select id="foco"><option value="">Todos</option>${Object.entries(SONIDOS).map(([k,v])=>`<option value="${k}" ${y.foco===k?'selected':''}>${v[0]}</option>`).join('')}</select><label for="ed2">Edad</label><select id="ed2">${['3','4','5','6','7','8','9','10+'].map(e=>`<option ${y.edad===e?'selected':''}>${e}</option>`).join('')}</select><p class="chico">Entre los 3 y los 5 años, Pepe usa un menú con dibujos que se puede usar sin leer.</p><label for="niv">Nivel de la práctica diaria</label><select id="niv">${['Palabras cortas','Palabras medianas','Palabras largas','Palabras difíciles'].map((t,i)=>`<option value="${i+1}" ${(y.nivel||1)===i+1?'selected':''}>${t}</option>`).join('')}</select><p class="chico">Si ya va a la fonoaudióloga, pregúntenle qué sonido conviene. El nivel sube solo a medida que las palabras salen.</p>`:''}
<h2>Cómo acompañar</h2><ul><li><b>Poco y seguido.</b> Entre 5 y 8 minutos por día, cinco días por semana (de 3 a 5 años, entre 3 y 5 minutos, siempre con un adulto al lado). Si se cansa, se corta.</li><li><b>Primero escucha, después habla.</b> Pónganse a su altura, que les vea la boca.</li><li><b>No le digan «decilo bien».</b> Repitan ustedes la palabra correcta con naturalidad. Si dice «el pedo come», respondan «sí, el perro come».</li><li><b>Denle tiempo.</b> No terminen las palabras por él o ella.</li><li><b>Celebren que probó,</b> no solo que le salió. Por eso Pepe da plumas por probar.</li><li><b>Nada de imitarlo, apurarlo ni hacerlo hablar delante de otros.</b> La vergüenza hace que hable menos.</li><li><b>Llévenlo a la vida real.</b> Busquen en la cocina o en la calle las palabras del día.</li></ul>
<h2>Cuándo consultar</h2><p>Cada chico tiene su ritmo y la erre es de los sonidos que más tardan. Pidan una consulta con fonoaudiología si:</p><ul><li>a los 4 años o más, las personas de afuera de la familia no le entienden;</li><li>a los 6 años sigue cambiando o salteando varios sonidos;</li><li>arma frases muy cortas o no entiende consignas simples;</li><li>se traba con esfuerzo, se tapa la boca o evita hablar;</li><li>tuvo muchas otitis, pide que le repitan o sube mucho el volumen;</li><li><b>perdió palabras o habilidades que ya tenía: en ese caso, cuanto antes.</b></li></ul><p>No hace falta esperar: junto con la fonoaudióloga, pidan un control de audición. Si sufre, se aísla o lo cargan en la escuela, sumen también a un psicólogo o psicóloga infantil.</p>
<h2>Qué guardamos</h2><ul><li>El nombre y los avances quedan en este aparato.</li>${OIDO?`<li>Si un adulto lo permite, la voz de las palabras viaja a nuestro servidor para compararla, sin el nombre, y se descarta en el momento. No la guardamos ni la compartimos con otras empresas. Sin permiso, la voz no sale del aparato.</li><li>La cámara no se envía ni se guarda.</li>`:'<li>La voz y la cámara no se envían ni se guardan en ningún lado. La grabación se borra al pasar de tarjeta.</li>'}<li>Contamos cuántos aparatos usan Pepe, cuántas prácticas terminan y la edad elegida, con un número al azar y sin nombre.</li><li>Si dejan un mensaje en el buzón, lo leemos nosotros. No pongan apellido ni teléfono.</li></ul>
<h2>En qué se basa</h2><p>Escuchar un modelo, probar, oírse, juntar sílabas y volver sobre lo que cuesta son recursos habituales de la fonoaudiología. No incluimos ejercicios de soplar o mover la lengua como tratamiento, porque su utilidad para corregir sonidos no está demostrada.</p><ul class="chico"><li><a href="https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/" rel="noopener">ASHA: trastornos de los sonidos del habla</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11606383/" rel="noopener">Revisión sobre práctica del habla en casa (2025)</a></li><li><a href="https://talkbank.org/phon/access/0docs/vivar2009.pdf" rel="noopener">Desarrollo de los sonidos del español entre los 3 y los 5 años (Vivar y León, 2009)</a></li><li><a href="https://www.nidcd.nih.gov/health/speech-and-language" rel="noopener">NIDCD: hitos del habla y el lenguaje</a></li></ul>
${y?`<button class="texto" id="borrar">Borrar los datos de ${esc(y.nombre)} de este aparato</button>`:''}</div>${CREDITO}`);$('#escena').hidden=true;const pm=$('#perm2');if(pm)pm.onchange=()=>{mem.oido=pm.checked;guardar()};
  if(y){$('#foco').onchange=e=>{y.foco=e.target.value;guardar()};$('#ed2').onchange=e=>{y.edad=e.target.value;guardar()};$('#niv').onchange=e=>{y.nivel=+e.target.value;guardar()};
    clic('#borrar',b=>{if(b.dataset.ok){delete mem.chicos[mem.actual];delete mem.actual;guardar();portada()}else{b.dataset.ok=1;b.textContent='Tocá otra vez para borrar. No se puede deshacer.'}})}}

function buzon(){pantalla('¿Te sirvió?',`<form><p>Este buzón lo completa un adulto. Nos ayuda a mejorar a Pepe.</p><fieldset style="border:0;padding:0"><legend style="font-weight:700;margin-bottom:.5rem">¿Le sirvió?</legend><div class="opcion">${[['si','Sí'],['poco','Un poco'],['no','No']].map(([v,t])=>`<label><input type="radio" name="s" value="${v}" required>${t}</label>`).join('')}</div></fieldset>
  <label for="quien">Quién escribe</label><select id="quien"><option>Familia</option><option>Docente</option><option>Fonoaudiología</option><option>Psicología</option><option>Otra persona</option></select>
  <label for="msj">Qué funcionó o qué le falta (opcional)</label><textarea id="msj" rows="4" maxlength="600"></textarea><p class="chico">No pongan apellidos, teléfonos ni datos de salud.</p><button class="grande verde">Enviar mensaje</button><p id="av" role="status"></p></form>`,'centro');
  app.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;$('#av').textContent='Enviando…';
    try{const r=await enviar({tipo:'opinion',sirvio:f.s.value,mensaje:$('#msj').value,quien:$('#quien').value});if(!r.ok)throw 0;if(!f.isConnected)return;f.innerHTML='<h2>¡Gracias! Mensaje enviado.</h2>';saltar()}catch{b.disabled=false;const a=$('#av');if(a)a.textContent='No se pudo enviar. Revisá la conexión y tocá «Enviar mensaje» de nuevo.'}})}

document.addEventListener('visibilitychange',()=>{if(document.hidden){callar();cortarMic()}});
portada();
