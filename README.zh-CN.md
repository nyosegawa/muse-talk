<p align="center"><img src="docs/images/banner.en.webp" alt="muse-talk" width="768"></p>

<p align="center">只要拜托 Muse，就能拥有一个和自己的角色聊天的空间。（非官方）</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  简体中文 ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.es.md">Español</a>
</p>

<p align="center">作者：<a href="https://x.com/gyakuse">@gyakuse</a></p>

muse-talk 是 Muse 空间的模板，也是 Muse 的智能体搭建它时遵循的说明。你说一句话，角色就会回答，表情会随每句话变化。

<p align="center"><img src="docs/images/languages.webp" alt="英语、日语、简体中文、韩语和西班牙语的空间" width="768"></p>

- **回复由 Muse 自己来写。** 它会拿到角色的性格、说话方式和记住的事。每句话都带有一种情绪，头像会切换成对应的表情。
- **表情由 Muse 绘制。** 它用图像生成，从一张基准图做出开心、大笑、害羞、惊讶、难过等十种表情，再自己看图裁剪。
- **角色可以说简体中文、英语、韩语、西班牙语或日语。** 页面和回复都使用该语言。
- **能听到角色的声音，也能用语音和角色说话。** 声音可以用你自己的录音或文字描述来制作：日语由 [irodori-cpu](https://github.com/nyosegawa/irodori-cpu) 朗读，其他语言由 [koneko-cpu](https://github.com/nyosegawa/koneko-cpu) 朗读。在 Android 和 iPhone 应用中可以直接对角色说话。电脑版 Muse 的空间不能使用麦克风，所以打字输入，用耳朵听回复。
- **外观可以让 Muse 修改。** 默认是窗边的房间，会随时间从白天变为傍晚和夜晚。

<p align="center"><img src="docs/images/wide.zh-CN.webp" alt="电脑上的空间" width="768"></p>

## 使用方法

像下面这样拜托 Muse。先让它 clone 或 pull，是因为 Muse 可能会读到 GitHub 页面的旧缓存。

```text
请 clone https://github.com/nyosegawa/muse-talk（已经有的话就 pull），按照 skills/muse-talk/SKILL.md，给我做一个和角色聊天的空间。
名字叫小春，长相参考附上的图片，性格开朗，有点冒失，说简体中文。
```

附上角色的图片，就会根据图片制作表情。想试试示例角色，可以说“用示例角色逆濑川酱”。

Muse 会制作表情给你确认，让你挑选声音，然后搭建空间。它还会安装语音引擎：日语角色用 irodori-cpu（连同模型约 1.7 GB），其他语言用 koneko-cpu（约 1.3 GB）。

之后还可以这样拜托：

- “把背景换成海边。”
- “重新做一张害羞的表情。”
- “让小春记住我的生日是 5 月 3 日。”

未经本人同意，不得模仿他人的声音（语音模型的许可条款）。

## 工作原理

1. 页面通过 `spawnTask` 把你说的话交给 Muse 的智能体。
2. 智能体以角色的身份写回复，用 `saveReply` 送回句子和情绪。
3. 智能体再用 `speak-reply.py` 为每句话生成语音，日语用 irodori-cpu，其他语言用 koneko-cpu。
4. 页面逐句切换表情并播放语音。语音还没准备好时，日语会用备用声音（chibi-tts）朗读，其他语言会先显示文字。

你说的话在浏览器里转换成文字，日语用 chibi-asr，其他语言用 [Moonshine](https://github.com/moonshine-ai/moonshine)，第一次使用时下载 18～76 MB。

## 文件

| 路径 | 内容 |
|---|---|
| `skills/muse-talk/` | Muse 的智能体阅读的说明。表情、声音、空间和外观的步骤在 `references/` 中 |
| `template/` | 空间的模板。`client/src/core/` 是对话、声音、麦克风和页面文字，`client/src/skin/` 是外观 |
| `scripts/speak-reply.py` | 生成回复语音的脚本 |
| `scripts/fetch-chibi.py` | 把备用声音的模型放进空间文件夹的脚本 |
| `scripts/fetch-koneko.py` | 安装 koneko-cpu 及其模型的脚本 |
| `scripts/faces.py` | 裁剪头像的脚本：画出用来读位置的网格，并按给定范围裁剪 |
| `examples/sakasegawa/` | 示例角色逆濑川酱的头像、声音和制作方法（日语） |

## 许可证

这是非官方项目，与 Meta 没有关联，也未获得 Meta 的认可或支持。Muse 是 Meta 的产品。

代码采用 Apache License 2.0（[LICENSE](LICENSE)）。模型需另外下载，irodori-cpu 的模型（Irodori-TTS）、koneko-cpu 的模型（Kitten-TTS 2）、chibi-tts、chibi-asr 和 Moonshine 各有自己的许可证。其中 [Kitten-TTS 2](https://huggingface.co/KittenML/kitten-tts-2/blob/main/LICENSE.md) 和 Moonshine 的韩语模型（[Moonshine Community License](https://github.com/moonshine-ai/moonshine/blob/main/LICENSE)）对商业使用设有条件。
