export default {
  "id": "u3",
  "title": "Checkmate in One",
  "subtitle": "Trap the king with a single move",
  "color": "#ff9600",
  "lessons": [
    {
      "id": "u3-l1",
      "title": "Queen Mates",
      "prompt": "Find checkmate in one move!",
      "wrongFallback": "That isn't checkmate. Find a check with no escape.",
      "teach": [
        {
          "title": "What is checkmate?",
          "text": "Checkmate needs three things: the king is in check, it has no safe square to run to, and nothing can block or capture the attacker.",
          "fen": "k7/1Q6/2K5/8/8/8/8/8 b - - 0 1",
          "highlights": [
            "a8"
          ],
          "arrows": [
            [
              "b7",
              "a8",
              "red"
            ]
          ],
          "labels": {
            "a7": "x",
            "b8": "x"
          }
        },
        {
          "title": "Queen and king team up",
          "text": "Put the queen right next to the enemy king, with your own king guarding her. The king can't take her, and she covers every escape square!",
          "fen": "4k3/8/4K3/8/7Q/8/8/8 w - - 0 1",
          "highlights": [
            "e7"
          ],
          "arrows": [
            [
              "h4",
              "e7"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u3-l1-01",
          "fen": "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1",
          "solutions": [
            "Qg7#"
          ],
          "hint": "Put the queen right next to the king, where your own king guards her.",
          "explain": "Your queen moves to g7 with check. Your king guards her, and she covers every escape square. Checkmate!",
          "wrong": {
            "Qg8+": "Check, but nothing guards g8, so the king just takes the queen.",
            "Qh2+": "Check, but the king slips away to g8."
          }
        },
        {
          "id": "u3-l1-02",
          "fen": "6k1/8/6K1/8/8/Q7/8/8 w - - 0 1",
          "solutions": [
            "Qa8#"
          ],
          "hint": "Your king already covers the squares on the 7th row. Check along the 8th row.",
          "explain": "Your queen checks along the whole 8th row. Your king covers f7, g7 and h7, so the king is stuck. Checkmate!",
          "wrong": {
            "Qf8+": "Nothing guards f8, so the king just takes the queen.",
            "Qb3+": "Check, but the king can step to f8 or h8."
          }
        },
        {
          "id": "u3-l1-03",
          "fen": "5r1k/ppp2p1p/7B/8/8/6Q1/8/6K1 w - - 0 1",
          "solutions": [
            "Qg7#"
          ],
          "hint": "Which square next to the king is guarded by your bishop?",
          "explain": "Your queen goes to g7 and your bishop on h6 guards her. Black's own pieces block f8, f7 and h7. Checkmate!",
          "wrong": {
            "Qg8+": "Black simply takes the queen with the rook or the king.",
            "Bg7+": "Check, but the king escapes to g8."
          }
        },
        {
          "id": "u3-l1-04",
          "fen": "8/8/8/5K1k/8/8/8/1Q6 w - - 0 1",
          "solutions": [
            "Qh1#"
          ],
          "hint": "Your king already guards g4, g5 and g6. Which check stops the king going up or down?",
          "explain": "Your queen checks along the h-file. Your king guards g4, g5 and g6, so there is no escape. Checkmate!",
          "wrong": {
            "Qd1+": "Check, but the king can step to h4 or h6."
          }
        },
        {
          "id": "u3-l1-05",
          "fen": "3k4/8/4K3/8/Q7/8/8/8 w - - 0 1",
          "solutions": [
            "Qd7#"
          ],
          "hint": "Put the queen next to the king, on a square your king guards.",
          "explain": "Your queen on d7 is guarded by your king, and she covers c8, e8, c7 and e7. Checkmate!",
          "wrong": {
            "Qa8+": "Check, but the king escapes to c7.",
            "Qe8+": "Nothing guards e8, so the king takes the queen."
          }
        },
        {
          "id": "u3-l1-06",
          "fen": "6kr/6pp/4P3/8/8/8/5Q2/6K1 w - - 0 1",
          "solutions": [
            "Qf7#"
          ],
          "hint": "Your pawn on e6 guards a very important square.",
          "explain": "Your pawn guards the queen on f7. She covers f8, and Black's own rook and pawns block the rest. Checkmate!",
          "wrong": {
            "Qf8+": "The king simply takes the queen on f8."
          }
        },
        {
          "id": "u3-l1-07",
          "fen": "5rk1/5ppp/8/7Q/8/3B4/8/6K1 w - - 0 1",
          "solutions": [
            "Qxh7#"
          ],
          "hint": "Your bishop on d3 points right at the h7 pawn.",
          "explain": "Your queen takes h7 and your bishop guards her, so the king can't take back. Checkmate!",
          "wrong": {
            "Qxf7+": "Nothing guards the queen on f7, so Black takes her.",
            "Bxh7+": "Check, but the king escapes to h8."
          }
        },
        {
          "id": "u3-l1-08",
          "fen": "8/8/8/6q1/8/5k2/8/7K b - - 0 1",
          "solutions": [
            "Qg2#"
          ],
          "hint": "Find the square where your queen checks and your own king guards her.",
          "explain": "Your queen goes to g2 with check. Your king on f3 guards her, so White's king can't take her. Checkmate!",
          "wrong": {
            "Qg1+": "Check, but nothing guards g1, so the king takes the queen.",
            "Qh4+": "Check, but the white king steps away to g1."
          }
        },
        {
          "id": "u3-l1-09",
          "fen": "6k1/pb3p1p/8/6q1/8/8/5PPP/R5K1 b - - 0 1",
          "solutions": [
            "Qxg2#"
          ],
          "hint": "Your bishop on b7 looks down the long diagonal at White's king.",
          "explain": "Your queen takes g2 and the bishop guards her. The pawns on f2 and h2 block the other squares. Checkmate!",
          "wrong": {
            "Qc1+": "Check, but the rook on a1 takes the queen."
          }
        },
        {
          "id": "u3-l1-10",
          "fen": "1q6/8/8/8/8/2k5/P7/K7 b - - 0 1",
          "solutions": [
            "Qb2#"
          ],
          "hint": "Your king on c3 is close to the white king. Find the queen move it protects.",
          "explain": "Your queen goes to b2 and your king guards her. The pawn on a2 blocks the last square. Checkmate!",
          "wrong": {
            "Qb1+": "Check, but nothing guards b1, so the king takes the queen."
          }
        }
      ]
    },
    {
      "id": "u3-l2",
      "title": "Back-Rank Mates",
      "prompt": "Find checkmate in one move!",
      "wrongFallback": "That isn't checkmate. Find a check with no escape.",
      "teach": [
        {
          "title": "The back-rank mate",
          "text": "A king hiding behind its own pawns has no way out. A rook or queen that checks it on the back row is checkmate, if nothing can block it or take it.",
          "fen": "6k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1",
          "highlights": [
            "f7",
            "g7",
            "h7"
          ],
          "arrows": [
            [
              "d1",
              "d8"
            ]
          ]
        },
        {
          "title": "Make some luft!",
          "text": "Luft = an air hole for your king. In your games, push one pawn in front of your castled king one step. Then a back-row check isn't mate!",
          "fen": "6k1/5pp1/7p/8/8/8/8/3R2K1 w - - 0 1",
          "highlights": [
            "h7"
          ],
          "arrows": [
            [
              "d1",
              "d8",
              "red"
            ],
            [
              "g8",
              "h7"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u3-l2-01",
          "fen": "1k6/ppp5/8/8/8/8/5PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rd8#"
          ],
          "hint": "The black king is stuck behind its own pawns. Which rook move checks it?",
          "explain": "Your rook checks on d8. The pawns on a7, b7 and c7 block the king's escape. Back-rank checkmate!",
          "wrong": {
            "Rd7": "That attacks the c7 pawn, but it is not check."
          }
        },
        {
          "id": "u3-l2-02",
          "fen": "1n4k1/5ppp/p7/8/8/8/PP3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rd8#"
          ],
          "hint": "Can the knight on b8 help its king at all?",
          "explain": "Rook to d8 is check. The knight on b8 can't take the rook or block on e8 or f8. Checkmate!",
          "wrong": {
            "Rd7": "The knight on b8 can take a rook on d7."
          }
        },
        {
          "id": "u3-l2-03",
          "fen": "7k/p5pp/1p6/8/8/2Q5/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Qc8#"
          ],
          "hint": "The queen can check along the back row from far away.",
          "explain": "Your queen checks along the 8th row. The pawns on g7 and h7 block the king. Nothing can block. Checkmate!",
          "wrong": {
            "Qxg7+": "The king takes the queen on g7."
          }
        },
        {
          "id": "u3-l2-04",
          "fen": "3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rxd8#"
          ],
          "hint": "Look at Black's rook on d8. Is anything protecting it?",
          "explain": "Your rook takes on d8 with check. Nothing guards d8 and the pawns trap the king. Checkmate!",
          "wrong": {
            "Rd7": "The black rook on d8 can take your rook on d7."
          }
        },
        {
          "id": "u3-l2-05",
          "fen": "6k1/3r1ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
          "solutions": [
            "Re8#"
          ],
          "hint": "Black's rook on d7 looks busy. Can it get to e8 or f8?",
          "explain": "Rook to e8 is check. The rook on d7 can't take it or block on f8. Checkmate!",
          "wrong": {
            "Re7": "The rook on d7 takes your rook on e7."
          }
        },
        {
          "id": "u3-l2-06",
          "fen": "6k1/5pp1/7p/8/8/8/2B2PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rd8#"
          ],
          "hint": "Black made an escape hole on h7. Is that square really safe?",
          "explain": "Rook to d8 is check. The escape hole on h7 is guarded by your bishop. Checkmate!",
          "wrong": {
            "Bh7+": "Check, but the king takes your bishop or steps to f8 or h8."
          }
        },
        {
          "id": "u3-l2-07",
          "fen": "1r4k1/5ppp/8/8/8/1Q6/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Qxb8#"
          ],
          "hint": "Is Black's rook on b8 protected by anything?",
          "explain": "Your queen takes b8 with check. Nothing guards it and the pawns trap the king. Checkmate!",
          "wrong": {
            "Qxf7+": "Check, but the king takes the queen or steps to h8."
          }
        },
        {
          "id": "u3-l2-08",
          "fen": "3r2k1/2b2ppp/8/8/8/7P/5PP1/6K1 b - - 0 1",
          "solutions": [
            "Rd1#"
          ],
          "hint": "White made an escape hole on h2. Does your bishop watch it?",
          "explain": "Your rook checks on d1. Your bishop guards the escape hole on h2. Checkmate!",
          "wrong": {
            "Bh2+": "Check, but the king takes your bishop or steps to f1 or h1."
          }
        },
        {
          "id": "u3-l2-09",
          "fen": "4r1k1/5ppp/8/8/8/1N6/6PP/7K b - - 0 1",
          "solutions": [
            "Re1#"
          ],
          "hint": "White's king has no escape hole. Where can the knight on b3 go?",
          "explain": "Your rook checks on e1. The pawns block the king and the knight can't reach e1, f1 or g1. Checkmate!",
          "wrong": {
            "Re2": "That attacks the g2 pawn, but it is not check."
          }
        },
        {
          "id": "u3-l2-10",
          "fen": "6k1/5ppp/8/q7/8/8/5PPP/R5K1 b - - 0 1",
          "solutions": [
            "Qxa1#"
          ],
          "hint": "Is White's rook on a1 protected?",
          "explain": "Your queen takes the rook with check. The pawns trap the king and nothing can take her. Checkmate!",
          "wrong": {
            "Qe1+": "Check, but the rook on a1 takes the queen."
          }
        }
      ]
    },
    {
      "id": "u3-l3",
      "title": "Mate Mix",
      "prompt": "Find checkmate in one move!",
      "wrongFallback": "That isn't checkmate. Find a check with no escape.",
      "teach": [
        {
          "title": "Check every check",
          "text": "Before you move, look at every check. Rook to h1? The king hops to g8. Rook to a8? No squares left. Checkmate!",
          "fen": "7k/8/6K1/8/8/8/8/R7 w - - 0 1",
          "highlights": [
            "g7",
            "h7",
            "g8"
          ],
          "arrows": [
            [
              "a1",
              "a8"
            ],
            [
              "a1",
              "h1",
              "red"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u3-l3-01",
          "fen": "8/8/8/8/k1K5/8/8/7R w - - 0 1",
          "solutions": [
            "Ra1#"
          ],
          "hint": "The black king is on the edge. Your king takes away its side squares. Where should the rook check from?",
          "explain": "Your rook checks on a1. Your king covers b3, b4 and b5, so the king can't escape. Checkmate!",
          "wrong": {
            "Rh4": "Your own king on c4 blocks the rook, so that is not check."
          }
        },
        {
          "id": "u3-l3-02",
          "fen": "7k/R7/8/8/8/8/8/1R4K1 w - - 0 1",
          "solutions": [
            "Rb8#"
          ],
          "hint": "Use two rooks like a ladder. One rook holds the 7th row.",
          "explain": "Rook to b8 checks on the 8th row, and the rook on a7 covers the 7th row. No squares left. Checkmate!",
          "wrong": {
            "Ra8+": "Check, but the king runs to g7 or h7.",
            "Rh7+": "The king takes the rook on h7, or steps to g8."
          }
        },
        {
          "id": "u3-l3-03",
          "fen": "6rk/pp4pp/8/4N3/8/8/8/6K1 w - - 0 1",
          "solutions": [
            "Nf7#"
          ],
          "hint": "The king is smothered by its own pieces. Which knight jump attacks h8?",
          "explain": "Your knight jumps to f7 with check. Black's own rook and pawns fill every square. A smothered mate!",
          "wrong": {
            "Ng6+": "Check, but the pawn on h7 takes the knight."
          }
        },
        {
          "id": "u3-l3-04",
          "fen": "k7/p7/4N3/8/8/8/8/1R4K1 w - - 0 1",
          "solutions": [
            "Nc7#"
          ],
          "hint": "Your rook guards the b-file. Which knight jump attacks a8?",
          "explain": "Your knight jumps to c7 with check. The pawn blocks a7 and your rook covers b7 and b8. Checkmate!",
          "wrong": {
            "Rb8+": "The king simply takes the rook on b8."
          }
        },
        {
          "id": "u3-l3-05",
          "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
          "solutions": [
            "Qxf7#"
          ],
          "hint": "Your queen and bishop both aim at f7, Black's weakest square.",
          "explain": "Your queen takes f7 and the bishop guards her. The king has no safe square. Checkmate! Watch for this trick in your games!",
          "wrong": {
            "Bxf7+": "Check, but the king escapes to e7.",
            "Qxe5+": "Check, but Black can block or take back."
          }
        },
        {
          "id": "u3-l3-06",
          "fen": "5rk1/7p/5P1Q/8/8/8/8/6K1 w - - 0 1",
          "solutions": [
            "Qg7#"
          ],
          "hint": "Your pawn on f6 guards the g7 square.",
          "explain": "The f6 pawn guards your queen on g7. She covers f7 and h8, and Black's rook and pawn block the rest. Checkmate!",
          "wrong": {
            "Qg6+": "The pawn on h7 takes the queen.",
            "Qxf8+": "Check, but nothing guards f8, so the king takes your queen.",
            "Qxh7+": "Check, but nothing guards h7, so the king takes your queen.",
            "Qg5+": "Check, but the king steps to h8 or f7."
          }
        },
        {
          "id": "u3-l3-07",
          "fen": "7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1",
          "solutions": [
            "Rh7#"
          ],
          "hint": "Your knight guards two squares next to the king. Can your rook use that?",
          "explain": "Your rook checks on h7 and the knight guards it. The knight covers g8 and the rook covers g7. Checkmate!",
          "wrong": {
            "Rb8+": "Check, but the king escapes to g7."
          }
        },
        {
          "id": "u3-l3-08",
          "fen": "6k1/5ppp/8/8/6nq/8/5PP1/5RK1 b - - 0 1",
          "solutions": [
            "Qh2#"
          ],
          "hint": "Your knight on g4 guards a square next to the white king.",
          "explain": "Your queen goes to h2 and the knight guards her. White's own rook and pawns block every escape. Checkmate!",
          "wrong": {
            "Qh1+": "Nothing guards h1, so the king takes the queen.",
            "Qxf2+": "Check, but the rook on f1 takes the queen."
          }
        },
        {
          "id": "u3-l3-09",
          "fen": "1r6/8/3k4/8/8/8/r7/7K b - - 0 1",
          "solutions": [
            "Rb1#"
          ],
          "hint": "One rook already holds the 2nd row. Use the other on the 1st row.",
          "explain": "Rook to b1 checks on the 1st row, and the rook on a2 covers the 2nd row. Checkmate!",
          "wrong": {
            "Rh8+": "Check, but the king steps to g1.",
            "Ra1+": "Check, but the king escapes to g2 or h2."
          }
        },
        {
          "id": "u3-l3-10",
          "fen": "3q2k1/pp3ppp/8/8/4n3/8/PPP2P2/R3KBN1 b - - 0 1",
          "solutions": [
            "Qd2#"
          ],
          "hint": "Check every check! Which square near White's king does your knight guard?",
          "explain": "Your queen goes to d2 and the knight guards her. White's own pieces block f1 and f2. Checkmate!",
          "wrong": {
            "Qd1+": "Check, but the rook or the king takes the queen.",
            "Qa5+": "Check, but White can block or step away."
          }
        }
      ]
    },
    {
      "id": "u3-review",
      "title": "Unit Challenge",
      "review": true
    }
  ]
};
