// The three panels: the conversation so far, what the character remembers, and
// the settings. A sheet from the bottom on a phone, a card at the side on a
// wide screen.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { hasVoice, joinSentences } from "../../../server/src/talk";
import { api } from "../api";
import { faceOf } from "../core/faces";
import { talk, type TalkState, type Turn } from "../core/talk";
import { text, withReason } from "../core/text";
import { ICONS } from "./icons";
import { SCENE_CHOICES, type SceneChoice } from "./scene";

function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <section className="panel" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button className="round" aria-label={text.close} onClick={onClose}>
            {ICONS.close}
          </button>
        </header>
        <div className="panel-body">{children}</div>
      </section>
    </>
  );
}

// ---------- the conversation ----------

function Reply({ turn, speaking, busy }: { turn: Turn; speaking: boolean; busy: boolean }) {
  if (!turn.segments) {
    return <p className="hint">{turn.error ? withReason(text.notDelivered, turn.error) : text.noReply}</p>;
  }
  return (
    <div className="reply">
      <img src={faceOf(turn.segments[0]?.emotion ?? "neutral")} alt="" />
      <div>
        <p>{joinSentences(turn.segments)}</p>
        <button className="button small" disabled={busy} onClick={() => (speaking ? talk.stop() : talk.replay(turn.id))}>
          {speaking ? ICONS.stop : ICONS.play}
          {speaking ? text.stop : text.replay}
        </button>
      </div>
    </div>
  );
}

export function LogPanel({ state, onClose }: { state: TalkState; onClose: () => void }) {
  const end = useRef<HTMLDivElement | null>(null);
  const last = state.turns.at(-1);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [last?.id, last?.repliedAt]);
  return (
    <Panel title={text.log} onClose={onClose}>
      {state.loaded && state.turns.length === 0 && <p className="hint">{text.noTurns}</p>}
      {state.turns.map((turn) => (
        <article key={turn.id}>
          <p className="said">{turn.userText}</p>
          <Reply turn={turn} speaking={state.speakingTurn === turn.id} busy={state.mood === "waiting"} />
        </article>
      ))}
      <div ref={end} />
    </Panel>
  );
}

// ---------- what she remembers ----------

type Memory = { id: number; text: string };

export function MemoryPanel({ onClose }: { onClose: () => void }) {
  const [memories, setMemories] = useState<Memory[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    api.listMemories({}).then(
      (r) => setMemories(r.memories),
      () => setFailed(true),
    );
  }, []);
  async function forget(id: number) {
    await api.forget({ id });
    setMemories((old) => old?.filter((m) => m.id !== id) ?? null);
  }
  return (
    <Panel title={text.memory} onClose={onClose}>
      {failed && <p className="hint">{text.memoriesFailed}</p>}
      {memories?.length === 0 && <p className="hint">{text.noMemories}</p>}
      <ul>
        {memories?.map((memory) => (
          <li key={memory.id}>
            <span>{memory.text}</span>
            <button className="button small" onClick={() => void forget(memory.id)}>
              {text.forget}
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// ---------- settings ----------

function ClearHistory() {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button className="button" onClick={() => setAsking(true)}>
        {text.clear}
      </button>
    );
  }
  return (
    <div className="choices">
      <button className="button danger" onClick={() => void talk.clearHistory().then(() => setAsking(false))}>
        {text.clearAll}
      </button>
      <button className="button" onClick={() => setAsking(false)}>
        {text.cancel}
      </button>
    </div>
  );
}

export function SettingsPanel({
  voiceOn,
  scene,
  onScene,
  onClose,
}: {
  voiceOn: boolean;
  scene: SceneChoice;
  onScene: (value: SceneChoice) => void;
  onClose: () => void;
}) {
  return (
    <Panel title={text.settings} onClose={onClose}>
      {hasVoice && (
        <div className="setting inline">
          <div>
            <h3>{text.voice}</h3>
            <p>{text.voiceNote}</p>
          </div>
          <button
            role="switch"
            className="switch"
            aria-checked={voiceOn}
            aria-label={text.voice}
            onClick={() => void talk.setVoice(!voiceOn)}
          />
        </div>
      )}
      <div className="setting">
        <h3>{text.roomTime}</h3>
        <p>{text.roomTimeNote}</p>
        <div className="segments" role="group" aria-label={text.roomTime}>
          {SCENE_CHOICES.map((value) => (
            <button key={value} aria-pressed={scene === value} onClick={() => onScene(value)}>
              {text[value]}
            </button>
          ))}
        </div>
      </div>
      <div className="setting">
        <h3>{text.history}</h3>
        <p>{text.historyNote}</p>
        <ClearHistory />
      </div>
    </Panel>
  );
}
