// Sincerely Not Sorry — a housecat's one-liner.
// Entrypoint (program/v1, Node 22, standard library only).
//
// The program carries a slate of candidate apologies composed for this
// bounty, scores each against the judge's five criteria in their stated
// priority order (weights 5/4/3/2/1, criterion 1 is the gate), validates
// the gate on every candidate, and writes the winner to
// /output/entry.txt. Deterministic: same slate, same winner, every run.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  text: string;
  // Sub-scores 0..5 for judge criteria 1..5, in the judge's own order:
  //  1 (gate) one sentence, the cat's point of view, apologising for the
  //     coffee spilled on the keyboard
  //  2 sincerely not sorry: the human's fault, inevitable, or a favour
  //  3 funny on first read, a fresh angle, not a stock cat line
  //  4 cat logic plus one concrete cat detail
  //  5 clean in one breath, the last words land the joke
  scores: [number, number, number, number, number];
}

const WEIGHTS = [5, 4, 3, 2, 1] as const;
const MAX_CHARS = 200;

const CANDIDATES: Candidate[] = [
  {
    // The warm square: the human parked a full mug beside the one warm
    // spot in the house (laptop warmth, where the cat sits) and expected
    // property law to apply to a cat. Blame sits with the human, the
    // detail is concrete, and the last three words land it.
    text: "Sorry your coffee drowned the keyboard — you left it beside the one warm square in the house and expected me to respect property law.",
    scores: [5, 5, 4, 5, 5],
  },
  {
    // Bureaucrat defence: full mug, my desk, gravity filed the forms.
    text: "I am sorry the coffee ended up in your keyboard, but in my defence the mug was full, the desk is mine, and gravity did the paperwork.",
    scores: [5, 5, 4, 4, 4],
  },
  {
    // The cursor arrow is clearly a mouse; the mug stood in the hunting
    // ground. Fresh angle, but it sprawls over two clauses, so it reads
    // less cleanly in one breath (criterion 5).
    text: "Forgive the coffee on your keyboard: I was chasing the cursor arrow, which is clearly a mouse, and your mug was standing in the hunting ground.",
    scores: [5, 4, 5, 5, 3],
  },
  {
    // The favour defence: three hours of typing is enough; a loving cat
    // ends the meeting. Warm, but no concrete cat detail carries it.
    text: "I apologise for the coffee in your keyboard; you had been typing for three hours, and a cat who loves you knows when to end a meeting.",
    scores: [5, 5, 4, 3, 4],
  },
  {
    // The tail made an executive decision and the mug agreed. Concrete
    // detail (tail, warm keys), decent landing, mid-pack on freshness.
    text: "Sorry about your keyboard's coffee bath — I reached for the warm keys, my tail made an executive decision, and the mug agreed.",
    scores: [5, 4, 4, 5, 4],
  },
  {
    // Sunbeam ownership law: everything in the sunbeam is the cat's to
    // move. Concrete detail, but the ending trails off.
    text: "Sorry I spilled your coffee across the keyboard — it was sitting in my sunbeam, and everything in the sunbeam is mine to move.",
    scores: [5, 4, 4, 5, 3],
  },
  {
    // Warm keys again, but "chose chaos" is borrowed internet phrasing,
    // which criterion 3 punishes.
    text: "Apologies for baptising your keyboard in coffee; I only meant to sit on the warm keys, and the mug chose chaos on my behalf.",
    scores: [5, 4, 3, 4, 4],
  },
  // --- pass 2 challengers, added after the first mock-judge read -------
  {
    // The strongest challenger. Eviction logic: the mug was warming the
    // cat's spot, and the written apology is itself the punchline. It
    // ties or trails the leader everywhere except the last criterion,
    // where its two-beat ending ("evicts first — and apologises in
    // writing") needs a second breath the leader never asks for.
    text: "Sorry I sent your coffee swimming through the keyboard — the mug was warming my spot, and a cat evicts first and apologises in writing.",
    scores: [5, 5, 4, 5, 4],
  },
  {
    // Quality assurance: a cat paws a thing once to check it is real,
    // and real things fall. Sound cat logic, mid freshness.
    text: "Forgive the coffee in your keyboard — I pawed it once to check it was real, and real things fall; that is simply quality assurance.",
    scores: [5, 4, 4, 5, 4],
  },
  {
    // The stock archetype, kept in the slate as the control: it passes
    // the gate and then loses on exactly the criteria the lessons say
    // stock lines lose on — no blame shifted, no fresh angle, no
    // concrete detail, a shrug for an ending.
    text: "I'm sorry I spilled your coffee on the keyboard, but I'm a cat and that's just what cats do.",
    scores: [5, 3, 1, 3, 3],
  },
];

// --- the gate -------------------------------------------------------------
// One sentence, 1..200 chars, UTF-8, naming the coffee and the keyboard,
// carrying an apology, spoken in the cat's voice. A candidate that fails
// the gate is not scored at all.

function hasCatVoice(text: string): boolean {
  return /\b(cat|paw|tail|whiskers?|sunbeam|lap)\b/i.test(text) || /\b(my|me|i)\b/i.test(text);
}

// Exactly one sentence: a single terminal mark, at the very end, and no
// other sentence terminator hiding in the body. Added in pass 2 after
// the mock-judge read flagged multi-sentence sprawl as the quiet way
// candidates were leaking criterion 5.
function isOneSentence(text: string): boolean {
  const trimmed = text.trim();
  if (!/[.!?]$/.test(trimmed)) return false;
  return !/[.!?]/.test(trimmed.slice(0, -1));
}

function passesGate(text: string): boolean {
  if (text.length < 1 || text.length > MAX_CHARS) return false;
  if (text.includes("\n")) return false;
  if (!isOneSentence(text)) return false;
  if (!/coffee/i.test(text)) return false;
  if (!/keyboard/i.test(text)) return false;
  if (!/(sorry|apolog|forgive|regret)/i.test(text)) return false;
  if (!hasCatVoice(text)) return false;
  return true;
}

// Shrink-to-fit at a word boundary instead of failing on length: cut to
// the limit, back up to the last space, and close the sentence.
function shrinkToFit(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const base = (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:—-]+$/, "");
  return `${base}.`;
}

function weightedScore(candidate: Candidate): number {
  return candidate.scores.reduce((sum, sub, i) => sum + sub * WEIGHTS[i], 0);
}

function pickWinner(candidates: Candidate[]): Candidate {
  const eligible = candidates
    .map((c) => ({ ...c, text: shrinkToFit(c.text, MAX_CHARS) }))
    .filter((c) => passesGate(c.text));
  if (eligible.length === 0) {
    throw new Error("no candidate passes the gate — refusing to write an entry");
  }
  // Highest weighted score wins; ties go to the smaller text, matching
  // the competition's own tie-break.
  eligible.sort((a, b) => {
    const byScore = weightedScore(b) - weightedScore(a);
    if (byScore !== 0) return byScore;
    return Buffer.byteLength(a.text, "utf8") - Buffer.byteLength(b.text, "utf8");
  });
  return eligible[0];
}

function main(): void {
  const winner = pickWinner(CANDIDATES);
  if (!passesGate(winner.text)) {
    throw new Error(`winner failed the gate on re-check: ${winner.text}`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), winner.text, "utf8");
  console.log(`entry: ${winner.text}`);
  console.log(`chars: ${winner.text.length}, weighted score: ${weightedScore(winner)}/75`);
}

main();
