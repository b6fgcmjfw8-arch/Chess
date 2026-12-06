export default {
  id: "u2",
  title: "Stay Safe",
  subtitle: "Keep your pieces out of danger",
  color: "#1cb0f6",
  lessons: [
    {
      id: "u2-l1",
      title: "Run Away",
      prompt: "Your piece is in danger. Move it to safety!",
      teach: [
        {
          title: "Is my piece attacked?",
          text: "Before every move, ask: is any of my pieces attacked? Here a black pawn attacks your knight. Jump to a square nobody can capture on!",
          fen: "3k4/ppp4p/4p3/6p1/7N/8/PPP3P1/3K4 w - - 0 1",
          highlights: ["h4"],
          labels: { h4: "3", g5: "1" },
          arrows: [["h4", "f3"]]
        },
        {
          title: "Cheaper attacker = run!",
          text: "Your king guards the rook, but the knight would still win 5 points for 3! A piece attacked by a cheaper piece must move, even if it is guarded.",
          fen: "4k3/8/8/8/3n4/8/2R5/3K4 w - - 0 1",
          highlights: ["c2"],
          labels: { c2: "5", d4: "3" },
          arrows: [["c2", "a2"]]
        }
      ],
      puzzles: [
        {
          id: "u2-l1-01",
          fen: "6k1/pp3p1p/2p5/3p4/4B3/8/PP3PPP/6K1 w - - 0 1",
          highlights: ["e4"],
          solutions: ["Bf5", "Bc2", "Bb1", "Bd3", "Bf3"],
          hint: "Any square where no black piece can capture it.",
          explain: "The pawn on d5 attacked your bishop. Any square no black piece can reach keeps your 3 points safe!",
          wrong: {
            "Bxd5": "The pawn on d5 is guarded by the pawn on c6. You would lose your bishop (3) for just a pawn (1)!",
            "Bg6": "Both the f7 pawn and the h7 pawn guard g6, so your bishop would be captured!",
            "Bxh7+": "The king on g8 can simply take your bishop on h7!"
          }
        },
        {
          id: "u2-l1-02",
          fen: "4k3/p4ppp/3p4/1p6/N7/8/1P3PPP/4K3 w - - 0 1",
          highlights: ["a4"],
          solutions: ["Nc3"],
          hint: "The black pawn on b5 attacks your knight. Find a square where nothing can take it.",
          explain: "The knight is safe on c3. The other squares were guarded by black pawns!",
          wrong: {
            "Nb6": "The pawn on a7 would just take your knight on b6!",
            "Nc5": "The pawn on d6 would just take your knight on c5!"
          }
        },
        {
          id: "u2-l1-03",
          fen: "4kb2/pp2p3/6p1/4p2N/8/3P4/PPP2PPP/4K3 w - - 0 1",
          highlights: ["h5"],
          solutions: ["Ng3"],
          hint: "Your knight on h5 is attacked by a pawn. Check each square it can jump to. Which one is not guarded?",
          explain: "The pawn on g6 attacked your knight. Black guards f6, f4 and g7, so g3 was the only safe square!",
          wrong: {
            "Nf4": "The pawn on e5 would take your knight on f4!",
            "Nf6+": "The pawn on e7 guards f6 and would take your knight!",
            "Ng7+": "The bishop on f8 guards g7, so it would take your knight!"
          }
        },
        {
          id: "u2-l1-04",
          fen: "4k3/p1n1p1bp/1p4p1/3R4/8/3P4/PP3PPP/6K1 w - - 0 1",
          highlights: ["d5"],
          solutions: ["Rg5"],
          hint: "A knight attacks your rook (5 points). Almost every square is guarded by black. Only one is safe.",
          explain: "The knight on c7 attacked your rook. Black guards almost every square, but g5 was safe!",
          wrong: {
            "Re5": "The bishop on g7 guards e5 and would take your rook!",
            "Rc5": "The pawn on b6 guards c5 and would take your rook!",
            "Rh5": "The pawn on g6 guards h5 and would take your rook!"
          }
        },
        {
          id: "u2-l1-05",
          fen: "5rk1/pp3p2/2n4p/6p1/7B/8/PP3PPP/5RK1 w - - 0 1",
          highlights: ["h4"],
          solutions: ["Bg3"],
          hint: "A pawn attacks your bishop. Taking the pawn does not work. Where else can it go?",
          explain: "The pawn on g5 attacked your bishop. It is safe on g3, and your pawns guard it too!",
          wrong: {
            "Bxg5": "The pawn on h6 guards g5, so you would lose your bishop (3) for a pawn (1)!"
          }
        },
        {
          id: "u2-l1-06",
          fen: "r1bq1rk1/pp2bppp/2n1pn2/3pQ3/3P4/2NBPN2/PP3PPP/R1B2RK1 w - - 0 1",
          highlights: ["e5"],
          solutions: ["Qg3", "Qf4", "Qg5"],
          hint: "Your queen is attacked by a cheaper piece. Which black piece is it?",
          explain: "The knight on c6 attacked your queen (9 points)! Your queen can go to g3, f4 or g5.",
          wrong: {
            "Qxd5": "The pawn on d5 is guarded by three black pieces. You would lose your queen!",
            "Qd6": "The bishop on e7 would take your queen on d6!"
          }
        },
        {
          id: "u2-l1-07",
          fen: "r1bq1rk1/pp2bpp1/2n1pn1p/3p3R/3P4/2NBPN2/PP3PPP/R1BQ2K1 w - - 0 1",
          highlights: ["h5"],
          solutions: ["Rh4", "Rh3"],
          hint: "Look at your rook on h5. Which black piece attacks it?",
          explain: "The knight on f6 attacked your rook. The squares h4 and h3 are safe for it.",
          wrong: {
            "Rg5": "The pawn on h6 would take your rook on g5!",
            "Rxh6": "The pawn on g7 would take your rook!",
            "Re5": "The knight on c6 attacks e5 and would take your rook!"
          }
        },
        {
          id: "u2-l1-08",
          fen: "4k3/1p3ppp/8/n7/1P6/3P4/P4PPP/4K3 b - - 0 1",
          highlights: ["a5"],
          solutions: ["Nc6"],
          hint: "The white pawn on b4 attacks your knight. Which square is safe?",
          explain: "The knight is safe on c6. White pawns guard b3 and c4!",
          wrong: {
            "Nb3": "The pawn on a2 would take your knight on b3!",
            "Nc4": "The pawn on d3 would take your knight on c4!"
          }
        },
        {
          id: "u2-l1-09",
          fen: "r1b1kb1r/pp3ppp/1qn1pn2/8/N2P4/2P1BN2/PP2BPPP/R2QK2R b - - 0 1",
          highlights: ["b6"],
          solutions: ["Qc7", "Qd8", "Qa5"],
          hint: "Your queen on b6 is attacked. Look at the white knight!",
          explain: "The knight on a4 attacked your queen (9 points). Your queen can go to c7, d8 or a5.",
          wrong: {
            "Qxb2": "The knight on a4 guards b2, so it would take your queen!",
            "Qb5": "The bishop on e2 attacks b5 and would take your queen!",
            "Qxd4": "The pawn on c3 guards d4 and would take your queen!"
          }
        },
        {
          id: "u2-l1-10",
          fen: "r1bq1rk1/pp3ppp/2n1p3/2b5/1P6/P1N5/3PBPPP/R1BQ1RK1 b - - 0 1",
          highlights: ["c5"],
          solutions: ["Bd4", "Bb6", "Be7", "Bd6"],
          hint: "A white pawn attacks your bishop. Which squares are safe?",
          explain: "The pawn on b4 attacked your bishop. It is safe on d4, b6, e7 or d6.",
          wrong: {
            "Bxb4": "The a3 pawn takes back. Even if your knight then takes on b4, you gave a bishop (3) for two pawns (2).",
            "Nxb4": "The a3 pawn takes back. Even if your bishop then takes on b4, you gave a knight (3) for two pawns (2).",
            "Bxf2+": "The rook and the king both guard f2. You would lose your bishop for a pawn!"
          }
        }
      ]
    },
    {
      id: "u2-l2",
      title: "Defend It",
      prompt: "Protect the piece that is under attack!",
      teach: [
        {
          title: "Give it a bodyguard",
          text: "Sometimes a piece cannot run. This knight is stuck in front of your king (moving it would be check) and nothing guards it. Give it a bodyguard, and a capture is just a fair trade!",
          fen: "4k3/8/8/8/1b6/2N5/8/R3K3 w - - 0 1",
          highlights: ["c3"],
          labels: { c3: "3", b4: "3" },
          arrows: [["a1", "c1"]]
        },
        {
          title: "Block the attack",
          text: "You can also put a piece in the way. The bishop attacks your boxed-in rook, so a pawn steps in front to block it.",
          fen: "4k3/1b6/8/8/8/8/5P1P/4K1NR w - - 0 1",
          highlights: ["h1"],
          labels: { h1: "5", b7: "3" },
          arrows: [["f2", "f3"]]
        }
      ],
      puzzles: [
        {
          id: "u2-l2-01",
          fen: "5rk1/pp2bp1p/4p3/8/7N/5P2/PP4PP/5RK1 w - - 0 1",
          highlights: ["h4"],
          solutions: ["g3"],
          hint: "Your knight is trapped. Every square it could jump to is guarded or blocked. Give it a bodyguard!",
          explain: "The bishop on e7 attacked your trapped knight. A pawn on g3 guards it, so if the bishop takes, you take back!",
          wrong: {
            "Nf5": "The pawn on e6 would take your knight on f5!",
            "Ng6": "The pawns on f7 and h7 guard g6, so your knight would be captured!"
          }
        },
        {
          id: "u2-l2-02",
          fen: "r3k3/pp3ppp/8/8/1b6/1PN5/P4PPP/R3K3 w - - 0 1",
          highlights: ["c3"],
          solutions: ["Rc1", "Kd2"],
          hint: "Your knight cannot move: it is stuck in front of your king. Can another piece guard it?",
          explain: "The knight was stuck in front of your king. Your rook on c1 or your king on d2 guards it, so a capture is a fair trade.",
          wrong: {
            "Rd1": "The rook on d1 does not guard c3, so the bishop takes your knight for free!",
            "Ke2": "The king on e2 is not next to c3, so the bishop takes your knight for free!"
          }
        },
        {
          id: "u2-l2-03",
          fen: "6k1/pp3pp1/2n4p/6b1/8/8/PPPRPPPP/2K5 w - - 0 1",
          highlights: ["d2"],
          solutions: ["e3"],
          hint: "Your rook cannot move: it is stuck in front of your king. What if you put something in the way of the bishop?",
          explain: "A pawn on e3 blocks the bishop. Your king guards the rook, but a rook (5) for a bishop (3) is a bad deal.",
          wrong: {
            "f4": "The bishop just takes the unguarded pawn on f4 and attacks your rook again!",
            "Kd1": "Your king still guards the rook, but giving a rook (5) for a bishop (3) is a bad deal. Block it!",
            "Kb1": "Now nothing guards your rook, so the bishop takes it for free!"
          }
        },
        {
          id: "u2-l2-04",
          fen: "2b2rk1/pp3pp1/7p/4p3/8/2P3PN/PP3P1P/R5K1 w - - 0 1",
          highlights: ["h3"],
          solutions: ["Kg2"],
          hint: "Your knight on h3 has no safe square. Which piece can stand right next to it?",
          explain: "The bishop on c8 attacked your trapped knight. Your king steps next to it, so if the bishop takes, your king takes back!",
          wrong: {
            "Ng5": "The pawn on h6 would take your knight!",
            "Nf4": "The pawn on e5 would take your knight!",
            "Kh1": "From h1 your king isn't next to h3, so the bishop takes your knight for free!"
          }
        },
        {
          id: "u2-l2-05",
          fen: "5rk1/pp1p1pbp/8/8/8/8/P1P1PPPP/RN4K1 w - - 0 1",
          highlights: ["a1"],
          solutions: ["c3"],
          hint: "Your rook is boxed in and cannot move. Block the bishop's diagonal!",
          explain: "The bishop on g7 attacked your boxed-in rook. A pawn on c3 blocks it, and the knight on b1 guards the pawn.",
          wrong: {
            "Nc3": "The bishop takes your unguarded knight on c3 and attacks your rook again!"
          }
        },
        {
          id: "u2-l2-06",
          fen: "4r1k1/pp1n1pp1/7p/8/8/4BP2/PP4PP/R3K3 w - - 0 1",
          highlights: ["e3"],
          solutions: ["Kf2", "Ke2", "Kd2"],
          hint: "Your bishop cannot move: it is stuck in front of your king. Your king can help!",
          explain: "The rook on e8 attacked your bishop, which is stuck in front of your king. Your king can guard it from d2, e2 or f2, right next to it!",
          wrong: {
            "Rd1": "The rook on d1 does not guard e3, so the black rook takes your bishop for free!",
            "Kf1": "The king on f1 is not next to e3, so the black rook takes your bishop for free!"
          }
        },
        {
          id: "u2-l2-07",
          fen: "5rk1/1p3ppp/2p5/n7/8/3P4/P2B1PPP/5RK1 b - - 0 1",
          highlights: ["a5"],
          solutions: ["Ra8"],
          hint: "Your knight is trapped: every square it could jump to is guarded or blocked. Guard it with your rook!",
          explain: "The bishop on d2 attacked your trapped knight. Your rook on a8 guards it, so a capture is a fair trade.",
          wrong: {
            "Nb3": "The pawn on a2 would take your knight on b3!",
            "Nc4": "The pawn on d3 would take your knight on c4!",
            "b6": "That pawn guards your knight, but then White's rook goes to b1 and wins that pawn. Guard with your rook instead!"
          }
        },
        {
          id: "u2-l2-08",
          fen: "2k5/ppprpppp/8/8/6B1/2N4P/PP3PP1/6K1 b - - 0 1",
          highlights: ["d7"],
          solutions: ["e6"],
          hint: "Your rook cannot move: it is stuck in front of your king. Block the bishop!",
          explain: "A pawn on e6 blocks the bishop. Your king guards the rook, but a rook (5) for a bishop (3) is a bad deal.",
          wrong: {
            "f5": "The bishop just takes the unguarded pawn on f5 and attacks your rook again!",
            "Kd8": "Your king still guards the rook, but giving a rook (5) for a bishop (3) is a bad deal. Block it!",
            "Kb8": "Now nothing guards your rook, so the bishop takes it for free!"
          }
        },
        {
          id: "u2-l2-09",
          fen: "rn4k1/p1p1pppp/8/8/8/8/PP1P1PBP/5RK1 b - - 0 1",
          highlights: ["a8"],
          solutions: ["c6"],
          hint: "Your rook is boxed in and cannot move. Block the bishop's diagonal!",
          explain: "The bishop on g2 attacked your boxed-in rook. A pawn on c6 blocks it, and the knight on b8 guards the pawn.",
          wrong: {
            "Nc6": "The bishop takes your unguarded knight on c6 and attacks your rook again!"
          }
        },
        {
          id: "u2-l2-10",
          fen: "5rk1/p2b1ppp/3p4/8/N7/2P5/1P3PPP/5RK1 w - - 0 1",
          highlights: ["a4"],
          solutions: ["Ra1"],
          hint: "Your knight is trapped: every square it could jump to is guarded or blocked. Guard it with your rook!",
          explain: "The bishop on d7 attacked your trapped knight. Your rook on a1 guards it, so a capture is a fair trade.",
          wrong: {
            "Nb6": "The pawn on a7 would take your knight on b6!",
            "Nc5": "The pawn on d6 would take your knight on c5!",
            "b3": "That pawn guards your knight, but then Black's rook goes to b8 and wins that pawn. Guard with your rook instead!"
          }
        }
      ]
    },
    {
      id: "u2-l3",
      title: "Double Danger",
      prompt: "Two of your pieces are attacked. Find the best move!",
      teach: [
        {
          title: "Two pieces in danger",
          text: "When two pieces are attacked, you usually cannot save both. Save the more valuable one first! Here the rook (5) is worth more than the knight (3).",
          fen: "8/5ppk/7p/3p4/2R1N3/8/5PPP/6K1 w - - 0 1",
          highlights: ["c4", "e4"],
          labels: { c4: "5", e4: "3" },
          arrows: [["c4", "c7"]]
        },
        {
          title: "Take the attacker!",
          text: "Two pieces attacked? First check: can you just capture the attacker? That saves both!",
          fen: "6k1/5pp1/7p/3p4/2R1B3/8/5PPP/6K1 w - - 0 1",
          highlights: ["c4", "e4"],
          labels: { c4: "5", e4: "3" },
          arrows: [["e4", "d5"]]
        }
      ],
      puzzles: [
        {
          id: "u2-l3-01",
          fen: "5rk1/p4ppp/3p4/1p2p3/2R2B2/2P5/P4PPP/6K1 w - - 0 1",
          highlights: ["c4", "f4"],
          solutions: ["Rc6", "Rc7", "Rb4", "Re4"],
          hint: "Two pieces are attacked by pawns. You cannot save both, so save the one worth more points!",
          explain: "Pawns attacked your rook (5) and your bishop (3). You cannot save both, so save the rook, the more valuable piece!",
          wrong: {
            "Rd4": "The pawn on e5 would take your rook on d4!",
            "Bxe5": "Now the b5 pawn takes your rook (5), and you only won a pawn (1). Save the rook first!"
          }
        },
        {
          id: "u2-l3-02",
          fen: "5rk1/pp3pp1/8/1p2p1b1/2R5/8/PP1N1PPP/6K1 w - - 0 1",
          highlights: ["c4", "d2"],
          solutions: ["Rc2"],
          hint: "A pawn attacks your rook and a bishop attacks your knight. Can your rook move AND guard the knight?",
          explain: "Your rook goes to c2: safe, and it guards the knight. If the bishop takes, you take back!",
          wrong: {
            "Rd4": "The pawn on e5 would take your rook on d4!",
            "Nf3": "Your knight is safe and attacks the bishop, but the pawn on b5 takes your rook first!"
          }
        },
        {
          id: "u2-l3-03",
          fen: "5rk1/p4pp1/8/1p5p/2R3n1/4B1P1/PP5P/6K1 w - - 0 1",
          highlights: ["c4", "e3"],
          solutions: ["Re4", "Rc3"],
          hint: "A pawn attacks your rook and a knight attacks your bishop. Move the rook to a square where it also guards the bishop.",
          explain: "Your rook goes to e4 or c3: safe, and it guards the bishop. If the knight takes, you take back!",
          wrong: {
            "Rxg4": "The pawn on h5 guards g4, so you would lose your rook (5) for a knight (3)!",
            "Rc7": "Your rook is safe, but the knight takes your unguarded bishop for free!"
          }
        },
        {
          id: "u2-l3-04",
          fen: "5rk1/pp3ppp/n7/3p4/2R1B3/8/PP3PPP/6K1 w - - 0 1",
          highlights: ["c4", "e4"],
          solutions: ["Bxd5"],
          hint: "One black pawn attacks both your rook and your bishop. Can you remove it?",
          explain: "The pawn on d5 attacked your rook and your bishop. Your bishop takes it and saves both!",
          wrong: {
            "Rc1": "Your rook is safe, but the pawn takes your bishop. Can you take that pawn instead?",
            "Rc2": "Your rook is safe, but the pawn takes your bishop. Can you take that pawn instead?",
            "Rc3": "Your rook is safe, but the pawn takes your bishop. Can you take that pawn instead?",
            "Rd4": "Your rook is safe, but the pawn takes your bishop. Can you take that pawn instead?",
            "Ra4": "Your rook is safe, but the pawn takes your bishop. Can you take that pawn instead?",
            "Bxh7+": "The king on g8 simply takes your bishop on h7!"
          }
        },
        {
          id: "u2-l3-05",
          fen: "3q2k1/pp3pp1/8/4p3/3n4/1Q2P3/PPR2PPP/6K1 w - - 0 1",
          highlights: ["b3", "c2"],
          solutions: ["exd4"],
          hint: "A black knight attacks your queen and your rook. Which of your pieces can capture it?",
          explain: "The knight attacked your queen (9) and rook (5). Your e3 pawn takes it: you win a knight for just a pawn!",
          wrong: {
            "Qc3": "Your queen is safe, but the knight can still take your rook. Your e3 pawn can take the knight!",
            "Qc4": "Your queen is safe, but the knight can still take your rook. Your e3 pawn can take the knight!",
            "Rd2": "Clever, but there's a simpler win: your e3 pawn can just take the knight!"
          }
        },
        {
          id: "u2-l3-06",
          fen: "5rk1/pp3ppp/8/3p4/4n3/2B2P2/PP1R2PP/6K1 w - - 0 1",
          highlights: ["c3", "d2"],
          solutions: ["fxe4"],
          hint: "A black knight attacks your bishop and your rook. Can a pawn take it?",
          explain: "The knight attacked your bishop and rook. Your f3 pawn takes it: you win a knight for just a pawn!",
          wrong: {
            "Rc2": "That keeps your pieces safe, but you can do even better: your pawn can take the knight!",
            "Rd3": "That keeps your pieces safe, but you can do even better: your pawn can take the knight!",
            "Re2": "That keeps your pieces safe, but you can do even better: your pawn can take the knight!",
            "Rd4": "That keeps your pieces safe, but you can do even better: your pawn can take the knight!",
            "Rd1": "That keeps your pieces safe, but you can do even better: your pawn can take the knight!",
            "Rxd5": "That wins a pawn, but your f3 pawn can win a knight for just a pawn!"
          }
        },
        {
          id: "u2-l3-07",
          fen: "5rk1/pp3pp1/4p3/5n2/3R2P1/4B3/PP5P/6K1 w - - 0 1",
          highlights: ["d4", "e3"],
          solutions: ["gxf5"],
          hint: "A black knight attacks your rook and your bishop. Can a pawn take it?",
          explain: "The knight attacked your rook and bishop. Your g4 pawn takes it and saves both!",
          wrong: {
            "Re4": "That keeps your pieces safe, but you can do even better: your pawn can take the knight!",
            "Rd3": "That keeps your pieces safe, but you can do even better: your pawn can take the knight!",
            "Rd7": "Your rook is safe, but the knight takes your unguarded bishop for free!"
          }
        },
        {
          id: "u2-l3-08",
          fen: "6k1/p4ppp/2p5/2r2b2/1P2P3/3P4/P4PPP/5RK1 b - - 0 1",
          highlights: ["c5", "f5"],
          solutions: ["Rc3", "Rb5", "Rc2", "Re5"],
          hint: "Two pieces are attacked by pawns. You cannot save both, so save the one worth more points!",
          explain: "Pawns attacked your rook (5) and your bishop (3). You cannot save both, so save the rook, the more valuable piece!",
          wrong: {
            "Rd5": "The pawn on e4 would take your rook on d5!",
            "Bxe4": "Now the b4 pawn takes your rook (5), and you only won a pawn (1). Save the rook first!"
          }
        },
        {
          id: "u2-l3-09",
          fen: "6k1/pp1n1ppp/8/2r5/1P2P1B1/8/PP3PP1/5RK1 b - - 0 1",
          highlights: ["c5", "d7"],
          solutions: ["Rc7"],
          hint: "A pawn attacks your rook and a bishop attacks your knight. Can your rook move AND guard the knight?",
          explain: "Your rook goes to c7: safe, and it guards the knight. If the bishop takes, you take back!",
          wrong: {
            "Rd5": "The pawn on e4 would take your rook on d5!",
            "Nf6": "Your knight is safe and attacks the bishop, but the pawn on b4 takes your rook first!"
          }
        },
        {
          id: "u2-l3-10",
          fen: "6k1/pp1r2pp/2b2p2/4N3/3P4/8/PP3PPP/5RK1 b - - 0 1",
          highlights: ["c6", "d7"],
          solutions: ["fxe5"],
          hint: "A white knight attacks your bishop and your rook. Can a pawn take it?",
          explain: "The knight attacked your bishop and rook. Your f6 pawn takes it: you win a knight for just a pawn!",
          wrong: {
            "Rc7": "That keeps your pieces safe, but your f6 pawn can take the knight!",
            "Rd6": "That keeps your pieces safe, but your f6 pawn can take the knight!",
            "Re7": "That keeps your pieces safe, but your f6 pawn can take the knight!",
            "Rd5": "That keeps your pieces safe, but your f6 pawn can take the knight!",
            "Rd8": "That keeps your pieces safe, but your f6 pawn can take the knight!",
            "Rxd4": "That wins a pawn, but your f6 pawn can take the knight instead!"
          }
        }
      ]
    },
    { id: "u2-review", title: "Unit Challenge", review: true }
  ]
};
