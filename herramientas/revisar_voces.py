# Transcribe palabras y frases con Whisper local y avisa las que no coinciden. Uso: python revisar_voces.py parte total
import json,sys,re,unicodedata,subprocess,numpy as np
from faster_whisper import WhisperModel
T=json.load(open('herramientas/textos.json'));i,n=int(sys.argv[1]),int(sys.argv[2])
norm=lambda s:re.sub(r'[^a-z0-9ñ]','',unicodedata.normalize('NFD',s.lower().replace('ll','y').replace('ñ','~')).encode('ascii','ignore').decode().replace('~','ñ'))
def son(f): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
m=WhisperModel('small',compute_type='int8',cpu_threads=2)
K=[k for k in T if k[:2] in('p-','f-','h-','l-')][i::n]
for k in K:
    s,_=m.transcribe(son(f'audio/{k}.mp3'),language='es',beam_size=1,temperature=0);r=' '.join(x.text for x in s).strip()
    if norm(r)!=norm(T[k]): print(k,'|',T[k],'|',r,flush=True)
print('ok',len(K))
