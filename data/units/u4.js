export default {
  "id": "u4",
  "title": "Tricks",
  "subtitle": "Sneaky moves that win material",
  "color": "#ce82ff",
  "lessons": [
    {
      "id": "u4-l1",
      "wrongFallback": "That is not the fork we are looking for.",
      "title": "Forks",
      "prompt": "Find the move that attacks two pieces at once!",
      "teach": [
        {
          "title": "What is a fork?",
          "text": "A fork is when one piece attacks two things at the same time. Your opponent can only save one, so you take the other!",
          "fen": "r5k1/6pp/4b3/1N6/8/7P/5PPK/8 w - - 0 1",
          "highlights": [
            "a8",
            "e6"
          ],
          "labels": {
            "a8": "5",
            "e6": "3"
          },
          "arrows": [
            [
              "b5",
              "c7"
            ]
          ]
        },
        {
          "title": "Knights are fork champions",
          "text": "A knight fork with check is the best! The king MUST move, so next turn you take the other piece for free.",
          "fen": "r3k3/8/8/3N4/8/8/8/6K1 w - - 0 1",
          "highlights": [
            "a8",
            "e8"
          ],
          "arrows": [
            [
              "d5",
              "c7"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u4-l1-01",
          "fen": "3q3k/6pp/8/4N3/8/Q7/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Nf7+"
          ],
          "hint": "Can your knight check the king and attack the queen at the same time?",
          "explain": "Knight to f7 is a fork! It checks the king and attacks the queen. The king moves, then you take the queen: 9 points!",
          "wrong": {
            "Ng6+": "That is check, but the pawn on h7 just takes your knight."
          },
          "after": [
            [
              "f7",
              "d8"
            ]
          ]
        },
        {
          "id": "u4-l1-02",
          "fen": "r3k3/pp3ppp/8/1N6/8/8/PP3PPP/R3K3 w - - 0 1",
          "solutions": [
            "Nc7+"
          ],
          "hint": "Find a square where your knight checks the king and also attacks a rook.",
          "explain": "Knight to c7 checks the king and attacks the rook on a8. The king must move, then you take the rook: 5 points.",
          "wrong": {
            "Nxa7": "You grab a pawn, but the rook on a8 takes your knight.",
            "Nd6+": "Check, but the knight doesn't attack anything big."
          },
          "after": [
            [
              "c7",
              "a8"
            ]
          ]
        },
        {
          "id": "u4-l1-03",
          "fen": "6k1/pp3ppp/8/6n1/8/8/PP1R1P1P/6K1 b - - 0 1",
          "solutions": [
            "Nf3+"
          ],
          "hint": "Which knight jump checks the king AND hits the rook on d2?",
          "explain": "Your knight jumps to f3 with check and also attacks the rook on d2! The king moves, then you take the rook: 5 points.",
          "wrong": {
            "Nh3+": "Check, but nothing else is attacked - the king just steps away."
          },
          "after": [
            [
              "f3",
              "d2"
            ]
          ]
        },
        {
          "id": "u4-l1-04",
          "fen": "4k3/p4ppp/2n1r3/8/3P4/8/PP3PPP/R1B2K2 w - - 0 1",
          "solutions": [
            "d5"
          ],
          "hint": "Pawns can fork too! Which pawn move attacks two pieces?",
          "explain": "Even a little pawn can fork! The pawn on d5 attacks the knight and the rook. Black saves one, and you take the other.",
          "wrong": {
            "Bh6": "The pawn on g7 takes your bishop for free."
          },
          "after": [
            [
              "d5",
              "c6"
            ],
            [
              "d5",
              "e6"
            ]
          ]
        },
        {
          "id": "u4-l1-05",
          "fen": "r5k1/6pp/8/6b1/3Q4/8/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Qd5+"
          ],
          "hint": "Can your queen check the king and attack the rook on a8 at the same time?",
          "explain": "Queen to d5 checks the king and attacks the rook on a8. The king moves, then you take the rook: 5 points.",
          "wrong": {
            "Qxg7+": "The king takes your queen - nothing of yours protects g7!"
          },
          "after": [
            [
              "d5",
              "a8"
            ]
          ]
        },
        {
          "id": "u4-l1-06",
          "fen": "r5k1/pp3ppp/8/8/4n3/8/PP4PP/3Q3K b - - 0 1",
          "solutions": [
            "Nf2+"
          ],
          "hint": "Look at the white king on h1 and the queen on d1. One knight jump hits both!",
          "explain": "Your knight jumps to f2 with check and attacks the queen on d1! The king moves, then you take the queen: 9 points!",
          "wrong": {
            "Nc3": "The pawn on b2 takes your knight."
          },
          "after": [
            [
              "f2",
              "d1"
            ]
          ]
        },
        {
          "id": "u4-l1-07",
          "fen": "4k3/pp3ppp/8/8/r7/8/PP2BPPP/6K1 w - - 0 1",
          "solutions": [
            "Bb5+"
          ],
          "hint": "Can your bishop check the king and attack the rook on a4 as well?",
          "explain": "Bishop to b5 checks the king and attacks the rook on a4. The king must move, then you take the rook: 5 points.",
          "wrong": {
            "Bc4": "The rook on a4 takes your bishop."
          },
          "after": [
            [
              "b5",
              "a4"
            ]
          ]
        },
        {
          "id": "u4-l1-08",
          "fen": "r4rk1/pp1n1ppp/2q5/5N2/8/8/PP2QPPP/R4RK1 w - - 0 1",
          "solutions": [
            "Ne7+"
          ],
          "hint": "Can your knight give check and attack the black queen too?",
          "explain": "Knight to e7 checks the king and attacks the queen on c6. The king moves, then you win the queen (9) for your knight (3)!",
          "wrong": {
            "Nh6+": "That is check, but the pawn on g7 takes your knight.",
            "Qe7": "Your queen attacks two pieces, but both are guarded. Find a fork that comes with check!"
          },
          "after": [
            [
              "e7",
              "c6"
            ]
          ]
        },
        {
          "id": "u4-l1-09",
          "fen": "r5k1/pp3ppp/8/8/5n2/2Q5/PP3PPP/6K1 b - - 0 1",
          "solutions": [
            "Ne2+"
          ],
          "hint": "Find the knight jump that checks the king and attacks the queen.",
          "explain": "Your knight jumps to e2 with check and attacks the queen on c3. The king moves, then you win the queen (9) for your knight (3)!",
          "wrong": {
            "Nxg2": "The king takes your knight on g2."
          },
          "after": [
            [
              "e2",
              "c3"
            ]
          ]
        },
        {
          "id": "u4-l1-10",
          "fen": "6k1/p4ppp/8/b5n1/8/8/PP3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rd5"
          ],
          "hint": "Rooks can fork along a row. Which square sees both the bishop and the knight?",
          "explain": "Your rook goes to d5 and attacks the bishop on a5 and the knight on g5. Black can only save one, so you win 3 points.",
          "wrong": {
            "Rd8+": "That is check, but the bishop on a5 takes your rook on d8."
          },
          "after": [
            [
              "d5",
              "a5"
            ],
            [
              "d5",
              "g5"
            ]
          ]
        }
      ]
    },
    {
      "id": "u4-l2",
      "wrongFallback": "Pin a piece to the king, or attack one that's pinned!",
      "title": "Pins",
      "prompt": "Find the pin!",
      "teach": [
        {
          "title": "What is a pin?",
          "text": "A pin means a piece is stuck because the king is right behind it. If it moved, the king would be in check, and that is not allowed!",
          "fen": "4k3/3n4/8/1B6/8/8/8/4K3 w - - 0 1",
          "highlights": [
            "d7",
            "e8"
          ],
          "arrows": [
            [
              "b5",
              "d7"
            ],
            [
              "d7",
              "f6",
              "red"
            ]
          ]
        },
        {
          "title": "Pin a big piece with a small one",
          "text": "The queen can't leave the diagonal. If she takes your bishop, your pawn takes her. That's 9 points for 3!",
          "fen": "4k3/3q4/8/1B6/P7/8/8/6K1 w - - 0 1",
          "highlights": [
            "d7",
            "e8"
          ],
          "labels": {
            "d7": "9",
            "b5": "3"
          },
          "arrows": [
            [
              "a4",
              "b5"
            ]
          ]
        },
        {
          "title": "Attack the pinned piece",
          "text": "A pinned piece cannot run away, so attack it again! Here the knight is stuck on e5 and the pawn is about to take it.",
          "fen": "4k3/8/8/4n3/3P4/8/8/4RK2 w - - 0 1",
          "highlights": [
            "e5",
            "e8"
          ],
          "arrows": [
            [
              "d4",
              "e5"
            ],
            [
              "e5",
              "c4",
              "red"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u4-l2-01",
          "fen": "4k3/3q1ppp/8/8/P7/8/4BPPP/6K1 w - - 0 1",
          "solutions": [
            "Bb5"
          ],
          "hint": "Put your bishop where the queen is stuck in front of the king.",
          "explain": "Your bishop pins the queen to the king! If she takes it, the a4 pawn takes her: you win 9 points for 3.",
          "wrong": {
            "Bg4": "The bishop on g4 attacks the queen, but nothing guards it, so the queen just takes it."
          },
          "after": [
            [
              "a4",
              "b5"
            ]
          ]
        },
        {
          "id": "u4-l2-02",
          "fen": "4k3/p3q1pp/8/8/8/8/PP3PPP/R4K2 w - - 0 1",
          "solutions": [
            "Re1"
          ],
          "hint": "Put a rook on the same file as the queen and the king.",
          "explain": "Your rook pins the queen to the king! If she takes it, your king takes her back: you win 9 points for 5.",
          "after": [
            [
              "f1",
              "e1"
            ]
          ]
        },
        {
          "id": "u4-l2-03",
          "fen": "6k1/pp2bppp/8/p7/8/8/PP1Q1PPP/4K3 b - - 0 1",
          "solutions": [
            "Bb4"
          ],
          "hint": "Which diagonal leads from your bishop to the white queen, with the king right behind her?",
          "explain": "Your bishop pins the queen to the king! If she takes it, your a5 pawn takes her: you win 9 points for 3.",
          "wrong": {
            "Bg5": "That attacks the queen, but nothing guards your bishop, so the queen just takes it."
          },
          "after": [
            [
              "a5",
              "b4"
            ]
          ]
        },
        {
          "id": "u4-l2-04",
          "fen": "4kb2/p2r1ppp/8/8/8/8/PP2BPPP/3R2K1 w - - 0 1",
          "solutions": [
            "Bb5"
          ],
          "hint": "Which square lines up the rook on d7 with the king on e8?",
          "explain": "Your bishop pins the rook, so it can't move. You attack it twice and the king can't take back: you win 5 points.",
          "wrong": {
            "Rxd7": "The king takes your rook right back. That is just an even trade."
          },
          "after": [
            [
              "b5",
              "d7"
            ],
            [
              "d1",
              "d7"
            ]
          ]
        },
        {
          "id": "u4-l2-05",
          "fen": "6k1/pp3qpp/8/8/8/1P6/P4PPP/5BKR w - - 0 1",
          "solutions": [
            "Bc4"
          ],
          "hint": "Which square on the diagonal pins the queen to the king?",
          "explain": "Your bishop pins the queen to the king! If she takes it, the b3 pawn takes her: you win 9 points for 3.",
          "after": [
            [
              "b3",
              "c4"
            ]
          ]
        },
        {
          "id": "u4-l2-06",
          "fen": "r5k1/pp3ppp/8/b2p4/8/2N5/PPP2PPP/4K2R b - - 0 1",
          "solutions": [
            "d4"
          ],
          "hint": "The knight on c3 is pinned and cannot move. Can a pawn attack it?",
          "explain": "The pinned knight can't move, and your pawn attacks it. You win the knight - 3 points!",
          "wrong": {
            "Bxc3+": "That just trades your bishop for the knight. The knight is stuck, so attack it with a pawn instead!"
          },
          "after": [
            [
              "d4",
              "c3"
            ]
          ],
          "prompt": "Attack the pinned piece!"
        },
        {
          "id": "u4-l2-07",
          "fen": "r3k3/pp3ppp/3p4/4n3/8/8/PP1P2PP/R3R1K1 w - - 0 1",
          "solutions": [
            "d4"
          ],
          "hint": "The knight on e5 is pinned by your rook and cannot run away. Attack it!",
          "explain": "The pinned knight can't run, and your pawn attacks it. You win a knight (3) for a pawn (1)!",
          "wrong": {
            "Rxe5+": "The pawn on d6 takes your rook. You would lose 5 points for 3."
          },
          "after": [
            [
              "d4",
              "e5"
            ]
          ],
          "prompt": "Attack the pinned piece!"
        },
        {
          "id": "u4-l2-08",
          "fen": "r7/pp1k1ppp/8/8/8/4Q3/PP3PPP/4K3 b - - 0 1",
          "solutions": [
            "Re8"
          ],
          "hint": "Put your rook on the file where the white queen is stuck in front of the king.",
          "explain": "Your rook pins the queen to the king! If she takes it, your king takes her back: you win 9 points for 5.",
          "after": [
            [
              "d7",
              "e8"
            ]
          ]
        },
        {
          "id": "u4-l2-09",
          "fen": "3k4/ppp1q1pp/8/8/7P/8/PP1B1PP1/6K1 w - - 0 1",
          "solutions": [
            "Bg5"
          ],
          "hint": "Which diagonal has the queen and the king lined up?",
          "explain": "Your bishop pins the queen to the king! If she takes it, the h4 pawn takes her: you win 9 points for 3.",
          "wrong": {
            "Bh6": "The pawn on g7 takes your bishop for free."
          },
          "after": [
            [
              "h4",
              "g5"
            ]
          ]
        },
        {
          "id": "u4-l2-10",
          "fen": "5r1k/pp5p/5n2/8/6P1/8/PB3P1P/R5K1 w - - 0 1",
          "solutions": [
            "g5"
          ],
          "hint": "The knight on f6 is pinned and cannot move. Can a pawn attack it?",
          "explain": "The knight on f6 is pinned to the king, so it can't move. Your pawn attacks it, and you win the knight - 3 points!",
          "wrong": {
            "Bxf6+": "That just trades your bishop for the knight - the rook takes back."
          },
          "after": [
            [
              "b2",
              "f6"
            ]
          ],
          "prompt": "Attack the pinned piece!"
        }
      ]
    },
    {
      "id": "u4-l3",
      "wrongFallback": "No skewer there. Check the king with a big piece behind.",
      "title": "Skewers",
      "prompt": "Find the skewer!",
      "teach": [
        {
          "title": "What is a skewer?",
          "text": "A skewer is a pin in reverse. You attack a big piece (often the king, with check). It must move away, and then you take the piece standing behind it!",
          "fen": "6r1/8/4k3/8/8/8/4B3/5K2 w - - 0 1",
          "highlights": [
            "e6",
            "g8"
          ],
          "arrows": [
            [
              "e2",
              "c4"
            ],
            [
              "c4",
              "g8"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u4-l3-01",
          "fen": "3r4/pp3ppp/8/3k4/8/8/PP3PPP/R5K1 w - - 0 1",
          "solutions": [
            "Rd1+"
          ],
          "hint": "Check the king so that his rook is lined up behind him on the same file.",
          "explain": "Your rook checks along the file. The king must step aside, and then you take the rook on d8: 5 points.",
          "after": [
            [
              "d1",
              "d8"
            ]
          ]
        },
        {
          "id": "u4-l3-02",
          "fen": "8/pp3ppp/8/8/3k3r/R7/PP3PPP/6K1 w - - 0 1",
          "solutions": [
            "Ra4+"
          ],
          "hint": "Check the king along the 4th row. Is a rook standing behind him?",
          "explain": "Your rook checks along the 4th row. The king must step aside, and then you take the rook on h4: 5 points.",
          "wrong": {
            "Rd3+": "The king just takes your rook."
          },
          "after": [
            [
              "a4",
              "h4"
            ]
          ]
        },
        {
          "id": "u4-l3-03",
          "fen": "r5k1/1pp2ppp/8/8/8/8/1PP2PPP/3K3R b - - 0 1",
          "solutions": [
            "Ra1+"
          ],
          "hint": "Check the white king so that his rook on h1 is lined up behind him.",
          "explain": "Your rook checks along the first row. The king must step aside, and then you take the rook on h1: 5 points.",
          "wrong": {
            "Rd8+": "That is check, but nothing is behind the king, so you win nothing."
          },
          "after": [
            [
              "a1",
              "h1"
            ]
          ]
        },
        {
          "id": "u4-l3-04",
          "fen": "1q3k2/p1p2pp1/8/8/8/8/PP3PP1/K6R w - - 0 1",
          "solutions": [
            "Rh8+"
          ],
          "hint": "The black queen is far away on the 8th row. Can your rook check the king along that row?",
          "explain": "Your rook checks along the 8th row. The king must step aside, and then you take the queen on b8: 9 points!",
          "wrong": {
            "Rh7": "That does not check the king, so the queen is not in danger."
          },
          "after": [
            [
              "h8",
              "b8"
            ]
          ]
        },
        {
          "id": "u4-l3-05",
          "fen": "2q5/p2k2pp/8/8/8/8/PP2BPPP/6K1 w - - 0 1",
          "solutions": [
            "Bg4+"
          ],
          "hint": "Check the king so that his queen is lined up behind him.",
          "explain": "Check! The king must move, then you take the queen on c8. Even if the king takes back, you win 9 points for 3.",
          "wrong": {
            "Bb5+": "That is check, but no piece is behind the king on that line."
          },
          "after": [
            [
              "g4",
              "c8"
            ]
          ]
        },
        {
          "id": "u4-l3-06",
          "fen": "3q2k1/pp1b1ppp/8/8/8/8/PPP1K1PP/3Q4 b - - 0 1",
          "solutions": [
            "Bg4+"
          ],
          "hint": "Check the white king so that his queen is lined up behind him.",
          "explain": "Bishop checks, the king steps aside, and you take the queen on d1. The king can't take back: your queen guards d1. 9 points!",
          "wrong": {
            "Bb5+": "That is check, but the king just steps aside and nothing is behind him."
          },
          "after": [
            [
              "g4",
              "d1"
            ]
          ]
        },
        {
          "id": "u4-l3-07",
          "fen": "r7/p3bppp/1pk5/8/8/8/PP3PPP/3Q2K1 w - - 0 1",
          "solutions": [
            "Qf3+"
          ],
          "hint": "Check the king along the diagonal. Is a rook hiding behind him?",
          "explain": "Your queen checks along the diagonal. The king must step aside, and then you take the rook on a8: 5 points.",
          "wrong": {
            "Qa4+": "Check, but Black just blocks with b5."
          },
          "after": [
            [
              "f3",
              "a8"
            ]
          ]
        },
        {
          "id": "u4-l3-08",
          "fen": "1r6/pp3ppp/3k4/8/8/4B3/PP3PPP/6K1 w - - 0 1",
          "solutions": [
            "Bf4+"
          ],
          "hint": "Look along the diagonal: the king is in front and a rook is behind him.",
          "explain": "Your bishop checks along the diagonal. The king must step aside, and then you take the rook on b8: 5 points.",
          "wrong": {
            "Bc5+": "The king takes your bishop on c5."
          },
          "after": [
            [
              "f4",
              "b8"
            ]
          ]
        },
        {
          "id": "u4-l3-09",
          "fen": "2b3k1/p4ppp/8/8/8/5K2/PP3P1P/7R b - - 0 1",
          "solutions": [
            "Bb7+"
          ],
          "hint": "Look along the long diagonal: the white king is in front and a rook is behind him.",
          "explain": "Your bishop checks along the long diagonal. The king must step aside, and then you take the rook on h1: 5 points.",
          "wrong": {
            "Bg4+": "The king takes your bishop on g4."
          },
          "after": [
            [
              "b7",
              "h1"
            ]
          ]
        },
        {
          "id": "u4-l3-10",
          "fen": "4q3/pp3pp1/8/4k3/8/8/PP3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Re1+"
          ],
          "hint": "Check the king so that his queen is lined up behind him on the same file.",
          "explain": "Your rook checks the king with the queen behind him. He steps aside, then you take the queen on e8: 9 points!",
          "wrong": {
            "Rd5+": "The king takes your rook on d5.",
            "f4+": "That pawn gives check, but the king just takes it."
          },
          "after": [
            [
              "e1",
              "e8"
            ]
          ]
        }
      ]
    },
    {
      "id": "u4-review",
      "title": "Unit Challenge",
      "review": true
    }
  ]
};
