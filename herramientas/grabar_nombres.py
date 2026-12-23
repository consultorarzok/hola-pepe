# Graba "¡Hola, X!" y "¡Muy bien, X!" para los nombres más comunes. Los demás se graban a pedido con n8n.
import sys,os,json,re,subprocess,unicodedata,concurrent.futures as cf
sys.path.insert(0,os.path.dirname(__file__));from tts import tts
N="""Tiago Thiago Mateo Benjamín Bautista Felipe Joaquín Santino Valentín Lautaro Juan Pedro Lucas Tomás Nicolás Agustín Santiago Matías Facundo Francisco Ignacio Martín Diego Daniel David Samuel Gabriel Emanuel Ezequiel Gael Dylan Ian Liam Noah León Simón Bruno Dante Ciro Lorenzo Vicente Manuel Máximo Jeremías Elías Isaac Uriel Alejandro Sebastián Emiliano Luciano Leandro Franco Ramiro Gonzalo Julián Pablo Luis Carlos Jorge José Miguel Ángel Axel Kevin Brian Alan Joel Milo Jano Salvador
Emma Olivia Martina Sofía Isabella Catalina Emilia Valentina Mía Delfina Francesca Juana Alma Lola Julieta Victoria Camila Lucía Malena Guadalupe Milagros Morena Renata Pilar Abril Ámbar Zoe Luna Jazmín Antonella Paula Ana María Clara Elena Carmen Rocío Candela Agustina Florencia Daniela Gabriela Carolina Ariana Bianca Uma Umma Maite Alma Sol Celeste Brisa Priscila Nahiara Aitana Ainhoa""".split()
N=list(dict.fromkeys(N));V="AYsCmpDhPcHnzDaY1aUt";os.makedirs('audio/nombres',exist_ok=True)
sl=lambda s:unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()
def h(x):
    n,k,t=x;f=f'audio/nombres/{sl(n)}-{k}.mp3'
    if not os.path.exists(f):
        a,_=tts(t,V);open(f+'.tmp','wb').write(a)
        s=subprocess.run(['ffmpeg','-i',f+'.tmp','-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
        mx=float(re.search(r'max_volume: (-?[\d.]+)',s).group(1))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f+'.tmp','-af',f'volume={-1.5-mx}dB','-ac','1','-b:a','48k',f]);os.remove(f+'.tmp')
D={'Thiago':'Tiago'} # cómo se pronuncia
P=[(n,k,t) for n in N for k,t in(('hola',f'¡Hola, {D.get(n,n)}!'),('bravo',f'¡Muy bien, {D.get(n,n)}!'))]
print(len(N),'nombres',sum(len(p[2]) for p in P),'caracteres')
with cf.ThreadPoolExecutor(2) as e: list(e.map(h,P))
open('nombres.js','w').write('// Nombres ya grabados (sin tildes, en minúscula)\nwindow.NOMBRES='+json.dumps(sorted({sl(n) for n in N}))+';\n')
