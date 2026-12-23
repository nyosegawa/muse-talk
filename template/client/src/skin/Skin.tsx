// The default skin, 窓辺 (by the window): a room whose light follows the time
// of day, the character's face with a glow that follows her voice, a speech
// bubble, and a text field.
//
// This folder is the whole look, and the part to change for a new one. What it
// may use of the rest is listed in skills/muse-talk/references/skin.md.
import { useCallback, useEffect, useState } from "react";
import { character, language } from "../../../server/src/talk";
import { faceOf } from "../core/faces";
import { talk, useTalk } from "../core/talk";
import { text } from "../core/text";
import { Composer } from "./Composer";
import { ICONS } from "./icons";
import { LogPanel, MemoryPanel, SettingsPanel } from "./panels";
import { Room, useScene } from "./scene";
import { Stage } from "./Stage";
import { CSS } from "./style";

const PANELS = ["log", "memory", "settings"] as const;

type PanelName = (typeof PANELS)[number];

export function Skin() {
  const state = useTalk();
  const { scene, choice, choose } = useScene();
  const [panel, setPanel] = useState<PanelName | null>(null);
  const close = useCallback(() => setPanel(null), []);

  useEffect(() => {
    document.title = character.title;
    void talk.load();
  }, []);

  return (
    <div className={`mt scene-${scene} ${panel ? "has-panel" : ""}`} lang={language}>
      <style>{CSS}</style>
      <Room scene={scene} />

      <header className="topbar">
        <div className="who">
          <img src={faceOf("neutral")} alt="" />
          <div>
            <h1>{character.name}</h1>
            <p className={`is-${state.mood}`}>{text[state.mood]}</p>
          </div>
        </div>
        <nav>
          {PANELS.map((name) => (
            <button
              key={name}
              className="round glass"
              aria-label={text[name]}
              aria-expanded={panel === name}
              onClick={() => setPanel(panel === name ? null : name)}
            >
              {ICONS[name]}
            </button>
          ))}
        </nav>
      </header>

      <Stage mood={state.mood} emotion={state.emotion} line={state.line} />
      <Composer state={state} />

      {panel === "log" && <LogPanel state={state} onClose={close} />}
      {panel === "memory" && <MemoryPanel onClose={close} />}
      {panel === "settings" && (
        <SettingsPanel voiceOn={state.voiceOn} scene={choice} onScene={choose} onClose={close} />
      )}
    </div>
  );
}
