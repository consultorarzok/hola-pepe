# Arma contenido.js: letras, sílabas, palabras, frases y lo que dice Pepe. Los cortes de audio los agrega grabar.py
import json,re,unicodedata,os
def slug(s): return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s.lower().replace('ñ','nh')).encode('ascii','ignore').decode()).strip('-')
P=lambda n,t:[dict(id=slug(x.split(':')[0].replace('/','')),t=x.split(':')[0].replace('/',''),s=x.split(':')[0].split('/'),i=x.split(':')[1],n=n) for x in t.split()]
palabras=P(1,"""pa/to:duck ma/no:raised-hand ga/to:cat lu/na:crescent-moon de/do:backhand-index-pointing-up bo/ca:mouth va/ca:cow o/so:bear
nu/be:cloud mo/no:monkey ca/ma:bed ca/sa:house fo/ca:seal so/pa:pot-of-food u/va:grapes sol:sun pan:bread fo/co:light-bulb hue/vo:egg co/co:coconut
ta/za:hot-beverage mo/ño:ribbon au/to:automobile po/llo:baby-chick lla/ve:key que/so:cheese-wedge yo/yó:yo-yo hie/lo:ice sa/po:frog""")
palabras+=P(2,"""pe/lo/ta:soccer-ball to/ma/te:tomato ba/na/na:banana pa/lo/ma:dove ca/mi/sa:t-shirt ga/lle/ta:cookie co/ne/jo:rabbit ca/ba/llo:horse
za/pa/to:mans-shoe he/la/do:soft-ice-cream a/na/ná:pineapple cu/cha/ra:spoon ba/lle/na:spouting-whale co/he/te:rocket a/vión:airplane ca/mión:delivery-truck li/món:lemon
ji/ra/fa:giraffe pe/ra:pear pe/rro:dog ra/tón:mouse chan/cho:pig ro/bot:robot i/gua/na:lizard le/ón:lion pal/ta:avocado re/ga/lo:wrapped-gift""")
palabras+=P(3,"""e/le/fan/te:elephant ma/ri/po/sa:butterfly tor/tu/ga:turtle ti/bu/rón:shark a/ra/ña:spider gui/ta/rra:guitar za/na/ho/ria:carrot cho/co/la/te:chocolate-bar
te/lé/fo/no:telephone te/le/vi/sor:television tam/bor:drum pa/ra/guas:umbrella tren:locomotive flor:blossom pla/to:fork-and-knife-with-plate li/bro:open-book glo/bo:balloon
ti/gre:tiger cho/clo:ear-of-corn fru/ti/lla:strawberry""")
palabras+=P(4,"""bi/ci/cle/ta:bicycle di/no/sau/rio:t-rex co/co/dri/lo:crocodile he/li/cóp/te/ro:helicopter mur/cié/la/go:bat se/má/fo/ro:vertical-traffic-light ri/no/ce/ron/te:rhinoceros
hi/po/pó/ta/mo:hippopotamus com/pu/ta/do/ra:laptop es/tre/lla:star dra/gón:dragon-face prin/ce/sa:princess som/bre/ro:top-hat tra/ctor:tractor can/gre/jo:crab bra/zo:flexed-biceps""".replace('tra/ctor','trac/tor'))
# letra, nombre, sílaba o palabra ejemplo, etapa, boca, pista
B='labios'
L=[("A","a","avion",1,"a","Abrí bien grande la boca, como en el médico."),("E","e","elefante",1,"e","Boca un poquito abierta, como sonriendo."),("I","i","iguana",1,"i","Sonrisa bien larga, dientes casi juntos."),("O","o","oso",1,"o","Labios redonditos, como una rosquita."),("U","u","uva",1,"u","Labios para adelante, como un besito."),
("M","eme","mano",2,B,"Labios juntos y que haga cosquillas en la nariz: mmm."),("P","pe","pato",2,B,"Labios juntos y que explote el aire: ¡pa!"),("T","te","tomate",2,"dientes","La lengua toca atrás de los dientes de arriba y sale rápido."),("N","ene","nube",2,"dientes","La lengua arriba, atrás de los dientes, y el aire sale por la nariz."),("B","be larga","banana",2,B,"Labios juntos y suavecito, con voz."),
("L","ele","luna",3,"dientes","La punta de la lengua arriba y quietita: lll."),("S","ese","sol",3,"s","Dientes juntos y dejá salir el aire, como una víbora: sss."),("C","ce","casa",3,"atras","La lengua empuja desde el fondo, con la boca abierta."),("D","de","dedo",3,"dientes","La punta de la lengua toca apenitas los dientes."),("F","efe","foca",3,"f","Los dientes de arriba tocan el labio de abajo y soplás: fff."),("G","ge","gato",3,"atras","Desde el fondo de la boca, suavecito y con voz."),("J","jota","jirafa",3,"atras","Aire desde la garganta, como empañando un vidrio."),("CH","che","chancho",3,"u","Labios para adelante, como un tren: ch, ch, ch."),("Ñ","eñe","mono-",3,"dientes","La panza de la lengua toca el techo de la boca."),("LL","elle","llave",3,"u","Labios un poquito para adelante, con voz."),("Y","ye","yoyo",3,"u","Suena igual que la elle: yo-yó."),("V","ve corta","vaca",3,B,"En la Argentina suena igual que la be larga."),("Z","zeta","zapato",3,"s","En la Argentina suena igual que la ese."),("Q","cu","queso",3,"atras","Siempre va con su amiga la u: que, qui."),("H","hache","helado",3,"a","¡La hache es muda! Decí la vocal que sigue."),("K","ka","kiwi",3,"atras","Suena fuerte, desde el fondo de la boca."),("X","equis","taxi",3,"s","Son dos sonidos juntos: c y s."),("W","doble ve","waffle",3,"u","Labios redonditos, como un besito."),
("R","erre","raton",4,"r","La lengua vibra arriba, como un motor. Es de las que más tarda en salir: tranquilo."),("RR","doble erre","perro",4,"r","Como el motor de una moto, con mucho aire.")]
letras=[]
W={p['id']:p for p in palabras}
extra={"taxi":("taxi","taxi"),"kiwi":("kiwi","kiwi-fruit"),"waffle":("wafle","waffle"),"mono-":("moño","ribbon")}
for l,nom,w,e,b,pista in L:
    t,i=extra[w] if w in extra else (W[w]['t'],W[w]['i'])
    letras.append(dict(id=slug(l),l=l,nom=nom,p=t,i=i,e=e,b=b,pista=pista,di=f"La letra {nom}, como en {t}."))
