<p align="center"><img src="docs/images/banner.webp" alt="muse-talk" width="768"></p>

<p align="center">Muse に頼むだけで、自分のキャラクターと声で話せるスペースができます。(非公式)</p>

<p align="center">
  <a href="README.md">English</a> ·
  日本語 ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.es.md">Español</a>
</p>

<p align="center">作った人: <a href="https://x.com/gyakuse">@gyakuse</a></p>

muse-talk は、Muse のスペースのテンプレートと、それを組み立てる Muse のエージェント向けの手順書です。話しかけると、キャラクターが文ごとに表情を変えながら、声で返事をします。

<p align="center"><img src="docs/images/phones.webp" alt="昼、夕方、夜のスペース" width="768"></p>

- **返事は Muse 本体が考えます。** キャラクターの性格や話し方、覚えていることを渡して、Muse のエージェントが返事を書きます。返事の文にはそれぞれ感情が付き、顔アイコンがその感情に切り替わります。
- **顔アイコンは Muse が画像生成で作ります。** 喜び、笑い、照れ、驚き、悲しみなど10の表情を、1枚の基準の絵から作り、Muse が見て切り抜きます。
- **声は、録音からも言葉からも作れます。** 自分の声の録音のほか、「明るく若い女性の声」のような言葉でも作れます。日本語は [irodori-cpu](https://github.com/nyosegawa/irodori-cpu)、ほかの言語は [koneko-cpu](https://github.com/nyosegawa/koneko-cpu) が話します。日本語で声が間に合わない文は、予備の声([chibi-tts](https://github.com/simulacra-inc/chibi-tts))で読みます。
- **PC では文字で、Android と iPhone のアプリでは声でも話せます。** PC の Muse ではスペースがマイクを使えないので、文字で話しかけて声で返事を聞きます。
- **英語、簡体字中国語、韓国語、スペイン語のキャラクターも作れます。** 画面、返事、声、聞き取りがその言語になります。
- **見た目は Muse に頼んで変えられます。** 既定のガワは、時刻で昼、夕方、夜が変わる窓辺の部屋です。

<p align="center"><img src="docs/images/wide.webp" alt="PC の画面" width="768"></p>

## 使い方

Muse に次のように頼みます。最初に clone か pull を頼むのは、Muse が GitHub のページを古いキャッシュで読むことがあるからです。

```text
https://github.com/nyosegawa/muse-talk を clone して(あれば pull して)、skills/muse-talk/SKILL.md に従って、わたしの話し相手のスペースを作って。
名前はハル。見た目はこの画像の子。明るくて少しおっちょこちょい。声は明るく若い女性の声で。
```

キャラクターの絵を添付すると、その絵をもとに顔アイコンを作ります。サンプルのキャラクターの逆瀬川ちゃんで試すときは、「サンプルの逆瀬川ちゃんで」と頼みます。

Muse は、irodori-cpu とモデル(約 1.7 GB。日本語以外のキャラクターでは koneko-cpu で約 1.6 GB)を入れ、顔アイコンを作って見せ、声の候補を聞かせて選んでもらい、スペースを作ります。あとから次のように頼めます。

- 「ハルの見た目をもっと和風にして」「背景を海辺にして」
- 「照れた顔を作り直して」
- 「声をもう少し落ち着いた感じにして」
- 「ハルに、わたしの誕生日は5月3日だって覚えておいてもらって」

他人の声を、本人の同意なくまねることはできません(音声合成のモデルのライセンス)。

## しくみ

```text
ページ ──talk──▶ spawnTask ──▶ Muse のエージェント(キャラクターとして返事を書く)
  ▲                               │ 1. saveReply: 文と感情
  │                               │ 2. speak-reply.py: irodori-cpu か koneko-cpu で文ごとに音声を作り、
  │                               │    スペースのフォルダーの shared/voice/ に置く
  └── ポーリング ◀────────────────┘
      文ごとに readVoice で音声を読み、顔を切り替えて再生する。間に合わない文は chibiSpeak で読む
```

irodori-cpu と koneko-cpu は、返事を書くエージェントと同じ VM で動きます。VM が再起動すると止まるので、しばらく話していないスペースを開いたときに、声の準備を先に始めます。日本語以外で声が間に合わない文は、先に文字を出し、声ができたら話します。

話しかけた声は、ブラウザーの中で文字にします。日本語は [chibi-asr](https://github.com/simulacra-inc/chibi-asr)、ほかの言語は [Moonshine](https://github.com/moonshine-ai/moonshine) を使い、最初に 18〜76 MB を取得します。

## ファイル

| パス | 中身 |
|---|---|
| `skills/muse-talk/` | Muse のエージェントが読む手順書。顔、声、スペース、ガワの手順は `references/` |
| `template/` | スペースのテンプレート。`client/src/core/` が会話と声とマイク、`client/src/skin/` がガワ |
| `scripts/speak-reply.py` | エージェントが返事の音声を作るスクリプト |
| `scripts/fetch-chibi.py` | 予備の声のモデルをスペースのフォルダーに置くスクリプト |
| `scripts/fetch-koneko.py` | koneko-cpu とモデルを入れるスクリプト |
| `scripts/faces.py` | 顔アイコンを切り抜くスクリプト。範囲を読む目盛りを描くことと、渡された範囲で切り抜くことだけをする |
| `examples/sakasegawa/` | サンプルのキャラクター、逆瀬川ちゃんの顔アイコンと声、その作り方 |

## ライセンス

これは個人が作った非公式のプロジェクトです。Meta とは提携しておらず、Meta の承認やサポートも受けていません。Muse は Meta の製品です。

コードは Apache License 2.0 です([LICENSE](LICENSE))。モデルは別に取得するもので、irodori-cpu のモデル(Irodori-TTS)、koneko-cpu のモデル(Kitten-TTS 2)、chibi-tts、chibi-asr、Moonshine にそれぞれのライセンスがあります。[Kitten-TTS 2](https://huggingface.co/KittenML/kitten-tts-2/blob/main/LICENSE.md) と、Moonshine の韓国語のモデル([Moonshine Community License](https://github.com/moonshine-ai/moonshine/blob/main/LICENSE))には、商用利用の条件があります。
