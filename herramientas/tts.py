import json,urllib.request,urllib.error,base64,time,random
KEY=[l.split('=',1)[1].strip().strip('"\'') for l in open('/root/.env.local') if l.startswith('ELEVENLABS_API_KEY')][0]
def tts(texto,voz,stab=0.5,speed=0.9,style=0.3,prev=None):
    b={"text":texto,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":stab,"similarity_boost":0.8,"style":style,"use_speaker_boost":True,"speed":speed}}
    if prev: b["previous_text"]=prev
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_128",data=json.dumps(b).encode(),headers={"xi-api-key":KEY,"Content-Type":"application/json"})
    for i in range(8):
        try: d=json.load(urllib.request.urlopen(r,timeout=60));break
        except urllib.error.HTTPError as e:
            if e.code!=429 or i==7: raise
            time.sleep(min(20,2**i)+random.random())
    return base64.b64decode(d['audio_base64']),d['alignment']