V='a e i o u'.split()
fila=lambda k,l,g,ss=None:dict(id='s-'+k,l=l,g=g,s=ss or [k+v for v in V])
silabas=[fila('vocales','Vocales',1,V)]+[fila(k,k.upper(),1) for k in 'm p t n b'.split()]+[fila('l','L',2),fila('s','S',2),fila('d','D',2),fila('f','F',2),fila('c','C / Q',2,['ca','que','qui','co','cu']),fila('g','G',2,['ga','gue','gui','go','gu']),fila('j','J',2),fila('ch','CH',2),fila('ll','LL',2),fila('nh','Ñ',2,['ña','ñe','ñi','ño','ñu']),fila('r-suave','R suave',3,['ara','ere','iri','oro','uru']),fila('r','R fuerte',3)]+[fila(k,k.upper(),4) for k in 'pl bl cl fl gl pr br tr dr cr fr gr'.split()]
F=[(1,"El pato toma sopa.","duck"),(1,"La luna y el oso.","bear"),(1,"Mamá me da pan.","bread"),(1,"El mono come una banana.","monkey"),
(2,"El conejo come zanahoria.","rabbit"),(2,"La paloma toma helado.","dove"),(2,"Mi perro corre rápido.","dog"),(2,"El ratón come queso.","cheese-wedge"),
(3,"El elefante toca la guitarra.","elephant"),(3,"La tortuga vuela en globo.","balloon"),(3,"El tigre lee un libro.","tiger"),
(4,"El dinosaurio anda en bicicleta.","t-rex"),(4,"El cocodrilo lleva un sombrero.","crocodile"),(4,"Tres tristes tigres comen trigo.","tiger")]
frases=[dict(id='f-'+str(i+1),t=t,n=n,i=ic) for i,(n,t,ic) in enumerate(F)]
pepe=dict(hola="¡Hola! Soy Pepe, el loro. ¿Me enseñás a hablar?",nombre="¿Cómo te llamás?",escucha="Escuchá.",vos="Ahora vos.",repito="¡Ahora repito yo!",
bien1="¡Qué bien que probaste!",bien2="¡Me encanta escucharte!",bien3="¡Esa te salió!",bien4="¡Ganaste una pluma!",bien5="¡Así se practica!",
casi1="¡Estuviste cerquita! Probamos de nuevo otro día.",casi2="¡Buen intento! A mí también me cuesta.",luego="No pasa nada. La dejamos para después.",
toca="Tocá las sílabas en orden.",otra="Mmm, esa no va todavía. Probá con otra.",armaste="¡Armaste la palabra!",junta="Tocá una letra y después una vocal. ¡Vamos a juntarlas!",
tunombre="¡Estas son las letras de tu nombre!",dificil="Esta es larga. Vamos despacito, de a un pedacito.",aire="Tomamos aire despacito... y lo soltamos.",
fin="¡Listo por hoy! Practicaste un montón. Mañana seguimos.",espejo="Mirate en el espejo y mirá cómo se mueve tu boca.",loro="¡Prrr! ¡Pepe quiere papa!")

