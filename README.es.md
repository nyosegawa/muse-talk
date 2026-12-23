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
- **Por ahora, la voz solo funciona en japonés.** Un personaje japonés responde en voz alta con [irodori-cpu](https://github.com/nyosegawa/irodori-cpu), con una voz creada a partir de tu propia grabación o de una descripción, y en la app de Android puedes hablarle por voz. En los demás idiomas escribes y la respuesta llega como texto.
- **Pídele a Muse que cambie el aspecto.** El predeterminado es una habitación junto a una ventana que pasa del día a la tarde y a la noche según la hora.

<p align="center"><img src="docs/images/wide.es.webp" alt="El espacio en un PC" width="768"></p>

## Cómo usarlo

Pídeselo a Muse así. Primero clona o actualiza el repositorio porque Muse puede leer páginas de GitHub de una caché antigua.

```text
Clona https://github.com/nyosegawa/muse-talk (haz pull si ya está), sigue skills/muse-talk/SKILL.md y créame un espacio para hablar con un personaje.
Se llama Hal. Su aspecto es el de la imagen adjunta. Es alegre y un poco torpe. Habla español.
```

Si adjuntas una imagen de tu personaje, las caras se crean a partir de ella. Para probar el personaje de ejemplo, di «usa el personaje de ejemplo, Sakasegawa».

Muse crea las caras, te las enseña y construye el espacio. Si el personaje es japonés, también instala irodori-cpu y su modelo (unos 1,7 GB) y te deja elegir la voz.

Después puedes pedir cosas como estas:

- «Cambia el fondo por una playa».
- «Rehaz la cara de timidez».
- «Que Hal recuerde que mi cumpleaños es el 3 de mayo».

No se puede imitar la voz de otra persona sin su consentimiento (licencia de Irodori-TTS).

## Cómo funciona

1. La página pasa lo que dices al agente de Muse con `spawnTask`.
2. El agente escribe la respuesta como el personaje y envía las frases y sus emociones con `saveReply`.
3. Si el personaje es japonés, crea la voz de cada frase con `speak-reply.py` e irodori-cpu.
4. La página cambia la cara y muestra cada frase, con su voz si la tiene.

## Archivos

| Ruta | Contenido |
|---|---|
| `skills/muse-talk/` | Las instrucciones que lee el agente de Muse. En `references/` están las caras, la voz, el espacio y el aspecto |
| `template/` | La plantilla del espacio. `client/src/core/` es la conversación, la voz, el micrófono y los textos de la página; `client/src/skin/` es el aspecto |
| `scripts/speak-reply.py` | Crea la voz de una respuesta |
| `scripts/fetch-chibi.py` | Pone los modelos de la voz de reserva en la carpeta del espacio |
| `scripts/faces.py` | Recorta las caras: dibuja una cuadrícula para leer posiciones y recorta donde se le indica |
| `examples/sakasegawa/` | El personaje de ejemplo, Sakasegawa: sus caras y cómo se hicieron (en japonés) |

## Licencia

Este es un proyecto no oficial. No está afiliado a Meta ni cuenta con su respaldo o soporte. Muse es un producto de Meta.

El código está bajo la Apache License 2.0 ([LICENSE](LICENSE)). Los modelos de irodori-cpu (Irodori-TTS), chibi-tts y chibi-asr tienen sus propias licencias.
