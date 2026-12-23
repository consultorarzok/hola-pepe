// Prueba la app en un celular simulado. No escribe en el registro real. Uso: node herramientas/probar.js carpeta-capturas
const {chromium}=require(process.env.PW||'playwright'),fs=require('fs'),path=require('path');const S=process.argv[2]||'.',R=path.join(__dirname,'..'),B='https://consultorarzok.github.io/hola-pepe/';
const mime={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',mp3:'audio/mpeg',woff2:'font/woff2',json:'application/json'};
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:390,height:800},deviceScaleFactor:1.5,permissions:['microphone','camera']});const p=await c.newPage(),err=[],post=[],tocados=new Set;let ok=0;
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()));
await p.route(B+'**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname.replace('/hola-pepe/',''))||'index.html',f=path.join(R,u);if(u.endsWith('mp3'))tocados.add(u);fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:mime[f.split('.').pop()]}):(err.push('404 '+u),r.fulfill({status:404}))});
await p.route('https://n8n.consultorarz.com/**',r=>{const q=r.request();if(q.method()==='POST'){post.push(q.postData());r.fulfill({json:{ok:true}})}else r.fulfill({json:{personas:12,practicas:30}})});
const t=(n,v)=>{if(v)ok++;else err.push('FALLA: '+n)},foto=async n=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);t('sin desborde en '+n,w<=0);await p.screenshot({path:`${S}/${n}.png`})};
await p.goto(B);await p.waitForTimeout(500);await foto('1-portada');
await p.fill('#nombre','tiago');await p.selectOption('#edad','6');await p.click('text=¡Vamos!');await p.waitForTimeout(700);t('voz de Tiago',tocados.has('audio/nombres/tiago-hola.mp3'));await foto('2-inicio');
await p.click('[data-v=hoy]');
for(let i=0;i<8;i++){await p.waitForSelector('#paso > *');await p.waitForTimeout(250);if(await p.$('.huecos')){if(!fs.existsSync(S+'/4-armar.png'))await foto('4-armar');
   const pal=await p.evaluate(()=>C.palabras.find(w=>w.s.length===document.querySelectorAll('.huecos span').length&&document.querySelector('.dibujo').src.endsWith('/'+w.i+'.svg')).s);
   for(const s of pal)await p.evaluate(s=>[...document.querySelectorAll('.ficha')].find(b=>!b.disabled&&b.textContent===s.toLocaleUpperCase('es-AR')).click(),s);
 }else{if(i===0){await foto('3-letra');await p.click('#mic');await p.waitForTimeout(1300);await p.click('#mic');await p.waitForTimeout(900);t('se oye su voz',await p.isEnabled('#repe'))}if(i===4)await foto('5-palabra');await p.click('[data-r="2"]')}
 const ant=await p.evaluate(()=>document.querySelectorAll('.avance .ya').length);await p.waitForFunction(a=>document.querySelectorAll('.avance .ya').length!==a,ant,{timeout:15000})}
await p.waitForSelector('#ini');await foto('6-final');t('avisa la práctica',post.some(x=>x.includes('sesion')));t('nunca viaja el nombre',!post.join().toLowerCase().includes('tiago'));
await p.click('#ini');for(const [v,n] of [['nombre','7-nombre'],['letras','8-letras'],['junta','9-juntar'],['dificil','10-dificiles'],['frases','11-frases'],['espejo','12-espejo'],['aire','13-aire'],['familia','14-familia'],['buzon','15-buzon']]){await p.click(`[data-v=${v}]`);await p.waitForTimeout(400);
 if(v==='nombre')await p.click('[data-i="0"]');if(v==='junta'){await p.click('[data-f=s-tr]');await p.waitForTimeout(150);await p.click('[data-v="0"]')}await p.waitForTimeout(200);await foto(n);
 if(v==='dificil'){await p.click('[data-w=helicoptero]');await p.waitForTimeout(300);await foto('10b-helicoptero')}
 if(v==='buzon'){await p.click('text=Un poco');await p.fill('#msj','hola');await p.click('text=Enviar mensaje');await p.waitForSelector('text=Mensaje enviado');t('opinión',post.some(x=>x.includes('"poco"')))}await p.click('#b-inicio')}
await p.setViewportSize({width:320,height:568});await foto('16-chico');await p.setViewportSize({width:1280,height:800});await foto('17-compu');
console.log('ok',ok,'problemas',err);await b.close();process.exit(err.length?1:0)})();
