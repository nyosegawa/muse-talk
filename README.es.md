<p align="center"><img src="docs/images/banner.en.webp" alt="muse-talk" width="768"></p>

<p align="center">Pídeselo a Muse y tendrás un espacio para hablar con tu propio personaje. (No oficial)</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.ko.md">한국어</a> ·
  Español
</p>

<p align="center">Creado por <a href="https://x.com/gyakuse">@gyakuse</a></p>

muse-talk es una plantilla para un espacio de Muse, junto con las instrucciones que sigue el agente de Muse para crearlo. Dices algo y el personaje responde, cambiando de expresión en cada frase.

<p align="center"><img src="docs/images/languages.webp" alt="El espacio en inglés, japonés, chino simplificado, coreano y español" width="768"></p>

- **Las respuestas las escribe Muse.** Recibe la personalidad, la forma de hablar y los recuerdos del personaje. Cada frase lleva una emoción y la cara cambia con ella.
- **Muse dibuja las caras.** Con su generación de imágenes crea diez expresiones a partir de una imagen base (alegría, risa, timidez, sorpresa, tristeza y otras), las mira y las recorta.
- **El personaje habla español, inglés, chino simplificado, coreano o japonés.** La página y las respuestas están en ese idioma.
- **Oyes al personaje y puedes hablarle por voz.** La voz se crea a partir de tu propia grabación o de una descripción, con [irodori-cpu](https://github.com/nyosegawa/irodori-cpu) para el japonés y [koneko-cpu](https://github.com/nyosegawa/koneko-cpu) para los demás idiomas. En las apps de Android y iPhone también puedes hablarle. En un PC, Muse no deja que un espacio use el micrófono, así que escribes y escuchas la respuesta.
- **Pídele a Muse que cambie el aspecto.** El predeterminado es una habitación junto a una ventana que pasa del día a la tarde y a la noche según la hora.

<p align="center"><img src="docs/images/wide.es.webp" alt="El espacio en un PC" width="768"></p>

## Cómo usarlo

Pídeselo a Muse así. Primero clona o actualiza el repositorio porque Muse puede leer páginas de GitHub de una caché antigua.

```text
Clona https://github.com/nyosegawa/muse-talk (haz pull si ya está), sigue skills/muse-talk/SKILL.md y créame un espacio para hablar con un personaje.
Se llama Hal. Su aspecto es el de la imagen adjunta. Es alegre y un poco torpe. Habla español.
```

Si adjuntas una imagen de tu personaje, las caras se crean a partir de ella. Para probar el personaje de ejemplo, di «usa el personaje de ejemplo, Sakasegawa».

Muse crea las caras, te las enseña, te deja elegir la voz y construye el espacio. También instala lo que habla: irodori-cpu para un personaje japonés (unos 1,7 GB con su modelo) y koneko-cpu para los demás (unos 1,3 GB).

Después puedes pedir cosas como estas:

- «Cambia el fondo por una playa».
- «Rehaz la cara de timidez».
- «Que Hal recuerde que mi cumpleaños es el 3 de mayo».

No se puede imitar la voz de otra persona sin su consentimiento (licencias de los modelos de voz).

## Cómo funciona

1. La página pasa lo que dices al agente de Muse con `spawnTask`.
2. El agente escribe la respuesta como el personaje y envía las frases y sus emociones con `saveReply`.
3. Después crea la voz de cada frase con `speak-reply.py`: irodori-cpu para el japonés y koneko-cpu para los demás idiomas.
4. La página cambia la cara y dice cada frase. Si la voz se retrasa, en japonés la lee una voz de reserva (chibi-tts) y en los demás idiomas aparece primero el texto.

Lo que dices se convierte en texto dentro del navegador, con chibi-asr para el japonés y [Moonshine](https://github.com/moonshine-ai/moonshine) para los demás idiomas. La primera vez se descargan entre 18 y 76 MB.

## Archivos

| Ruta | Contenido |
|---|---|
| `skills/muse-talk/` | Las instrucciones que lee el agente de Muse. En `references/` están las caras, la voz, el espacio y el aspecto |
| `template/` | La plantilla del espacio. `client/src/core/` es la conversación, la voz, el micrófono y los textos de la página; `client/src/skin/` es el aspecto |
| `scripts/speak-reply.py` | Crea la voz de una respuesta |
| `scripts/fetch-chibi.py` | Pone los modelos de la voz de reserva en la carpeta del espacio |
| `scripts/fetch-koneko.py` | Instala koneko-cpu y su modelo |
| `scripts/faces.py` | Recorta las caras: dibuja una cuadrícula para leer posiciones y recorta donde se le indica |
| `examples/sakasegawa/` | El personaje de ejemplo, Sakasegawa: sus caras, su voz y cómo se hicieron (en japonés) |

## Licencia

Este es un proyecto no oficial. No está afiliado a Meta ni cuenta con su respaldo o soporte. Muse es un producto de Meta.

El código está bajo la Apache License 2.0 ([LICENSE](LICENSE)). Los modelos se descargan aparte y tienen sus propias licencias: los de irodori-cpu (Irodori-TTS), koneko-cpu (Kitten-TTS 2), chibi-tts, chibi-asr y Moonshine. [Kitten-TTS 2](https://huggingface.co/KittenML/kitten-tts-2/blob/main/LICENSE.md) y el modelo coreano de Moonshine ([Moonshine Community License](https://github.com/moonshine-ai/moonshine/blob/main/LICENSE)) ponen condiciones al uso comercial.
