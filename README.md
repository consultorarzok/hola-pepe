# Hola, Pepe

Práctica del habla para nenes y nenas a los que les cuesta hablar (desde los 6 años, con un modo sin lectura de 3 a 5). Pepe es un loro que está aprendiendo a hablar: el nene escribe su nombre, escucha, repite y se oye. Es gratis, sin cuenta y sin publicidad.

**Pepe acompaña, no diagnostica.** No reemplaza a una fonoaudióloga, un psicólogo ni al pediatra.

## Qué tiene

| Parte | Para qué sirve |
|---|---|
| Practicar hoy | 5 pasos con un solo sonido por día: sonido, ¿Cuál dije?, armar, decir y frase. De 3 a 5 años son 3 pasos. |
| Mi nombre | Pepe dice cada letra del nombre y cómo suena ahí (la H de Thiago está calladita), con la posición de la boca. |
| ¿Cuál dije? | Escuchar una palabra y tocar el dibujo: entrena el oído. |
| Mi nido | Las palabras que ya practicó. |
| Letras | El abecedario ordenado por dificultad, con CH, LL y RR. |
| Juntar | Consonante + vocal, hasta las trabadas (pla, bra, tre). |
| Palabras y Difíciles | 92 palabras con dibujo, separadas en sílabas que suenan al tocarlas. |
| Frases | De «El pato toma sopa» a los tres tristes tigres. |
| Espejo y respirar | Copiar la boca con la cámara, y calmarse antes de empezar. |
| Para la familia | Cómo acompañar, cuándo consultar, y elegir el sonido a practicar. |
| ¿Te sirvió? | Buzón de opiniones. Se lee en `buzon.html`, con clave. |

## Decisiones

- **Fonoaudiología:** escuchar un modelo, probar, oírse y volver sobre lo difícil. La sílaba va antes que la palabra. No hay ejercicios de soplar o mover la lengua como tratamiento: su utilidad para corregir sonidos no está demostrada.
- **Psicología:** nunca aparece «mal». Se premia probar, no solo que salga. La práctica termina sola para no cansar.
- **Pedagogía:** imprenta mayúscula, palabras de uso en la Argentina, tipografía Andika (hecha para aprender a leer).
- **Sin leer:** toda consigna se escucha, se repite con la oreja o tocando a Pepe, y se responde tocando dibujos.
- **Pepe responde solo:** con permiso de un adulto, compara los sonidos de la palabra con los esperados y con los errores típicos, por código y sin IA generativa. Nunca dice «mal»: «No te entendí bien» o «Yo escuché otra cosa. Escuchá: pa-to. ¿Probamos?», dos intentos como máximo. Ante la duda, la culpa es de Pepe. Con la erre y las trabadas, y de 3 a 5 años, no corrige: muestra cómo se dice. Se midió solo con voces artificiales; falta calibrarlo con chicos reales.

Fuentes: [ASHA](https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/), [práctica del habla en casa, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11606383/), [Vivar y León, 2009](https://talkbank.org/phon/access/0docs/vivar2009.pdf), [NIDCD](https://www.nidcd.nih.gov/health/speech-and-language). El diseño se discutió con agentes de IA en roles de fonoaudiología, pedagogía, psicología, neurología y audiología. **Todavía no lo revisó un profesional real.**

## Privacidad

El nombre, los avances y la cámara quedan en el aparato. La voz también, salvo que un adulto permita que Pepe responda: en ese caso la grabación de la palabra viaja a nuestro servidor sin el nombre, se analiza y se descarta. No se guarda ni pasa por otras empresas. A n8n solo llegan un número al azar, la edad elegida, la cantidad de prácticas y lo que un adulto escriba en el buzón.

## Cómo está hecho

HTML, CSS y JavaScript sin dependencias. Voces grabadas con ElevenLabs; los nombres poco comunes usan la voz del aparato. El registro y el buzón pasan por n8n (`pepe-registro`, `pepe-numeros`, `pepe-buzon`, `pepe-oido`).

```bash
python3 herramientas/armar_contenido.py   # letras, sílabas, palabras y frases
python3 herramientas/grabar_silabas.py      # sílabas: graba, controla el sonido y arma (ver el archivo)
python3 herramientas/grabar.py            # graba lo que falte y corta por sílabas
python3 herramientas/grabar_nombres.py    # nombres comunes
node herramientas/probar.js capturas grande  # también: chico, menus; prueba completa en un celular simulado
```

Dibujos: Fluent Emoji de Microsoft (MIT). Tipografías: Andika y Grandstander (SIL OFL).
