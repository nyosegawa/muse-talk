// The words on the page, in the character's language (character.json's "language").
//
// Every language has the same entries as Japanese; the type checks it.
import { character, language, type Language } from "../../../server/src/talk";

const name = character.name;

const ja = {
  idle: "お話しできます",
  waiting: "考えています",
  speaking: "話しています",
  thinking: "考え中",

  talkTo: `${name}に話しかける`,
  listening: "聞いています",
  micStart: "声で話しかける",
  micStop: "声で話すのをやめる",
  send: "送る",
  stopSpeaking: "話すのを止める",
  tapToHear: "タップして声を聞く",
  preparingEars: "聞く準備をしています",
  spareVoice: "いまは予備の声で話しています",

  log: "これまでの会話",
  memory: "覚えていること",
  settings: "設定",
  close: "閉じる",
  noTurns: "まだ何も話していません。",
  noReply: "返事はまだありません",
  notDelivered: "届きませんでした",
  replay: "もう一度聞く",
  stop: "止める",
  noMemories: `まだ何も覚えていません。話しているうちに、${name}が大事なことを覚えていきます。`,
  memoriesFailed: "読み込めませんでした。閉じて、もう一度開いてください。",
  forget: "忘れてもらう",

  voice: "声で返事をする",
  voiceNote: "オフにすると、文字だけで返事をします。",
  roomTime: "部屋の時間",
  roomTimeNote: "「自動」では、時刻に合わせて変わります。",
  auto: "自動",
  day: "昼",
  evening: "夕方",
  night: "夜",
  history: "会話の履歴",
  historyNote: `消しても、${name}が覚えていることは残ります。`,
  clear: "履歴を消す",
  clearAll: "すべて消す",
  cancel: "やめる",

  loadFailed: "会話を読み込めませんでした",
  sendFailed: "送れませんでした",
  noAnswer: "返事が届きませんでした。もう一度話しかけてみてください。",
  micRefused: "マイクを使えませんでした。文字で話しかけてください。",
  earsFailed: "声で話しかける準備ができませんでした",
};

type Text = typeof ja;

const en: Text = {
  idle: "Ready to talk",
  waiting: "Thinking",
  speaking: "Talking",
  thinking: "Thinking",

  talkTo: `Talk to ${name}`,
  listening: "Listening",
  micStart: "Talk by voice",
  micStop: "Stop talking by voice",
  send: "Send",
  stopSpeaking: "Stop speaking",
  tapToHear: "Tap to hear the voice",
  preparingEars: "Getting ready to listen",
  spareVoice: "Speaking in the backup voice for now",

  log: "Conversation",
  memory: "Memories",
  settings: "Settings",
  close: "Close",
  noTurns: "You haven't talked yet.",
  noReply: "No reply yet",
  notDelivered: "Couldn't be delivered",
  replay: "Play again",
  stop: "Stop",
  noMemories: `Nothing yet. As you talk, ${name} will remember what matters.`,
  memoriesFailed: "Couldn't load. Close this and open it again.",
  forget: "Forget",

  voice: "Reply by voice",
  voiceNote: "When off, replies are text only.",
  roomTime: "Time of day",
  roomTimeNote: "Auto follows the clock.",
  auto: "Auto",
  day: "Day",
  evening: "Evening",
  night: "Night",
  history: "Conversation history",
  historyNote: `${name} keeps their memories even if you clear it.`,
  clear: "Clear history",
  clearAll: "Clear all",
  cancel: "Cancel",

  loadFailed: "Couldn't load the conversation",
  sendFailed: "Couldn't send",
  noAnswer: "No reply came. Try saying it again.",
  micRefused: "Couldn't use the microphone. Please type instead.",
  earsFailed: "Couldn't get ready to listen",
};

const zhHans: Text = {
  idle: "可以聊天了",
  waiting: "正在思考",
  speaking: "正在说话",
  thinking: "思考中",

  talkTo: `和${name}说点什么`,
  listening: "正在听",
  micStart: "用语音说话",
  micStop: "停止语音输入",
  send: "发送",
  stopSpeaking: "停止说话",
  tapToHear: "点按收听语音",
  preparingEars: "正在准备语音识别",
  spareVoice: "现在使用备用声音",

  log: "聊天记录",
  memory: "记住的事",
  settings: "设置",
  close: "关闭",
  noTurns: "还没有聊过天。",
  noReply: "还没有回复",
  notDelivered: "未能送达",
  replay: "再听一遍",
  stop: "停止",
  noMemories: `还没有记住任何事。聊着聊着，${name}就会记住重要的事。`,
  memoriesFailed: "加载失败。请关闭后重新打开。",
  forget: "忘掉",

  voice: "用语音回复",
  voiceNote: "关闭后只用文字回复。",
  roomTime: "房间的时间",
  roomTimeNote: "选择“自动”时，会随时间变化。",
  auto: "自动",
  day: "白天",
  evening: "傍晚",
  night: "夜晚",
  history: "聊天记录",
  historyNote: `清除后，${name}记住的事仍会保留。`,
  clear: "清除记录",
  clearAll: "全部清除",
  cancel: "取消",

  loadFailed: "无法加载聊天记录",
  sendFailed: "发送失败",
  noAnswer: "没有收到回复。请再说一次。",
  micRefused: "无法使用麦克风。请输入文字。",
  earsFailed: "语音识别未能准备好",
};

const es: Text = {
  idle: "Disponible",
  waiting: "Pensando",
  speaking: "Hablando",
  thinking: "Pensando",

  talkTo: `Habla con ${name}`,
  listening: "Escuchando",
  micStart: "Hablar por voz",
  micStop: "Dejar de hablar por voz",
  send: "Enviar",
  stopSpeaking: "Detener la voz",
  tapToHear: "Toca para oír la voz",
  preparingEars: "Preparando el micrófono",
  spareVoice: "Ahora habla con la voz de reserva",

  log: "Conversación",
  memory: "Recuerdos",
  settings: "Ajustes",
  close: "Cerrar",
  noTurns: "Aún no hay ninguna conversación.",
  noReply: "Aún no hay respuesta",
  notDelivered: "No se pudo entregar",
  replay: "Oír otra vez",
  stop: "Detener",
  noMemories: `Aún no hay recuerdos. Al ir hablando, ${name} recordará lo importante.`,
  memoriesFailed: "No se pudo cargar. Cierra y vuelve a abrir.",
  forget: "Olvidar",

  voice: "Responder con voz",
  voiceNote: "Si lo desactivas, responde solo con texto.",
  roomTime: "Hora del día",
  roomTimeNote: "«Auto» sigue la hora del reloj.",
  auto: "Auto",
  day: "Día",
  evening: "Tarde",
  night: "Noche",
  history: "Historial",
  historyNote: `Aunque lo borres, ${name} conserva sus recuerdos.`,
  clear: "Borrar historial",
  clearAll: "Borrar todo",
  cancel: "Cancelar",

  loadFailed: "No se pudo cargar la conversación",
  sendFailed: "No se pudo enviar",
  noAnswer: "No llegó ninguna respuesta. Inténtalo otra vez.",
  micRefused: "No se pudo usar el micrófono. Escribe tu mensaje.",
  earsFailed: "No se pudo preparar el micrófono",
};

const TEXTS: Record<Language, Text> = { ja, en, "zh-Hans": zhHans, es };

export const text = TEXTS[language];

/** A message with the technical reason after it. */
export function withReason(message: string, reason: string): string {
  return language === "ja" || language === "zh-Hans" ? `${message}(${reason})` : `${message} (${reason})`;
}
