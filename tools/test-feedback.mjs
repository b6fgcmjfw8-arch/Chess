// Quick sanity test for js/feedback.js phrasing. Run: node tools/test-feedback.mjs
import { explainWrongMove } from "../js/feedback.js";

const cases = [
  { name: "queen walks into pawn attack",
    fen: "4k3/8/2p5/8/8/8/3Q4/4K3 w - - 0 1", move: "Qd5", mate: false, expect: ["pawn on c6", "queen"] },
  { name: "capture a guarded pawn with the queen",
    fen: "4k3/2n5/8/3p4/8/8/3Q4/4K3 w - - 0 1", move: "Qxd5", mate: false, expect: ["guarded", "queen (9)", "pawn (1)"] },
  { name: "undefended piece moves to attacked square",
    fen: "4k3/8/8/3r4/8/8/4N3/4K3 w - - 0 1", move: "Nd4", mate: false, expect: ["knight on d4", "nothing protects"] },
  { name: "left the queen hanging",
    fen: "4k3/8/8/3p4/4Q3/8/8/4K3 w - - 0 1", move: "Kd1", mate: false, expect: ["queen on e4"] },
  { name: "real checkmate gives no complaint",
    fen: "6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", move: "Ra8+", mate: true, expect: [] , expectNull: true },
  { name: "check, king can escape",
    fen: "7k/8/8/8/8/8/8/R3K3 w - - 0 1", move: "Ra8+", mate: true, expect: ["Check", "escape to h7"] },
  { name: "non-check in mate lesson",
    fen: "6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", move: "Ra2", mate: true, expect: ["doesn't attack the king"] },
  { name: "en passant: names the pawn that is really attacked (e4, not e3)",
    fen: "4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1", move: "e4", mate: false, expect: ["pawn on e4", "pawn on d4"], forbid: ["e3"] },
  { name: "pinned bishop cannot recapture -> knight really is unprotected",
    fen: "r3k3/8/8/b2r4/8/2B5/4N3/4K3 w - - 0 1", move: "Nd4", mate: false, expect: ["knight on d4", "nothing protects"] },
  { name: "unpinned bishop DOES protect -> no 'nothing protects it' claim",
    fen: "r3k3/8/8/3r4/8/2B5/4N3/4K3 w - - 0 1", move: "Nd4", mate: false, expectNull: true },
  { name: "check where the only king reply is to take the checker",
    fen: "7k/8/8/8/8/8/6Q1/6K1 w - - 0 1", move: "Qg7", mate: true, expect: ["Check", "king can take your queen"], forbid: ["escape"] },
  { name: "quiet safe move gives null",
    fen: "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", move: "e4", mate: false, expectNull: true },
];

let fail = 0;
for (const c of cases) {
  const out = explainWrongMove(c.fen, c.move, { mateLesson: c.mate });
  let ok;
  if (c.expectNull) ok = out === null;
  else ok = typeof out === "string" && c.expect.every((s) => out.includes(s)) && !(c.forbid || []).some((s) => out.includes(s));
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}\n      ${c.move} -> ${out}`);
}
console.log(fail ? `\n${fail} failed` : "\nAll good");
process.exit(fail ? 1 : 0);
