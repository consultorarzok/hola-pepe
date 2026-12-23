# Hola, Pepe

Práctica del habla para nenes y nenas a los que les cuesta hablar (pensada desde los 6 años). Pepe es un loro que está aprendiendo a hablar: el nene escribe su nombre, escucha, repite y se oye. Es gratis, sin cuenta y sin publicidad.

**Pepe acompaña, no diagnostica.** No reemplaza a una fonoaudióloga, un psicólogo ni al pediatra.

## Qué tiene

| Parte | Para qué sirve |
|---|---|
| Practicar hoy | 8 pasos cortos, de fácil a difícil. Vuelve primero lo que costó. |
| Mi nombre | Las letras del propio nombre, con la posición de la boca. |
| Letras | El abecedario ordenado por dificultad, con CH, LL y RR. |
| Juntar | Consonante + vocal, hasta las trabadas (pla, bra, tre). |
| Palabras y Difíciles | 94 palabras con dibujo, separadas en sílabas que suenan al tocarlas. |
| Frases | De «El pato toma sopa» a los tres tristes tigres. |
| Espejo y respirar | Copiar la boca con la cámara, y calmarse antes de empezar. |
| Para la familia | Cómo acompañar, cuándo consultar, y elegir el sonido a practicar. |
| ¿Te sirvió? | Buzón de opiniones. Se lee en `buzon.html`, con clave. |

## Decisiones

- **Fonoaudiología:** escuchar un modelo, probar, oírse y volver sobre lo difícil. La sílaba va antes que la palabra. No hay ejercicios de soplar o mover la lengua como tratamiento: su utilidad para corregir sonidos no está demostrada.
- **Psicología:** nunca aparece «mal». Se premia probar, no solo que salga. La práctica termina sola para no cansar.
- **Pedagogía:** imprenta mayúscula, palabras de uso en la Argentina, tipografía Andika (hecha para aprender a leer).
- **No hay puntaje automático de pronunciación:** los reconocedores de voz fallan mucho con chicos y un «mal» equivocado hace daño. Opinan el nene y su familia.

Fuentes: [ASHA](https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/), [práctica del habla en casa, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11606383/), [Vivar y León, 2009](https://talkbank.org/phon/access/0docs/vivar2009.pdf), [NIDCD](https://www.nidcd.nih.gov/health/speech-and-language). El contenido todavía no fue revisado por un profesional.

## Privacidad

El nombre, los avances, la voz y la cámara quedan en el aparato. A n8n solo llegan un número al azar, la edad elegida, la cantidad de prácticas y lo que un adulto escriba en el buzón.

## Cómo está hecho

HTML, CSS y JavaScript sin dependencias. Voces grabadas con ElevenLabs; los nombres poco comunes usan la voz del aparato. El registro y el buzón pasan por n8n (`pepe-registro`, `pepe-numeros`, `pepe-buzon`).

```bash
python3 herramientas/armar_contenido.py   # letras, sílabas, palabras y frases
python3 herramientas/grabar.py            # graba lo que falte y corta por sílabas
python3 herramientas/grabar_nombres.py    # nombres comunes
node herramientas/probar.js capturas      # prueba completa en un celular simulado
```

Dibujos: Fluent Emoji de Microsoft (MIT). Tipografías: Andika y Grandstander (SIL OFL).
