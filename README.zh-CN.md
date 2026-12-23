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
- **语音目前只支持日语。** 日语角色会用 [irodori-cpu](https://github.com/nyosegawa/irodori-cpu) 出声回答，声音可以用你自己的录音或文字描述来制作；在 Android 应用中还可以用语音和角色说话。其他语言目前是打字聊天，回复显示为文字。
- **外观可以让 Muse 修改。** 默认是窗边的房间，会随时间从白天变为傍晚和夜晚。

<p align="center"><img src="docs/images/wide.zh-CN.webp" alt="电脑上的空间" width="768"></p>

## 使用方法

像下面这样拜托 Muse。先让它 clone 或 pull，是因为 Muse 可能会读到 GitHub 页面的旧缓存。

```text
请 clone https://github.com/nyosegawa/muse-talk（已经有的话就 pull），按照 skills/muse-talk/SKILL.md，给我做一个和角色聊天的空间。
名字叫小春，长相参考附上的图片，性格开朗，有点冒失，说简体中文。
```

附上角色的图片，就会根据图片制作表情。想试试示例角色，可以说“用示例角色逆濑川酱”。

Muse 会制作表情给你确认，然后搭建空间。如果是日语角色，还会安装 irodori-cpu 和模型（约 1.7 GB），并让你挑选声音。

之后还可以这样拜托：

- “把背景换成海边。”
- “重新做一张害羞的表情。”
- “让小春记住我的生日是 5 月 3 日。”

未经本人同意，不得模仿他人的声音（Irodori-TTS 的许可条款）。

## 工作原理

1. 页面通过 `spawnTask` 把你说的话交给 Muse 的智能体。
2. 智能体以角色的身份写回复，用 `saveReply` 送回句子和情绪。
3. 日语角色还会用 `speak-reply.py` 和 irodori-cpu 为每句话生成语音。
4. 页面逐句切换表情并显示回复，有语音时同时播放。

## 文件

| 路径 | 内容 |
|---|---|
| `skills/muse-talk/` | Muse 的智能体阅读的说明。表情、声音、空间和外观的步骤在 `references/` 中 |
| `template/` | 空间的模板。`client/src/core/` 是对话、声音、麦克风和页面文字，`client/src/skin/` 是外观 |
| `scripts/speak-reply.py` | 生成回复语音的脚本 |
| `scripts/fetch-chibi.py` | 把备用声音的模型放进空间文件夹的脚本 |
| `scripts/faces.py` | 裁剪头像的脚本：画出用来读位置的网格，并按给定范围裁剪 |
| `examples/sakasegawa/` | 示例角色逆濑川酱的头像和制作方法（日语） |

## 许可证

这是非官方项目，与 Meta 没有关联，也未获得 Meta 的认可或支持。Muse 是 Meta 的产品。

代码采用 Apache License 2.0（[LICENSE](LICENSE)）。irodori-cpu 的模型（Irodori-TTS）、chibi-tts 和 chibi-asr 的模型各有自己的许可证。
