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
      "teach": [
        {
          "title": "What is checkmate?",
          "text": "Checkmate needs three things: the king is in check, it has no safe square to run to, and you cannot block or capture the checking piece.",
          "fen": "7k/6Q1/5K2/8/8/8/8/8 b - - 0 1",
          "highlights": [
            "h8"
          ],
          "arrows": [
            [
              "g7",
              "h8"
            ]
          ]
        },
        {
          "title": "Queen and king team up",
          "text": "Put the queen right next to the enemy king, with your own king guarding her. The king cannot take her, and she covers all the escape squares!",
          "fen": "4k3/8/4K3/8/8/8/8/3Q4 w - - 0 1",
          "highlights": [
            "d7"
          ],
          "arrows": [
            [
              "d1",
              "d7"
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
          "explain": "Qg7 is checkmate! Your king on f6 guards the queen, so the black king cannot take her and has no squares left.",
          "wrong": {
            "Qg8+": "That is check, but nothing guards g8, so the king just takes the queen.",
            "Qh2+": "Check, but the king slips away to g8."
          }
        },
        {
          "id": "u3-l1-02",
          "fen": "8/8/8/6q1/8/5k2/8/7K b - - 0 1",
          "solutions": [
            "Qg2#"
          ],
          "hint": "Find the square where your queen checks the king and your own king guards her.",
          "explain": "Qg2 is checkmate! Your king on f3 guards the queen, so White's king cannot take her.",
          "wrong": {
            "Qg1+": "That is check, but nothing guards g1, so the king takes the queen.",
            "Qh4+": "Check, but the white king steps away to g1."
          }
        },
        {
          "id": "u3-l1-03",
          "fen": "6k1/8/6K1/8/8/8/Q7/8 w - - 0 1",
          "solutions": [
            "Qa8#"
          ],
          "hint": "Your king already takes away the squares on the 7th rank. Use the queen to check along the 8th rank.",
          "explain": "Qa8 is check along the whole 8th rank. Your king on g6 covers f7, g7 and h7, so the king has nowhere to go. Checkmate!",
          "wrong": {
            "Qf7+": "Your king guards f7 so the queen is safe, but the black king escapes to h8.",
            "Qd5+": "That is check, but the king can step to f8 or h8."
          }
        },
        {
          "id": "u3-l1-04",
          "fen": "5r1k/ppp2p1p/7B/8/8/6Q1/8/6K1 w - - 0 1",
          "solutions": [
            "Qg7#"
          ],
          "hint": "Which square next to the king is guarded by your bishop?",
          "explain": "Qg7 is checkmate! The bishop on h6 guards the queen. The king cannot take her, and f8, f7 and h7 are blocked by Black's own pieces.",
          "wrong": {
            "Qg8+": "Black simply takes the queen with the rook or the king.",
            "Bg7+": "That is check, but the king escapes to g8."
          }
        },
        {
          "id": "u3-l1-05",
          "fen": "8/8/8/5K1k/8/8/8/1Q6 w - - 0 1",
          "solutions": [
            "Qh1#"
          ],
          "hint": "Your king already guards g4, g5 and g6. Check the black king along the h-file.",
          "explain": "Qh1 checks along the h-file. Your king on f5 guards g4, g5 and g6, so the king cannot escape. Checkmate!",
          "wrong": {
            "Qd1+": "That is check, but the king can step to h4 or h6."
          }
        },
        {
          "id": "u3-l1-06",
          "fen": "6k1/pb3p1p/8/6q1/8/8/5PPP/R5K1 b - - 0 1",
          "solutions": [
            "Qxg2#"
          ],
          "hint": "Your bishop on b7 looks right down the long diagonal at White's king.",
          "explain": "Qxg2 is checkmate! The bishop on b7 guards the queen, so the king cannot take her. The pawns on f2 and h2 block the other squares.",
          "wrong": {
            "Qc1+": "That is check, but the rook on a1 takes the queen."
          }
        },
        {
          "id": "u3-l1-07",
          "fen": "3k4/8/4K3/8/Q7/8/8/8 w - - 0 1",
          "solutions": [
            "Qd7#"
          ],
          "hint": "Put the queen next to the king on a square your king guards.",
          "explain": "Qd7 is checkmate! Your king on e6 guards the queen. She also covers c8, e8, c7 and e7, so the king is stuck.",
          "wrong": {
            "Qa8+": "That is check, but the king escapes to c7.",
            "Qe8+": "The king can take the queen on e8, because nothing guards that square."
          }
        },
        {
          "id": "u3-l1-08",
          "fen": "6kr/6pp/4P3/8/8/8/5Q2/6K1 w - - 0 1",
          "solutions": [
            "Qf7#"
          ],
          "hint": "Your pawn on e6 guards f7. Slide the queen up the f-file.",
          "explain": "Qf7 is checkmate! The pawn on e6 guards the queen. The black pawns and rook on h8 block the king's other squares, and f8 is covered by the queen.",
          "wrong": {
            "Qf8+": "The king simply takes the queen on f8."
          }
        },
        {
          "id": "u3-l1-09",
          "fen": "1q6/8/8/8/8/2k5/P7/K7 b - - 0 1",
          "solutions": [
            "Qb2#"
          ],
          "hint": "Your king on c3 is close to the white king. Find the queen move it protects.",
          "explain": "Qb2 is checkmate! Your king on c3 guards the queen. The white king cannot take her, and the pawn on a2 blocks its only other square.",
          "wrong": {
            "Qb1+": "That is check, but nothing guards b1, so the king takes the queen."
          }
        },
        {
          "id": "u3-l1-10",
          "fen": "5rk1/5ppp/8/7Q/8/3B4/8/6K1 w - - 0 1",
          "solutions": [
            "Qxh7#"
          ],
          "hint": "Your bishop on d3 points right at the h7 pawn.",
          "explain": "Qxh7 is checkmate! The bishop on d3 guards the queen, so the king cannot take her. The rook and pawns block every escape.",
          "wrong": {
            "Qxf7+": "Nothing guards the queen on f7, so Black takes her with the rook or king.",
            "Bxh7+": "That is check, but the king escapes to h8."
          }
        }
      ]
    },
    {
      "id": "u3-l2",
      "title": "Back-Rank Mates",
      "prompt": "Find checkmate in one move!",
      "teach": [
        {
          "title": "The back-rank mate",
          "text": "A king hiding behind its own pawns has no way out. A rook or queen that checks it on the back rank is checkmate!",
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
          "text": "Luft is a little escape hole for your king, like a pawn move to h6 or h3. With luft the same check is not mate, because the king steps out. Do this in your own games!",
          "fen": "6k1/5pp1/7p/8/8/8/8/3R2K1 w - - 0 1",
          "highlights": [
            "h7"
          ],
          "arrows": [
            [
              "d1",
              "d8"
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
          "fen": "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rd8#"
          ],
          "hint": "The black king is stuck behind its own pawns. Which rook move checks it?",
          "explain": "Rd8 is check, and the pawns on f7, g7 and h7 block the king's escape. Back-rank checkmate!",
          "wrong": {
            "Rd7": "That attacks the f7 pawn, but it is not check, so the king is safe."
          }
        },
        {
          "id": "u3-l2-02",
          "fen": "3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1",
          "solutions": [
            "Rd1#"
          ],
          "hint": "White's king is stuck behind its own pawns on the first rank.",
          "explain": "Rd1 is check, and the pawns on f2, g2 and h2 block the king. Nothing can capture the rook or block. Checkmate!",
          "wrong": {
            "Rd2": "That attacks the f2 pawn, but it is not check."
          }
        },
        {
          "id": "u3-l2-03",
          "fen": "1n4k1/5ppp/p7/8/8/8/PP3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rd8#"
          ],
          "hint": "Can the knight on b8 help its king at all?",
          "explain": "Rd8 is check, the pawns trap the king, and the knight on b8 cannot capture the rook or block on e8 or f8. Checkmate!",
          "wrong": {
            "Rd7": "The knight on b8 can take a rook on d7."
          }
        },
        {
          "id": "u3-l2-04",
          "fen": "6k1/p4ppp/1p6/8/8/2Q5/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Qc8#"
          ],
          "hint": "The queen can check along the back rank from far away.",
          "explain": "Qc8 is check along the 8th rank. The pawns on f7, g7 and h7 block the king, and nothing can block or capture. Checkmate!",
          "wrong": {
            "Qxg7+": "The king takes the queen on g7, because nothing guards that pawn's square."
          }
        },
        {
          "id": "u3-l2-05",
          "fen": "4r1k1/5ppp/8/8/8/1N6/5PPP/6K1 b - - 0 1",
          "solutions": [
            "Re1#"
          ],
          "hint": "White's king has no air. Look at where the knight on b3 can and cannot go.",
          "explain": "Re1 is check, and the pawns on f2, g2 and h2 block the king. The knight on b3 cannot capture on e1 or block on f1. Checkmate!",
          "wrong": {
            "Re2": "That attacks the f2 pawn, but it is not check."
          }
        },
        {
          "id": "u3-l2-06",
          "fen": "3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rxd8#"
          ],
          "hint": "Take the rook with check! Is anything guarding d8?",
          "explain": "Rxd8 captures the rook with check. Nothing guards d8, and the pawns trap the king. Checkmate!",
          "wrong": {
            "Rd7": "The black rook on d8 can take your rook on d7."
          }
        },
        {
          "id": "u3-l2-07",
          "fen": "6k1/5ppp/8/q7/8/8/5PPP/R5K1 b - - 0 1",
          "solutions": [
            "Qxa1#"
          ],
          "hint": "Your queen can capture a rook that has no protection. Look along the a-file.",
          "explain": "Qxa1 captures the rook with check. The pawns on f2, g2 and h2 trap the king, and nothing can capture the queen. Checkmate!",
          "wrong": {
            "Qe1+": "That is check, but the rook on a1 takes the queen."
          }
        },
        {
          "id": "u3-l2-08",
          "fen": "6k1/3r1ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
          "solutions": [
            "Re8#"
          ],
          "hint": "Black's rook on d7 looks busy. Can it get to e8 or f8?",
          "explain": "Re8 is check and the pawns trap the king. The rook on d7 cannot capture on e8 or block on f8. Checkmate!",
          "wrong": {
            "Re7": "The rook on d7 takes your rook on e7."
          }
        },
        {
          "id": "u3-l2-09",
          "fen": "1k6/ppp5/8/8/8/8/5PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rd8#"
          ],
          "hint": "The king is on the other side of the board, but the idea is the same.",
          "explain": "Rd8 is check. The pawns on a7, b7 and c7 block the king, and the rook also covers a8 and c8. Checkmate!",
          "wrong": {
            "Rd7": "That attacks the c7 pawn, but it is not check."
          }
        },
        {
          "id": "u3-l2-10",
          "fen": "1r4k1/5ppp/8/8/8/1Q6/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Qxb8#"
          ],
          "hint": "Capture the rook with check. Does anything guard b8?",
          "explain": "Qxb8 captures the rook with check. Nothing guards b8, and the pawns trap the king. Checkmate!",
          "wrong": {
            "Qxf7+": "That is check, but the king can take the queen on f7 or step to h8."
          }
        }
      ]
    },
    {
      "id": "u3-l3",
      "title": "Mate Mix",
      "prompt": "Find checkmate in one move!",
      "teach": [
        {
          "title": "Check every check",
          "text": "Before you move, look at all your checks. For each one, ask: where can the king go? Rh1+ lets the king hop to g8, but Ra8+ leaves no squares. Checkmate!",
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
          "hint": "Your king already covers b3, b4 and b5. Check the king along the a-file.",
          "explain": "Ra1 checks along the a-file. Your king on c4 covers b3, b4 and b5, so the king has no escape. Checkmate!",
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
          "hint": "Use the two rooks like a ladder. One rook holds the 7th rank.",
          "explain": "Rb8 is check on the 8th rank, while the rook on a7 covers the whole 7th rank. The king has no squares left. Checkmate!",
          "wrong": {
            "Ra8+": "Check, but the rook on b1 does not cover the 7th rank, so the king runs to g7 or h7.",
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
          "explain": "Nf7 is check from the knight. The king's own rook and pawns fill g8, g7 and h7, and nothing can capture the knight. A smothered mate!",
          "wrong": {
            "Ng6+": "That is check, but the pawn on h7 takes the knight."
          }
        },
        {
          "id": "u3-l3-04",
          "fen": "k7/p7/4N3/8/8/8/8/1R4K1 w - - 0 1",
          "solutions": [
            "Nc7#"
          ],
          "hint": "Your rook guards the b-file. Which knight jump attacks a8?",
          "explain": "Nc7 is check from the knight. The pawn on a7 blocks one square and your rook on b1 covers b7 and b8. Checkmate with no capture!",
          "wrong": {
            "Rb8+": "The king simply takes the rook on b8."
          }
        },
        {
          "id": "u3-l3-05",
          "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1",
          "solutions": [
            "Qxf7#"
          ],
          "hint": "Both your queen and bishop aim at f7, Black's weakest square.",
          "explain": "Qxf7 is checkmate! The bishop on c4 guards the queen, so the king cannot take her, and its other squares are filled with its own pieces.",
          "wrong": {
            "Bxf7+": "That is check, but the king escapes to e7.",
            "Qxe5+": "That is check, but Black can block or capture back."
          }
        },
        {
          "id": "u3-l3-06",
          "fen": "5rk1/7p/5P2/8/8/6Q1/8/6K1 w - - 0 1",
          "solutions": [
            "Qg7#"
          ],
          "hint": "Your pawn on f6 guards the g7 square.",
          "explain": "Qg7 is checkmate! The pawn on f6 guards the queen. The rook and pawn block the king's other squares, and h8 and f7 are covered by the queen.",
          "wrong": {
            "Qg6+": "The pawn on h7 takes the queen.",
            "Qg4+": "That is check, but the king steps to h8 or f7."
          }
        },
        {
          "id": "u3-l3-07",
          "fen": "6k1/5ppp/8/8/6nq/8/5PP1/5RK1 b - - 0 1",
          "solutions": [
            "Qh2#"
          ],
          "hint": "Your knight on g4 guards a square next to the white king.",
          "explain": "Qh2 is checkmate! The knight on g4 guards the queen, so the king cannot take her. The rook and pawns block the other squares.",
          "wrong": {
            "Qh1+": "The king takes the queen on h1, because nothing guards it.",
            "Qxf2+": "That is check, but the rook on f1 takes the queen."
          }
        },
        {
          "id": "u3-l3-08",
          "fen": "1r6/8/3k4/8/8/8/r7/7K b - - 0 1",
          "solutions": [
            "Rb1#"
          ],
          "hint": "One rook already holds the 2nd rank. Use the other one on the 1st rank.",
          "explain": "Rb1 is check on the first rank, while the rook on a2 covers the 2nd rank. The king has nowhere to go. Checkmate!",
          "wrong": {
            "Rh8+": "That is check, but the king steps to g1.",
            "Ra1+": "The king escapes to g2 or h2."
          }
        },
        {
          "id": "u3-l3-09",
          "fen": "5rk1/5ppp/8/8/8/6Q1/1B6/6K1 w - - 0 1",
          "solutions": [
            "Qxg7#"
          ],
          "hint": "Capture on g7 so that your bishop on b2 guards the queen.",
          "explain": "Qxg7 is checkmate! The bishop on b2 guards the queen along the long diagonal, and the rook and pawns block the other squares.",
          "wrong": {
            "Bxg7": "That wins a pawn but is not check. Take with the queen so the bishop guards her."
          }
        },
        {
          "id": "u3-l3-10",
          "fen": "3q2k1/pp3ppp/8/8/4n3/8/PPP2P2/R3KBN1 b - - 0 1",
          "solutions": [
            "Qd2#"
          ],
          "hint": "Check every check! Your knight on e4 guards d2.",
          "explain": "Qd2 is checkmate! The knight on e4 guards the queen, so the king cannot take her. The bishop and pawn block f1 and f2, and the queen covers d1 and e2.",
          "wrong": {
            "Qd1+": "That is check, but the rook or the king takes the queen.",
            "Qa5+": "That is check, but White can block or step to e2 or d1."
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
