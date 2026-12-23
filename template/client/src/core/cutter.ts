// Where utterances start and end, by the level of the audio. The rules and the
// numbers are chibi-runtime's Listener's, which cuts for chibi-asr.
export const RATE = 16000;
export const BLOCK = 1024; // 64 ms

const FLOOR = 0.015;
const SHARE = 0.08; // of the loudest peak heard lately
const FADE = 0.9985; // a block; half in about 30 s
const PAUSE_WHEN_LONG = 0.2;
const LONG = 10;
const LONGEST = 15;
const LEAD = 5; // blocks kept from before the speech
const FEWEST = 3; // blocks of speech; fewer is a click

export class Cutter {
  private lead: Float32Array[] = [];
  private blocks: Float32Array[] = [];
  private speech = 0;
  private quiet = 0;
  private loudest = 0;

  /** `pause`: seconds of quiet that end an utterance. */
  constructor(private pause: number) {}

  /** Takes BLOCK samples. `added` are the blocks that became part of the utterance with it. */
  block(samples: Float32Array): { added: Float32Array[]; ended: boolean } {
    let peak = 0;
    for (const s of samples) peak = Math.max(peak, Math.abs(s));
    this.loudest = Math.max(peak, this.loudest * FADE);
    const speaking = peak > Math.max(FLOOR, SHARE * this.loudest);
    let added = [samples];
    if (this.speech === 0) {
      if (!speaking) {
        this.lead = [...this.lead, samples].slice(-LEAD);
        return { added: [], ended: false };
      }
      added = [...this.lead, samples];
      this.lead = [];
    }
    this.blocks.push(...added);
    if (speaking) {
      this.speech += 1;
      this.quiet = 0;
    } else {
      this.quiet += 1;
    }
    const seconds = (blocks: number) => (blocks * BLOCK) / RATE;
    const length = seconds(this.blocks.length);
    const pause = length > LONG ? PAUSE_WHEN_LONG : this.pause;
    return { added, ended: seconds(this.quiet) >= pause || length >= LONGEST };
  }

  /** The utterance held, or null for a click; the next one starts from nothing. */
  take(): Float32Array | null {
    const spoken = this.speech >= FEWEST;
    const whole = new Float32Array(this.blocks.length * BLOCK);
    this.blocks.forEach((b, i) => whole.set(b, i * BLOCK));
    this.blocks = [];
    this.speech = 0;
    this.quiet = 0;
    return spoken ? whole : null;
  }
}
