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
          text: "Before every move, ask: is any of my pieces attacked? Here a black pawn attacks your knight. Move it to a square nobody can capture on!",
          fen: "4k3/p4ppp/3p4/1p6/N7/8/1P3PPP/4K3 w - - 0 1",
          highlights: ["a4"],
          labels: { a4: "3", b5: "1" },
          arrows: [["a4", "c3"]]
        },
        {
          title: "Cheaper attacker = run!",
          text: "A piece attacked by a cheaper piece must move, even if it is guarded. Here the knight (3 points) can take your rook (5 points)!",
          fen: "4k3/8/8/8/3n4/8/2R5/4K3 w - - 0 1",
          highlights: ["c2"],
          labels: { c2: "5", d4: "3" },
          arrows: [["c2", "a2"]]
        }
      ],
      puzzles: [
        {
          id: "u2-l1-01",
          fen: "6k1/pp3p1p/2p5/3p4/4B3/8/PP3PPP/6K1 w - - 0 1",
          solutions: ["Bf5", "Bc2", "Bb1", "Bd3", "Bf3"],
          hint: "Look at your bishop. Who is attacking it?",
          explain: "The pawn on d5 was attacking your bishop. Any square that no black piece can reach keeps your 3 points safe!",
          wrong: {
            "Bxd5": "The pawn on d5 is guarded by the pawn on c6. You would lose your bishop (3) for just a pawn (1)!",
            "Bg6": "Both the f7 pawn and the h7 pawn guard g6, so your bishop would be captured there!",
            "Bxh7+": "The king on g8 can simply take your bishop on h7!"
          }
        },
        {
          id: "u2-l1-02",
          fen: "4k3/p4ppp/3p4/1p6/N7/8/1P3PPP/4K3 w - - 0 1",
          solutions: ["Nc3"],
          hint: "The black pawn on b5 attacks your knight. Find a square where nothing can take it.",
          explain: "Nc3 saves the knight. The other squares were guarded by black pawns!",
          wrong: {
            "Nb6": "The pawn on a7 would just take your knight on b6!",
            "Nc5": "The pawn on d6 would just take your knight on c5!"
          }
        },
        {
          id: "u2-l1-03",
          fen: "4kb2/pp2p3/6p1/4p2N/8/3P4/PPP2PPP/4K3 w - - 0 1",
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
          solutions: ["Bg3"],
          hint: "A pawn attacks your bishop. It cannot take the pawn safely. Where can it go?",
          explain: "The pawn on g5 attacked your bishop. On g3 it is safe, and your pawns guard it too!",
          wrong: {
            "Bxg5": "The pawn on h6 guards g5, so you would lose your bishop (3) for a pawn (1)!"
          }
        },
        {
          id: "u2-l1-06",
          fen: "r1bq1rk1/pp2bppp/2n1pn2/3pQ3/3P4/2NBPN2/PP3PPP/R1B2RK1 w - - 0 1",
          solutions: ["Qg3", "Qf4", "Qg5"],
          hint: "Your queen is attacked by a cheaper piece. Which black piece is it?",
          explain: "The knight on c6 attacked your queen (9 points)! Qg3, Qf4 and Qg5 are all safe squares.",
          wrong: {
            "Qxd5": "The pawn on d5 is guarded by three black pieces. You would lose your queen!",
            "Qd6": "The bishop on e7 would take your queen on d6!"
          }
        },
        {
          id: "u2-l1-07",
          fen: "r1bq1rk1/pp2bppp/2n1pn2/3p3R/3P4/2NBPN2/PP3PPP/R1BQ2K1 w - - 0 1",
          solutions: ["Rh4", "Rh3", "Rg5"],
          hint: "Look at your rook on h5. Which black piece attacks it?",
          explain: "The knight on f6 attacked your rook. Rh4, Rh3 and Rg5 are all safe squares.",
          wrong: {
            "Rxh7": "The pawn on h7 is guarded by the king and the knight. You would lose your rook!",
            "Re5": "The knight on c6 attacks e5 and would take your rook!"
          }
        },
        {
          id: "u2-l1-08",
          fen: "4k3/1p3ppp/8/n7/1P6/3P4/P4PPP/4K3 b - - 0 1",
          solutions: ["Nc6"],
          hint: "The white pawn on b4 attacks your knight. Which square is safe?",
          explain: "Nc6 is safe, so your knight lives to fight another day! White pawns guard b3 and c4.",
          wrong: {
            "Nb3": "The pawn on a2 would take your knight on b3!",
            "Nc4": "The pawn on d3 would take your knight on c4!"
          }
        },
        {
          id: "u2-l1-09",
          fen: "r1b1kb1r/pp3ppp/1qn1pn2/8/N2P4/2P1BN2/PP2BPPP/R2QK2R b - - 0 1",
          solutions: ["Qc7", "Qd8", "Qa5"],
          hint: "Your queen on b6 is attacked. Look at the white knight!",
          explain: "The knight on a4 attacked your queen (9 points). Qc7, Qd8 and Qa5 are safe squares.",
          wrong: {
            "Qxb2": "The knight on a4 guards b2, so it would take your queen!",
            "Qb5": "The bishop on e2 attacks b5 and would take your queen!",
            "Qxd4": "The pawn on c3 guards d4 and would take your queen!"
          }
        },
        {
          id: "u2-l1-10",
          fen: "r1bq1rk1/pp3ppp/2n1p3/2b5/1P6/P1N5/3PBPPP/R1BQ1RK1 b - - 0 1",
          solutions: ["Bd4", "Bb6", "Be7", "Bd6"],
          hint: "A white pawn attacks your bishop. Which squares are safe?",
          explain: "The pawn on b4 attacked your bishop. Bd4, Bb6, Be7 and Bd6 all keep it safe.",
          wrong: {
            "Bxb4": "The pawn on a3 guards b4. You would lose your bishop (3) for a pawn (1)!",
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
          text: "If a piece cannot run away, guard it with another piece. Then if the enemy captures, you capture back and the trade is fair!",
          fen: "4k3/8/8/8/1b6/2N5/8/R3K3 w - - 0 1",
          highlights: ["c3"],
          labels: { c3: "3", b4: "3" },
          arrows: [["a1", "c1"]]
        },
        {
          title: "Block the attack",
          text: "You can also put a piece in the way. Here the bishop attacks your rook, so a pawn steps in front to block it.",
          fen: "4k3/6b1/8/8/8/8/P1P1PPPP/RN2K3 w - - 0 1",
          highlights: ["a1"],
          labels: { a1: "5", g7: "3" },
          arrows: [["c2", "c3"]]
        }
      ],
      puzzles: [
        {
          id: "u2-l2-01",
          fen: "5rk1/pp2bp1p/4p3/8/7N/5P2/PP4PP/5RK1 w - - 0 1",
          solutions: ["g3"],
          hint: "Your knight is trapped. Every square it could go to is guarded or blocked. Give it a bodyguard!",
          explain: "The bishop on e7 attacked your trapped knight. The pawn move g3 guards it, so if the bishop takes, you take back!",
          wrong: {
            "Nf5": "The pawn on e6 would take your knight on f5!",
            "Ng6": "The pawns on f7 and h7 guard g6, so your knight would be captured!"
          }
        },
        {
          id: "u2-l2-02",
          fen: "r3k3/pp3ppp/8/8/1b6/1PN5/P4PPP/R3K3 w - - 0 1",
          solutions: ["Rc1", "Kd2"],
          hint: "Your knight cannot move: it is stuck in front of your king. Can another piece guard it?",
          explain: "The bishop on b4 attacked your knight, but the knight was stuck in front of your king. Rc1 or Kd2 guards it, so a capture is just a fair trade.",
          wrong: {
            "Rd1": "The rook on d1 does not guard c3, so the bishop takes your knight for free!",
            "Ke2": "The king on e2 is not next to c3, so the bishop still takes your knight for free!"
          }
        },
        {
          id: "u2-l2-03",
          fen: "6k1/pp3pp1/2n4p/6b1/8/8/PPPRPPPP/2K5 w - - 0 1",
          solutions: ["e3"],
          hint: "Your rook cannot move: it is stuck in front of your king. What if you put something in the way of the bishop?",
          explain: "The bishop on g5 attacked your rook (5 points), which was stuck in front of your king. The pawn on e3 blocks the attack, and the f2 pawn guards it!",
          wrong: {
            "f4": "The bishop just takes the unguarded pawn on f4 and attacks your rook again!"
          }
        },
        {
          id: "u2-l2-04",
          fen: "r5k1/pp3ppp/8/2b5/8/3PNP2/PP4PP/R5K1 w - - 0 1",
          solutions: ["Kf2", "Re1"],
          hint: "Your knight is stuck in front of your king. Which of your pieces can guard it?",
          explain: "The bishop on c5 attacked your knight, which was stuck in front of your king. Re1 or Kf2 guards it.",
          wrong: {
            "d4": "The bishop simply takes the pawn on d4 and attacks your knight again!",
            "Kf1": "The king on f1 is not next to e3, so the bishop takes your knight for free!"
          }
        },
        {
          id: "u2-l2-05",
          fen: "5rk1/pp1p1pbp/8/8/8/8/P1P1PPPP/RN4K1 w - - 0 1",
          solutions: ["c3"],
          hint: "Your rook is boxed in and cannot move. Block the bishop's diagonal!",
          explain: "The bishop on g7 attacked your boxed-in rook. The pawn on c3 blocks it, and the knight on b1 guards the pawn.",
          wrong: {
            "Nc3": "The bishop takes your unguarded knight on c3 and attacks your rook again!"
          }
        },
        {
          id: "u2-l2-06",
          fen: "4r1k1/pp1n1pp1/7p/8/8/4BP2/PP4PP/R3K3 w - - 0 1",
          solutions: ["Kf2", "Ke2", "Kd2"],
          hint: "Your bishop cannot move: it is stuck in front of your king. Your king can help!",
          explain: "The rook on e8 attacked your bishop, which was stuck in front of your king. Your king can guard it from d2 or f2, or step in the way on e2.",
          wrong: {
            "Rd1": "The rook on d1 does not guard e3, so the black rook takes your bishop for free!",
            "Kf1": "The king on f1 is not next to e3, so the black rook takes your bishop for free!"
          }
        },
        {
          id: "u2-l2-07",
          fen: "5rk1/1p3ppp/2p5/n7/8/3P4/P2B1PPP/5RK1 b - - 0 1",
          solutions: ["Ra8"],
          hint: "Your knight is trapped: every square it could go to is guarded or blocked. Guard it with your rook!",
          explain: "The bishop on d2 attacked your trapped knight. Ra8 guards it, so a capture is a fair trade.",
          wrong: {
            "Nb3": "The pawn on a2 would take your knight on b3!",
            "Nc4": "The pawn on d3 would take your knight on c4!"
          }
        },
        {
          id: "u2-l2-08",
          fen: "2k5/ppprpppp/8/8/6B1/2N4P/PP3PP1/6K1 b - - 0 1",
          solutions: ["e6"],
          hint: "Your rook cannot move: it is stuck in front of your king. Block the bishop!",
          explain: "The bishop on g4 attacked your rook (5 points), which was stuck in front of your king. The pawn on e6 blocks it, and the f7 pawn guards it.",
          wrong: {
            "f5": "The bishop just takes the unguarded pawn on f5 and attacks your rook again!"
          }
        },
        {
          id: "u2-l2-09",
          fen: "rn4k1/p1p1pppp/8/8/8/8/PP1P1PBP/5RK1 b - - 0 1",
          solutions: ["c6"],
          hint: "Your rook is boxed in and cannot move. Block the bishop's diagonal!",
          explain: "The bishop on g2 attacked your boxed-in rook. The pawn on c6 blocks it, and the knight on b8 guards the pawn.",
          wrong: {
            "Nc6": "The bishop takes your unguarded knight on c6 and attacks your rook again!"
          }
        },
        {
          id: "u2-l2-10",
          fen: "5rk1/p2b1ppp/3p4/8/N7/2P5/1P3PPP/5RK1 w - - 0 1",
          solutions: ["Ra1"],
          hint: "Your knight is trapped: every square it could go to is guarded or blocked. Guard it with your rook!",
          explain: "The bishop on d7 attacked your trapped knight. Ra1 guards it, so a capture is a fair trade.",
          wrong: {
            "Nb6": "The pawn on a7 would take your knight on b6!",
            "Nc5": "The pawn on d6 would take your knight on c5!"
          }
        }
      ]
    },
    {
      id: "u2-l3",
      title: "Save the Big One",
      prompt: "Two of your pieces are attacked. Save the more valuable one!",
      teach: [
        {
          title: "Two pieces in danger",
          text: "When two pieces are attacked, save the more valuable one first. Or look for a move that saves both!",
          fen: "6k1/8/8/3p4/2R1N3/8/8/6K1 w - - 0 1",
          highlights: ["c4", "e4"],
          labels: { c4: "5", e4: "3" },
          arrows: [["c4", "a4"]]
        }
      ],
      puzzles: [
        {
          id: "u2-l3-01",
          fen: "5rk1/pp3ppp/n7/3p4/2R1B3/8/PP3PPP/6K1 w - - 0 1",
          prompt: "Two of your pieces are attacked. Find the best move!",
          solutions: ["Bxd5"],
          hint: "One black pawn attacks both your rook and your bishop. Can you remove it?",
          explain: "The pawn on d5 attacked your rook and your bishop. Bxd5 takes it and saves both!",
          wrong: {
            "Bxh7+": "The king on g8 simply takes your bishop on h7!"
          }
        },
        {
          id: "u2-l3-02",
          fen: "5rk1/pp3pp1/8/1p2p1b1/2R5/8/PP1N1PPP/6K1 w - - 0 1",
          solutions: ["Rc2"],
          hint: "A pawn attacks your rook and a bishop attacks your knight. Can your rook move AND guard the knight?",
          explain: "The b5 pawn attacked your rook and the bishop attacked your knight. Rc2 saves the rook and guards the knight, so you save both!",
          wrong: {
            "Rd4": "The pawn on e5 would take your rook on d4!",
            "Nf3": "Your knight is safe and attacks the bishop, but the pawn on b5 takes your rook first!"
          }
        },
        {
          id: "u2-l3-03",
          fen: "3q2k1/pp3pp1/8/4p3/3n4/1Q2P3/PPR2PPP/6K1 w - - 0 1",
          prompt: "Two of your pieces are attacked. Find the best move!",
          solutions: ["exd4"],
          hint: "A black knight attacks your queen and your rook. Which of your pieces can capture it?",
          explain: "The knight on d4 attacked your queen (9) and your rook (5). The pawn on e3 takes the knight and saves both!",
          wrong: {
            "Rd2": "Your rook runs away, but the knight takes your queen!"
          }
        },
        {
          id: "u2-l3-04",
          fen: "5rk1/p4pp1/8/1p5p/2R3n1/4B3/PP4PP/6K1 w - - 0 1",
          solutions: ["Re4", "Rc3"],
          hint: "A pawn attacks your rook and a knight attacks your bishop. Move the rook to a square where it also guards the bishop.",
          explain: "The b5 pawn attacked your rook and the knight attacked your bishop. Re4 or Rc3 saves the rook and guards the bishop!",
          wrong: {
            "Rxg4": "The pawn on h5 guards g4, so you would lose your rook (5) for a knight (3)!",
            "Rc7": "Your rook is safe, but the knight takes your unguarded bishop for free!"
          }
        },
        {
          id: "u2-l3-05",
          fen: "5rk1/pp3ppp/8/3p4/4n3/2B2P2/PP1R2PP/6K1 w - - 0 1",
          prompt: "Two of your pieces are attacked. Find the best move!",
          solutions: ["fxe4"],
          hint: "A black knight attacks your bishop and your rook. Can a pawn take it?",
          explain: "The knight on e4 attacked your bishop and your rook. The pawn on f3 takes it, and you win a whole knight!",
          wrong: {
            "Rxd5": "That wins a pawn, but the knight then takes your bishop. Look for a move that wins the knight!"
          }
        },
        {
          id: "u2-l3-06",
          fen: "5rk1/pp3pp1/4p3/5n2/3R2P1/4B3/PP5P/6K1 w - - 0 1",
          prompt: "Two of your pieces are attacked. Find the best move!",
          solutions: ["gxf5"],
          hint: "A black knight attacks your rook and your bishop. Can a pawn take it?",
          explain: "The knight on f5 attacked your rook and your bishop. The pawn on g4 takes it and saves both!",
          wrong: {
            "Rd7": "Your rook is safe, but the knight takes your unguarded bishop for free!"
          }
        },
        {
          id: "u2-l3-07",
          fen: "5rk1/p4ppp/3p4/1p2p3/2R2B2/2P5/P4PPP/6K1 w - - 0 1",
          solutions: ["Rc6", "Rc7", "Rb4", "Re4"],
          hint: "Two pieces are attacked by pawns. You cannot save both, so save the one worth more points!",
          explain: "Pawns attacked your rook (5) and your bishop (3). You cannot save both, so you save the rook, the more valuable piece!",
          wrong: {
            "Rd4": "The pawn on e5 would take your rook on d4!",
            "Bxe5": "The pawn on d6 takes your bishop, and your rook is still attacked by the b5 pawn!"
          }
        },
        {
          id: "u2-l3-08",
          fen: "6k1/pp1r2pp/2b2p2/4N3/3P4/8/PP3PPP/5RK1 b - - 0 1",
          prompt: "Two of your pieces are attacked. Find the best move!",
          solutions: ["fxe5"],
          hint: "A white knight attacks your bishop and your rook. Can a pawn take it?",
          explain: "The knight on e5 attacked your bishop and your rook. The pawn on f6 takes it, and you win a whole knight!",
          wrong: {
            "Rxd4": "That wins a pawn, but there is something better: the pawn on f6 can take the knight!"
          }
        },
        {
          id: "u2-l3-09",
          fen: "6k1/pp1n1ppp/8/2r5/1P2P1B1/8/PP3PP1/5RK1 b - - 0 1",
          solutions: ["Rc7"],
          hint: "A pawn attacks your rook and a bishop attacks your knight. Can your rook move AND guard the knight?",
          explain: "The b4 pawn attacked your rook and the bishop attacked your knight. Rc7 saves the rook and guards the knight, so you save both!",
          wrong: {
            "Rd5": "The pawn on e4 would take your rook on d5!",
            "Nf6": "Your knight is safe and attacks the bishop, but the pawn on b4 takes your rook first!"
          }
        },
        {
          id: "u2-l3-10",
          fen: "6k1/p4ppp/2p5/2r2b2/1P2P3/3P4/P4PPP/5RK1 b - - 0 1",
          solutions: ["Rc3", "Rb5", "Rc2", "Re5"],
          hint: "Two pieces are attacked by pawns. You cannot save both, so save the one worth more points!",
          explain: "Pawns attacked your rook (5) and your bishop (3). You cannot save both, so you save the rook, the more valuable piece!",
          wrong: {
            "Rd5": "The pawn on e4 would take your rook on d5!",
            "Bxe4": "The pawn on d3 takes your bishop, and your rook is still attacked by the b4 pawn!"
          }
        }
      ]
    },
    { id: "u2-review", title: "Unit Challenge", review: true }
  ]
};
