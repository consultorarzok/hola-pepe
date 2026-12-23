# Regraba palabras dudosas: hasta 4 tomas con contexto y se queda con la que Whisper entiende bien. Uso: mejorar.py parte total id...
import sys,os,json,subprocess,shutil
sys.argv,ids,pi,pn=[sys.argv[0],'0','1000000'],sys.argv[3:],int(sys.argv[1]),int(sys.argv[2])
sys.path.insert(0,'herramientas');src=open('herramientas/revisar_voces.py').read().split('K=[')[0];exec(src)
from tts import tts
for k in ids[pi::pn]:
    ok=None
    for t in range(4):
        a,_=tts(T[k],"1109HrZokF5kFYLOwVM4",stab=.5+.1*t,speed=.88,prev=["Mirá, esto se llama: ","¿Qué es esto? Es un ","La palabra es: ",None][t]);f=f'herramientas/crudo/{k}.t{t}.mp3';open(f,'wb').write(a)
        s,_=m.transcribe(son(f),language='es',beam_size=5,temperature=0);r=' '.join(x.text for x in s).strip()
        if norm(r)==norm(T[k]): ok=t;break
    if ok is not None: shutil.copy(f,f'herramientas/crudo/{k}.mp3')
    print(k,'OK toma' if ok is not None else 'SIN COINCIDENCIA',ok,r,flush=True)
