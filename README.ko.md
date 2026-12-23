<p align="center"><img src="docs/images/banner.en.webp" alt="muse-talk" width="768"></p>

<p align="center">Muse에게 부탁하기만 하면, 나만의 캐릭터와 대화하는 스페이스가 생겨요. (비공식)</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  한국어 ·
  <a href="README.es.md">Español</a>
</p>

<p align="center">만든 사람: <a href="https://x.com/gyakuse">@gyakuse</a></p>

muse-talk는 Muse 스페이스의 템플릿과, Muse의 에이전트가 그것을 만들 때 따르는 안내서입니다. 말을 걸면 캐릭터가 문장마다 표정을 바꾸면서 대답합니다.

<p align="center"><img src="docs/images/languages.webp" alt="영어, 일본어, 중국어 간체, 한국어, 스페인어 스페이스" width="768"></p>

- **대답은 Muse가 직접 씁니다.** 캐릭터의 성격과 말투, 기억하는 내용을 전달받습니다. 문장마다 감정이 붙고, 얼굴 아이콘이 그에 맞춰 바뀝니다.
- **표정은 Muse가 그립니다.** 기준 이미지 한 장에서 기쁨, 웃음, 수줍음, 놀람, 슬픔 등 열 가지 표정을 이미지 생성으로 만들고, 직접 확인하면서 잘라 냅니다.
- **캐릭터는 한국어, 영어, 중국어 간체, 스페인어, 일본어로 말할 수 있습니다.** 화면과 대답이 그 언어로 나옵니다.
- **음성은 아직 일본어만 지원합니다.** 일본어 캐릭터는 [irodori-cpu](https://github.com/nyosegawa/irodori-cpu)로 소리 내어 대답합니다. 목소리는 직접 녹음한 음성이나 글로 쓴 설명으로 만들 수 있고, Android 앱에서는 음성으로 말을 걸 수도 있습니다. 다른 언어에서는 글로 말을 걸고, 대답도 글로 받습니다.
- **모습은 Muse에게 부탁해서 바꿀 수 있습니다.** 기본은 창가의 방이고, 시각에 따라 낮, 저녁, 밤으로 바뀝니다.

<p align="center"><img src="docs/images/wide.ko.webp" alt="PC 화면" width="768"></p>

## 사용 방법

Muse에게 다음과 같이 부탁하세요. 먼저 clone이나 pull을 하게 하는 것은, Muse가 GitHub 페이지의 오래된 캐시를 읽을 수 있기 때문입니다.

```text
https://github.com/nyosegawa/muse-talk 를 clone하고(이미 있으면 pull), skills/muse-talk/SKILL.md에 따라 캐릭터와 대화하는 스페이스를 만들어 줘.
이름은 하루. 생김새는 첨부한 그림대로. 밝고 조금 덜렁대는 성격이야. 한국어로 말해.
```

캐릭터 그림을 첨부하면 그 그림을 바탕으로 표정을 만듭니다. 예시 캐릭터를 써 보려면 "예시 캐릭터 사카세가와로 만들어 줘"라고 하세요.

Muse가 표정을 만들어 보여 준 다음 스페이스를 만듭니다. 일본어 캐릭터라면 irodori-cpu와 모델(약 1.7GB)도 설치하고, 목소리를 고르게 해 줍니다.

나중에 이런 것도 부탁할 수 있습니다.

- "배경을 바닷가로 바꿔 줘."
- "수줍은 표정을 다시 만들어 줘."
- "내 생일이 5월 3일이라는 걸 하루가 기억하게 해 줘."

본인의 동의 없이 다른 사람의 목소리를 흉내 내서는 안 됩니다(Irodori-TTS의 라이선스).

## 작동 방식

1. 페이지가 `spawnTask`로 사용자의 말을 Muse의 에이전트에게 전달합니다.
2. 에이전트가 캐릭터로서 대답을 쓰고, `saveReply`로 문장과 감정을 보냅니다.
3. 일본어 캐릭터라면 `speak-reply.py`와 irodori-cpu로 문장마다 음성을 만듭니다.
4. 페이지가 문장마다 표정을 바꾸며 대답을 보여 주고, 음성이 있으면 함께 재생합니다.

## 파일

| 경로 | 내용 |
|---|---|
| `skills/muse-talk/` | Muse의 에이전트가 읽는 안내서. 표정, 목소리, 스페이스, 모습에 관한 내용은 `references/`에 있습니다 |
| `template/` | 스페이스의 템플릿. `client/src/core/`는 대화, 음성, 마이크, 화면의 문구이고, `client/src/skin/`은 모습입니다 |
| `scripts/speak-reply.py` | 대답의 음성을 만듭니다 |
| `scripts/fetch-chibi.py` | 예비 목소리의 모델을 스페이스 폴더에 넣습니다 |
| `scripts/faces.py` | 얼굴 아이콘을 잘라 냅니다. 위치를 읽기 위한 격자를 그리고, 지정한 범위대로 자릅니다 |
| `examples/sakasegawa/` | 예시 캐릭터 사카세가와의 얼굴 아이콘과 만든 방법(일본어) |

## 라이선스

개인이 만든 비공식 프로젝트입니다. Meta와 제휴 관계가 없으며, Meta의 승인이나 지원도 받지 않았습니다. Muse는 Meta의 제품입니다.

코드는 Apache License 2.0([LICENSE](LICENSE))을 따릅니다. irodori-cpu의 모델(Irodori-TTS), chibi-tts와 chibi-asr의 모델에는 각각의 라이선스가 있습니다.
