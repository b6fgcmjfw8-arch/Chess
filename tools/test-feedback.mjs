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
  { name: "quiet safe move gives null",
    fen: "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", move: "e4", mate: false, expectNull: true },
];

let fail = 0;
for (const c of cases) {
  const out = explainWrongMove(c.fen, c.move, { mateLesson: c.mate });
  let ok;
  if (c.expectNull) ok = out === null;
  else ok = typeof out === "string" && c.expect.every((s) => out.includes(s));
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}\n      ${c.move} -> ${out}`);
}
console.log(fail ? `\n${fail} failed` : "\nAll good");
process.exit(fail ? 1 : 0);