son=dict(a="Esta es la a. Boca bien grande:",e="Esta es la e. Boca un poquito abierta:",i="Esta es la i. Sonrisa larga:",o="Esta es la o. Labios redonditos:",u="Esta es la u. Labios de besito:",
umuda="Esta es la u. Acá está calladita: no suena.",h="Esta es la hache. Acá está calladita: no suena.",emuda="Esta es la e. Acá está calladita: no suena.",
b="Esta es la be larga. Acá suena:",v="Esta es la ve corta. Acá suena:",c="Esta es la ce. Acá suena:",d="Esta es la de. Acá suena:",f="Esta es la efe. Acá suena:",g="Esta es la ge. Acá suena:",j="Esta es la jota. Acá suena:",k="Esta es la ka. Acá suena:",l="Esta es la ele. Acá suena:",m="Esta es la eme. Acá suena:",n="Esta es la ene. Acá suena:",nh="Esta es la eñe. Acá suena:",p="Esta es la pe. Acá suena:",q="Esta es la cu. Acá suena:",r="Esta es la erre. Acá suena:",s="Esta es la ese. Acá suena:",t="Esta es la te. Acá suena:",w="Esta es la doble ve. Acá suena parecido a la u.",x="Esta es la equis. Son dos sonidos juntitos, como en taxi.",y="Esta es la ye. Acá suena:",yvocal="Esta es la ye. Acá suena como la i.",z="Esta es la zeta. Acá suena como la ese:",
ch="Estas dos van juntas: la che. Acá suena:",ll="Estas dos van juntas: la elle. Acá suena:",rr="Estas dos van juntas. Suenan fuerte, como un motor:",sh="Estas dos van juntas. Suenan como cuando pedimos silencio.",ph="Estas dos van juntas. Suenan como la efe.",
corta="Acá suena cortita.",doble="Hay dos iguales. Suenan una sola vez.",especial="Esta letra es especial en tu nombre. Escuchá:")
pepe.update(nom0="¡Tu nombre! Vamos letra por letra.",nom1="Ahora, todo junto.",nom2="¿Me lo decís vos?",
mision="¡Hola! ¿Me ayudás a llenar mi nido de palabras?",cual="¿Cuál dije? Tocá el dibujo.",cualsi="¡Sí! ¡Qué buen oído!",cualno="Escuchá otra vez.",elegi="¿Qué palabra llevamos al nido? Elegí una.",
decila="Ahora decila vos. Tocá el botón rojo y hablá.",teescucho="Te escucho.",si1="¡Te entendí! ¡Muy bien dicha!",si2="¡Sí! ¡Te salió!",si3="¡Clarito, clarito!",
no1="Yo escuché otra cosa. Escuchá:",no2="Esta es difícil. La decimos juntos:",probamos="¿Probamos?",modelo="¡Bien! Escuchá cómo la digo yo:",duda1="Quizás no te escuché bien. ¿Me la repetís?",noentendi="No te entendí bien. Escuchá cómo la digo yo:",duda2="¡Gracias por probar! Yo la digo así:",silencio="No te escuché. Acercate un poquito y probá otra vez.",
nido="¡Al nido!",frase="Ahora, una frase. Escuchá y decila conmigo.",proba="Ahora vos.",descanso="Descansamos un ratito. Cuando quieras, seguimos.",
mjugar="Jugar.",mnombre="Mi nombre.",mnido="Mi nido.",mmas="Más juegos.",palmas="Lo decimos con palmas.",
falta="Le faltó un pedacito. Escuchá los pedacitos:",pk="La puntita de la lengua queda abajo, dormida.",ps="Dientes juntos, y soplamos como una viborita.",pf="Los dientes tocan el labio, y soplamos.",pl="La lengua va arriba, y se queda quietita.",pt="La lengua toca atrás de los dientes, y sale rápido.",pp="Los labios se juntan, y se abren.",pch="Labios para adelante, como un tren.",pj="El aire sale de la garganta, como empañando un vidrio.")
import random
PAR=[('boca','foca'),('pato','gato'),('coco','foco'),('casa','cama'),('mono','monho'),('pato','plato'),('casa','taza'),('pera','perro'),('mono','mano'),('foca','vaca'),('oso','sol'),('luna','uva'),('sapo','zapato'),('conejo','cangrejo')]
for a,b in PAR: assert a in W and b in W,(a,b)
json.dump(dict(son=son,pares=PAR,letras=letras,silabas=silabas,palabras=palabras,frases=frases,pepe=pepe),open('contenido.base.json','w'),ensure_ascii=False,indent=1)
print(len(letras),len(silabas),len(palabras),len(frases),len(pepe))
