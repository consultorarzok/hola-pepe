# Graba con ElevenLabs lo que falte, corta por sílabas y escribe contenido.js. Uso: python3 herramientas/grabar.py [--borrar id ...]
import json,os,re,subprocess,sys,concurrent.futures as cf
sys.path.insert(0,os.path.dirname(__file__));from tts import tts
VOZ="AYsCmpDhPcHnzDaY1aUt" # Nahuel
C=json.load(open('contenido.base.json'));R='herramientas/crudo';os.makedirs(R,exist_ok=True)
for x in sys.argv[2:]:
    for f in (f'{R}/{x}.mp3',f'audio/{x}.mp3'):
        if os.path.exists(f): os.remove(f)
def fon(s): return s.replace('ll','y').replace('Ll','Y') # la voz a veces lee LL como L
T={} # id -> (texto, cantidad de cortes, velocidad)
def lista(ss): 
    ss=[fon(s) for s in ss]; return '... '.join([ss[0].capitalize()]+ss[1:])+'.'
for l in C['letras']: T['l-'+l['id']]=(fon(l['di']),0,.9)
for i in range(0,len(C['letras']),5):
    g=C['letras'][i:i+5]; T[f'n-{i//5}']=(' '.join(fon(x['nom']).capitalize()+'.' for x in g),len(g),.85)
for s in C['silabas']: T[s['id']]=(lista(s['s']),5,.85)
for w in C['palabras']:
    T['p-'+w['id']]=(fon(w['t']).capitalize()+'.',0,.85)
    if len(w['s'])>1: T['c-'+w['id']]=(lista(w['s']),len(w['s']),.85)
for f in C['frases']: T[f['id']]=(f['t'],0,.85)
for k,t in C['pepe'].items(): T['h-'+k]=(t,0,.95)
for k,t in C['son'].items(): T['a-'+k]=(fon(t),0,.9)
HECHAS=json.load(open('herramientas/cortes_silabas.json')) # las arma grabar_silabas.py
for k in HECHAS: T.pop(k,None)
def ff(*a): return subprocess.run(['ffmpeg','-hide_banner','-y',*a],capture_output=True,text=True).stderr
def tramos(f,db):
    s=ff('-i',f,'-af',f'silencedetect=noise={db}dB:d=0.11','-f','null','-')
    h,m,sg=re.search(r'Duration: (\d+):(\d+):([\d.]+)',s).groups();dur=int(m)*60+float(sg)
    ini=[float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',s)];fin=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',s)]
    pts,p=[],0.0
    for a,b in zip(ini,fin+[dur]*(len(ini)-len(fin))):
        if a-p>.06: pts.append([p,a])
        p=b
    if dur-p>.06: pts.append([p,dur])
    return pts,dur
def hacer(k):
    t,n,v=T[k];out=f'audio/{k}.mp3'
    for intento in range(6):
        crudo=f'{R}/{k}.mp3'
        if not os.path.exists(crudo):
            tx=t if intento<2 or n==0 else re.sub(r'\.\.\. |\. ',' ... — ',t)
            a,_=tts(tx,VOZ,stab=.5+.1*(intento%3),speed=v);open(crudo,'wb').write(a)
        mx=float(re.search(r'max_volume: (-?[\d.]+)',ff('-i',crudo,'-af','volumedetect','-f','null','-')).group(1))
        ff('-i',crudo,'-af',f'volume={-1.5-mx}dB','-ac','1','-ar','44100','-b:a','64k',out)
        if n==0:
            tr,d=tramos(out,-42);return k,[[max(0,round(tr[0][0]-.04,2)),round(min(d,tr[-1][1]+.1),2)]],intento
        for db in (-38,-34,-42,-30,-27,-24):
            tr,d=tramos(out,db)
            if len(tr)==n and all(.16<=b-a<=1.25 for a,b in tr): return k,[[max(0,round(a-.04,2)),round(min(d,b+.08),2)] for a,b in tr],intento
        os.remove(crudo)
    return k,None,9
cor={};mal=[]
with cf.ThreadPoolExecutor(2) as ex:
    for k,c,i in ex.map(hacer,T):
        if c is None: mal.append(k)
        cor[k]=c
cor.update(HECHAS);C['cortes']=cor;json.dump({k:v[0] for k,v in T.items()},open('herramientas/textos.json','w'),ensure_ascii=False,indent=0)
open('contenido.js','w').write('// Generado por herramientas/grabar.py. No editar a mano.\nwindow.CONTENIDO='+json.dumps(C,ensure_ascii=False,separators=(',',':'))+';\n')
print('caracteres del guion:',sum(len(v[0]) for v in T.values()),'archivos:',len(T),'sin cortar:',mal)
