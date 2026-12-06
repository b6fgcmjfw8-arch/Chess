// Kid-model calibration: node tools/kid-sim.mjs <level> <weak|casual|decent> [games] [nocoach]. Env LV=json overrides LEVELS.
import { makeNodeEngine, rngFrom } from './bot-match.mjs';
import { chooseMove, LEVELS } from '../js/bot.js'; if (process.env.LV) Object.assign(LEVELS, JSON.parse(process.env.LV));
import { review } from '../js/coach.js';
import { Chess } from '../js/vendor/chess.js';
const [lvl, kidType, games, useCoach] = [+process.argv[2], process.argv[3], +process.argv[4] || 10, process.argv[5] !== 'nocoach'];
const engine = makeNodeEngine({ timeoutMs: 20000 });
const KID = { weak: { rand: 0.22, depth: 1, mpv: 8, maxLoss: 250 }, casual: { rand: 0.10, depth: 3, mpv: 6, maxLoss: 180 }, decent: { rand: 0.04, depth: 6, mpv: 4, maxLoss: 120 } }[kidType];
const sc = (l) => l.mate !== undefined ? Math.sign(l.mate) * 5000 : l.cp;
async function kidMove(chess, rng, exclude) {
  const legal = chess.moves({ verbose: true }).filter((m) => !exclude.has(m.from + m.to + (m.promotion || '')));
  if (!legal.length) return chess.moves({ verbose: true })[0];
  if (rng() < KID.rand) return legal[Math.floor(rng() * legal.length)];
  const lines = (await engine.analyse(chess.fen(), { depth: KID.depth, multipv: KID.mpv })).filter((l) => !exclude.has(l.uci));
  if (!lines.length) return legal[0];
  const ok = lines.filter((l) => sc(lines[0]) - sc(l) <= KID.maxLoss);
  const l = ok[Math.floor(rng() * ok.length)];
  return legal.find((m) => m.from + m.to + (m.promotion || '') === l.uci) || legal[0];
}
let W = 0, D = 0, Lo = 0, coachFires = 0, kidMoves = 0, tb = 0; const lens = [];
for (let g = 0; g < games; g++) {
  const rng = rngFrom(1000 + g * 7 + lvl);
  const kidColor = g % 2 === 0 ? 'w' : 'b';
  const chess = new Chess();
  while (!chess.isGameOver() && chess.history().length < 200) {
    if (chess.turn() === kidColor) {
      const ex = new Set();
      let m;
      for (let tries = 0; tries < 3; tries++) {
        m = await kidMove(chess, rng, ex);
        if (!useCoach) break;
        const r = await review(chess.fen(), m.san, { engine });
        if (r && r.severity !== 'warning') { coachFires++; if (rng() < 0.75) { tb++; ex.add(m.from + m.to + (m.promotion || '')); continue; } }
        break;
      }
      chess.move(m); kidMoves++;
    } else {
      const m = await chooseMove(chess.fen(), lvl, { engine, rng });
      chess.move({ from: m.uci.slice(0, 2), to: m.uci.slice(2, 4), promotion: m.uci[4] });
    }
  }
  lens.push(Math.ceil(chess.history().length / 2));
  let res;
  if (chess.isCheckmate()) res = chess.turn() === kidColor ? 'L' : 'W';
  else if (chess.isGameOver()) res = 'D';
  else { const [r] = await engine.analyse(chess.fen(), { depth: 10 }); const cp = sc(r) * (chess.turn() === kidColor ? 1 : -1); res = cp > 300 ? 'W*' : cp < -300 ? 'L*' : 'D*'; }
  if (res[0] === 'W') W++; else if (res[0] === 'L') Lo++; else D++;
  process.stdout.write(res + ' ');
}
console.log(`\nL${lvl} vs ${kidType} kid coach=${useCoach}: W${W} D${D} L${Lo}  coachFires/kidMove=${coachFires}/${kidMoves} takebacks=${tb} avgLen=${(lens.reduce((a,b)=>a+b,0)/lens.length).toFixed(0)}`);
engine.destroy(); process.exit(0);
