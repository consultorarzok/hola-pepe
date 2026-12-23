# Banco de sílabas: graba cada una dentro de una frase en castellano, controla con el oído de Pepe que diga lo que debe y se queda con la mejor.
# Uso: grabar_silabas.py grabar ronda | puntuar modelo | (después) armar
import json,os,re,sys,subprocess,concurrent.futures as cf,numpy as np
sys.path.insert(0,os.path.dirname(__file__));B='herramientas/crudo/banco';os.makedirs(B,exist_ok=True)
C=json.load(open('contenido.base.json'));VOZ="AYsCmpDhPcHnzDaY1aUt"
S=sorted({s for f in C['silabas'] for s in f['s']}|{s for w in C['palabras'] if len(w['s'])>1 for s in w['s']})
TIL=dict(zip('aeiou','áéíóú'))
def tilde(s):
    if re.search('[áéíóú]',s): return s
    i=max(s.rfind(v) for v in 'aeo') if re.search('[aeo]',s) else max(s.rfind(v) for v in 'iu');return s[:i]+TIL[s[i]]+s[i+1:]
def voz(s): return {'xi':'csi'}.get(s,s.replace('ll','y'))
FR=['Se dice así: ... {}.','Escuchá: ... {}.','Ahora se dice... {}.','Decí conmigo: ... {}.']
def texto(s,r): t=voz(s);return FR[r%4].format(tilde(t) if r%2 else t)
nom=lambda s,r:f"{B}/{s.replace('ñ','nh')}-{r}"
def leer(f,sr=16000): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def corte(x,sr): # último tramo hablado
    n=sr//100;F=np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1)+1e-12);v=np.where(F>F.max()*.03)[0];T=np.split(v,np.where(np.diff(v)>16)[0]+1);T=[t for t in T if len(t)>7]
    if len(T)<2: return None
    a,b=max(0,T[-1][0]-4),T[-1][-1]+8;return (a*n,b*n) if .15<(b-a)/100<1.1 else None
if __name__=='__main__':
    q=sys.argv[1]
    if q=='grabar':
        from tts import tts
        r=int(sys.argv[2]);P=json.load(open(B+'/puntos.json')) if os.path.exists(B+'/puntos.json') else {}
        H=[s for s in S if not os.path.exists(nom(s,r)+'.mp3') and P.get(s,[-99])[0]<1]
        def g(s): a,_=tts(texto(s,r),VOZ,stab=.4+.08*r,speed=.85);open(nom(s,r)+'.mp3','wb').write(a)
        with cf.ThreadPoolExecutor(2) as ex: list(ex.map(g,H))
        print('ronda',r,'grabadas',len(H))
    if q=='puntuar':
        os.chdir('/root/hola-pepe-oido');sys.path.insert(0,'.');from oido import *
        m=sys.argv[2];o=Oido(m);os.chdir('/root/hola-pepe');f=f'{B}/p-{m}.json';R=json.load(open(f)) if os.path.exists(f) else {};V='aeiou';ERR=dict(SU);ERR.update({k:''.join(x for x in V if x!=k) for k in V})
        def alt(w):
            E=set()
            for i,c in enumerate(w):
                for z in ERR.get(c,''): E.add(w[:i]+z+w[i+1:])
                if len(w)>1: E.add(w[:i]+w[i+1:])
            E.discard(w);return E
        for s in S:
            for r in range(8):
                n=nom(s,r)+'.mp3';k=f'{s}|{r}'
                if k in R or not os.path.exists(n): continue
                x=leer(n);t=corte(x,16000)
                if t is None: R[k]=[-99,-9,'','sin corte'];continue
                y=np.r_[np.zeros(3200),x[t[0]:t[1]],np.zeros(3200)];y=y+np.random.default_rng(0).normal(0,.0005,len(y));P,l=o.oir(y);w=fon(s);b=o.pt(P,w);e=max(alt(w),key=lambda z:o.pt(P,z));R[k]=[float(b-o.pt(P,e)),float(b/len(P)),e,l]
        json.dump(R,open(f,'w'),ensure_ascii=False)
    if q=='elegir':
        A,D=[json.load(open(f'{B}/p-{m}.json')) for m in('lv60','xlsr')];P={}
        for s in S:
            L=[((A[k][0]+D[k][0])/2+min(A[k][0],D[k][0])/2+4*(A[k][1]+D[k][1]),r,A[k],D[k]) for r in range(8) if (k:=f'{s}|{r}') in A]
            if L: m=max(L,key=lambda z:z[0]);P[s]=[round((m[2][0]+m[3][0])/2,1) if min(m[2][0],m[3][0])>-1 else round(min(m[2][0],m[3][0]),1),m[1],m[2][3],m[3][3],m[2][2],m[3][2]]
        json.dump(P,open(B+'/puntos.json','w'),ensure_ascii=False);mal={s:p for s,p in P.items() if p[0]<1}
        print(len(P),'sílabas; flojas',len(mal))
        for s,p in mal.items(): print(s,p)
    if q=='armar': # une las elegidas en un archivo por grupo o palabra, con pausas, y guarda los cortes exactos
        P=json.load(open(B+'/puntos.json'));SR=44100;Z={}
        for s in S:
            x=leer(nom(s,P[s][1])+'.mp3',SR);a,b=corte(x,SR);y=x[a:b].copy();n=SR//100;y[:n]*=np.linspace(0,1,n);y[-3*n:]*=np.linspace(1,0,3*n)
            Z[s]=y*min(.8/np.abs(y).max(),.13/np.sqrt((y**2).mean()))
        cor={}
        for k,ss in [(f['id'],f['s']) for f in C['silabas']]+[('c-'+w['id'],w['s']) for w in C['palabras'] if len(w['s'])>1]:
            t=[np.zeros(int(.12*SR),np.float32)];pos=.12;cor[k]=[]
            for s in ss: d=len(Z[s])/SR;cor[k].append([round(pos-.02,3),round(pos+d+.06,3)]);t+=[Z[s],np.zeros(int(.35*SR),np.float32)];pos+=len(Z[s])/SR+int(.35*SR)/SR
            subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','64k',f'audio/{k}.mp3'],input=np.concatenate(t).astype(np.float32).tobytes(),check=True)
        json.dump(cor,open('herramientas/cortes_silabas.json','w'),separators=(',',':'));print('armados',len(cor))
