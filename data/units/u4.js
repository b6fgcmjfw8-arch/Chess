export default {
  "id": "u4",
  "title": "Tricks",
  "subtitle": "Sneaky moves that win material",
  "color": "#ce82ff",
  "lessons": [
    {
      "id": "u4-l1",
      "title": "Forks",
      "prompt": "Find the move that attacks two pieces at once!",
      "teach": [
        {
          "title": "What is a fork?",
          "text": "A fork is when one piece attacks two things at the same time. Your opponent can only save one, so you take the other!",
          "fen": "r3r1k1/8/8/1N6/8/8/8/6K1 w - - 0 1",
          "highlights": [
            "a8",
            "e8"
          ],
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
          "explain": "Nf7+ is a fork! It checks the king on h8 and attacks the queen on d8. The king must move, then you take the queen: 9 points!",
          "wrong": {
            "Ng6+": "That is check, but the pawn on h7 just takes your knight."
          }
        },
        {
          "id": "u4-l1-02",
          "fen": "r3k3/pp3ppp/8/1N6/8/8/PP3PPP/R3K3 w - - 0 1",
          "solutions": [
            "Nc7+"
          ],
          "hint": "Find a square where your knight checks the king and also attacks a rook.",
          "explain": "Nc7+ forks the king and the rook on a8! The king must move, then you take the rook: 5 points.",
          "wrong": {
            "Nxa7": "You grab a pawn, but the rook on a8 takes your knight."
          }
        },
        {
          "id": "u4-l1-03",
          "fen": "r3k3/pp3ppp/8/8/1n6/8/PP3PPP/R3K3 b - - 0 1",
          "solutions": [
            "Nc2+"
          ],
          "hint": "Your knight can attack the king and a rook at the same time.",
          "explain": "Nc2+ forks the king on e1 and the rook on a1! White must move the king, then you take the rook: 5 points.",
          "wrong": {
            "Nxa2": "You win a pawn, but the rook on a1 takes your knight."
          }
        },
        {
          "id": "u4-l1-04",
          "fen": "4k3/p4ppp/2n1r3/8/3P4/8/PP3PPP/R1B2K2 w - - 0 1",
          "solutions": [
            "d5"
          ],
          "hint": "Pawns can fork too! Which pawn move attacks two pieces?",
          "explain": "Even a little pawn can fork! The pawn on d5 attacks the knight on c6 and the rook on e6. Black can only save one, so you take the other.",
          "wrong": {
            "Bh6": "The pawn on g7 takes your bishop for free."
          }
        },
        {
          "id": "u4-l1-05",
          "fen": "r5k1/6pp/8/6b1/3Q4/8/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Qd5+"
          ],
          "hint": "Can your queen check the king and attack the rook on a8 at the same time?",
          "explain": "Qd5+ is a fork! It checks the king and attacks the rook on a8. The king must move, then you take the rook: 5 points.",
          "wrong": {
            "Qxg7+": "The king just takes your queen on g7. Nothing guards that pawn's square for you."
          }
        },
        {
          "id": "u4-l1-06",
          "fen": "r5k1/pp3ppp/8/8/4n3/8/PP4PP/3Q3K b - - 0 1",
          "solutions": [
            "Nf2+"
          ],
          "hint": "Look at the white king on h1 and the queen on d1. One knight jump hits both!",
          "explain": "Nf2+ forks the king and the queen! White must move the king, then you take the queen: 9 points!",
          "wrong": {
            "Nc3": "The pawn on b2 takes your knight."
          }
        },
        {
          "id": "u4-l1-07",
          "fen": "r5k1/5ppp/4r3/1N6/8/8/PP3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Nc7"
          ],
          "hint": "Both black rooks are on squares a knight can reach in one jump from c7.",
          "explain": "Nc7 forks the two rooks! Black can only save one of them, so you win a rook: 5 points.",
          "wrong": {
            "Nd6": "The rook on e6 takes your knight."
          }
        },
        {
          "id": "u4-l1-08",
          "fen": "r4rk1/pp1n1ppp/2q5/5N2/8/8/PP2QPPP/R4RK1 w - - 0 1",
          "solutions": [
            "Ne7+"
          ],
          "hint": "Can your knight give check and attack the black queen too?",
          "explain": "Ne7+ is a royal fork! It checks the king and attacks the queen on c6. The king must move, then you take the queen: 9 points!",
          "wrong": {
            "Nh6+": "That is check, but the pawn on g7 takes your knight."
          }
        },
        {
          "id": "u4-l1-09",
          "fen": "r5k1/pp3ppp/8/8/5n2/2Q5/PP3PPP/6K1 b - - 0 1",
          "solutions": [
            "Ne2+"
          ],
          "hint": "Find the knight jump that checks the king and attacks the queen.",
          "explain": "Ne2+ forks the king on g1 and the queen on c3! White must move the king, then you take the queen: 9 points!",
          "wrong": {
            "Nxg2": "The king takes your knight on g2."
          }
        },
        {
          "id": "u4-l1-10",
          "fen": "6k1/p4ppp/8/b5n1/8/8/PP3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Rd5"
          ],
          "hint": "Rooks can fork along a row. Which square sees both the bishop and the knight?",
          "explain": "Rd5 is a fork! The rook attacks the bishop on a5 and the knight on g5 at the same time. Black can only save one, so you win the other: 3 points.",
          "wrong": {
            "Rd8+": "That is check, but the bishop on a5 just blocks on d8."
          }
        }
      ]
    },
    {
      "id": "u4-l2",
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
          "explain": "Bb5 pins the queen to the king! She cannot leave the line. If she takes your bishop, the pawn on a4 takes her back. You win the queen (9) for a bishop (3).",
          "wrong": {
            "Bg4": "The bishop on g4 attacks the queen, but nothing guards it, so the queen just takes it."
          }
        },
        {
          "id": "u4-l2-02",
          "fen": "4k3/p3q1pp/8/8/8/8/PP3PPP/R4K2 w - - 0 1",
          "solutions": [
            "Re1"
          ],
          "hint": "Put a rook on the same file as the queen and the king.",
          "explain": "Re1 pins the queen to the king! If she takes your rook, your king takes her back. You win the queen (9) for a rook (5)."
        },
        {
          "id": "u4-l2-03",
          "fen": "6k1/pp2bppp/8/p7/8/8/PP1Q1PPP/4K3 b - - 0 1",
          "solutions": [
            "Bb4"
          ],
          "hint": "Which diagonal leads from your bishop to the white queen, with the king right behind her?",
          "explain": "Bb4 pins the queen to the king! If she takes your bishop, the pawn on a5 takes her. You win the queen (9) for a bishop (3).",
          "wrong": {
            "Bg5": "That attacks the queen, but nothing guards your bishop, so the queen just takes it."
          }
        },
        {
          "id": "u4-l2-04",
          "fen": "4kb2/p2r1ppp/8/8/8/8/PP2BPPP/3R2K1 w - - 0 1",
          "solutions": [
            "Bb5"
          ],
          "hint": "Which square lines up the rook on d7 with the king on e8?",
          "explain": "Bb5 pins the rook to the king, so it cannot move at all! Your rook and bishop both attack it, and only the king guards it. You will win the rook: 5 points.",
          "wrong": {
            "Rxd7": "The king takes your rook right back. That is just an even trade."
          }
        },
        {
          "id": "u4-l2-05",
          "fen": "6k1/pp3qpp/8/8/8/1P6/P4PPP/5BKR w - - 0 1",
          "solutions": [
            "Bc4"
          ],
          "hint": "Which square on the diagonal pins the queen to the king?",
          "explain": "Bc4 pins the queen to the king! If she takes your bishop, the pawn on b3 takes her. You win the queen (9) for a bishop (3)."
        },
        {
          "id": "u4-l2-06",
          "fen": "r5k1/pp3ppp/8/b2p4/8/2N5/PPP2PPP/4K2R b - - 0 1",
          "solutions": [
            "d4"
          ],
          "hint": "The knight on c3 is pinned and cannot move. Can a pawn attack it?",
          "explain": "The knight on c3 is pinned to the king, so it is stuck. Your pawn on d4 attacks it, so you win a knight (3) for a pawn (1)!",
          "wrong": {
            "Bxc3+": "That just trades your bishop for the knight. The knight is stuck, so attack it with a pawn instead!"
          }
        },
        {
          "id": "u4-l2-07",
          "fen": "r3k3/pp3ppp/3p4/4n3/8/8/PP1P2PP/R3R1K1 w - - 0 1",
          "solutions": [
            "d4"
          ],
          "hint": "The knight on e5 is pinned by your rook and cannot run away. Attack it!",
          "explain": "The knight on e5 is pinned to the king, so it is stuck. d4 attacks it with a pawn, and you win the knight: 3 points!",
          "wrong": {
            "Rxe5+": "The pawn on d6 takes your rook. You would lose 5 points for 3."
          }
        },
        {
          "id": "u4-l2-08",
          "fen": "r7/pp1k1ppp/8/8/8/4Q3/PPP2PPP/4K3 b - - 0 1",
          "solutions": [
            "Re8"
          ],
          "hint": "Put your rook on the file where the white queen is stuck in front of the king.",
          "explain": "Re8 pins the queen to the king! If she takes your rook, your king takes her back. You win the queen (9) for a rook (5)."
        },
        {
          "id": "u4-l2-09",
          "fen": "3k4/ppp1q1pp/8/8/7P/8/PP1B1PP1/6K1 w - - 0 1",
          "solutions": [
            "Bg5"
          ],
          "hint": "Which diagonal has the queen and the king lined up?",
          "explain": "Bg5 pins the queen to the king! If she takes your bishop, the pawn on h4 takes her. You win the queen (9) for a bishop (3).",
          "wrong": {
            "Bh6": "The pawn on g7 takes your bishop for free."
          }
        },
        {
          "id": "u4-l2-10",
          "fen": "4kb1r/p2n1pp1/8/8/8/8/PP2BPPP/3R2K1 w - - 0 1",
          "solutions": [
            "Bb5"
          ],
          "hint": "The knight on d7 is guarded only by the king. Pin it, then it is attacked twice!",
          "explain": "Bb5 pins the knight to the king, so it cannot move. Your rook and bishop both attack it, and only the king guards it. You will win the knight: 3 points!",
          "wrong": {
            "Rxd7": "The king takes your rook. You would lose 5 points for 3."
          }
        }
      ]
    },
    {
      "id": "u4-l3",
      "title": "Skewers",
      "prompt": "Find the skewer!",
      "teach": [
        {
          "title": "What is a skewer?",
          "text": "A skewer is a pin in reverse. You attack a big piece (often the king, with check). It must move away, and then you take the piece standing behind it!",
          "fen": "4r3/3k4/8/8/8/8/4B3/4K3 w - - 0 1",
          "highlights": [
            "d7",
            "e8"
          ],
          "arrows": [
            [
              "e2",
              "b5"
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
          "explain": "Rd1+ is a skewer! The king must step aside, and then you take the rook on d8: 5 points."
        },
        {
          "id": "u4-l3-02",
          "fen": "8/pp3ppp/8/8/3k3r/R7/PP3PPP/6K1 w - - 0 1",
          "solutions": [
            "Ra4+"
          ],
          "hint": "Check the king along the 4th row. Is a rook standing behind him?",
          "explain": "Ra4+ is a skewer! The king must step aside, and then you take the rook on h4: 5 points.",
          "wrong": {
            "Rd3+": "The king just takes your rook."
          }
        },
        {
          "id": "u4-l3-03",
          "fen": "r5k1/1pp2ppp/8/8/8/8/1PP2PPP/3K3R b - - 0 1",
          "solutions": [
            "Ra1+"
          ],
          "hint": "Check the white king so that his rook on h1 is lined up behind him.",
          "explain": "Ra1+ is a skewer! The king must step aside, and then you take the rook on h1: 5 points.",
          "wrong": {
            "Rd8+": "That is check, but nothing is behind the king, so you win nothing."
          }
        },
        {
          "id": "u4-l3-04",
          "fen": "1q3k2/p1p2pp1/8/8/8/8/PP3PP1/K6R w - - 0 1",
          "solutions": [
            "Rh8+"
          ],
          "hint": "The black queen is far away on the 8th row. Can your rook check the king along that row?",
          "explain": "Rh8+ is a skewer! The king must step aside, and then you take the queen on b8: 9 points!",
          "wrong": {
            "Rh7": "That does not check the king, so the queen is not in danger."
          }
        },
        {
          "id": "u4-l3-05",
          "fen": "2q5/p2k2pp/8/8/8/8/PP2BPPP/6K1 w - - 0 1",
          "solutions": [
            "Bg4+"
          ],
          "hint": "Check the king so that his queen is lined up behind him.",
          "explain": "Bg4+ is a skewer! The king must step aside, and then your bishop takes the queen on c8. Even if the king takes back, you win 9 points for 3.",
          "wrong": {
            "Bb5+": "That is check, but no piece is behind the king on that line."
          }
        },
        {
          "id": "u4-l3-06",
          "fen": "3q2k1/pp1b1ppp/8/8/8/8/PPP1K1PP/3Q4 b - - 0 1",
          "solutions": [
            "Bg4+"
          ],
          "hint": "Check the white king so that his queen is lined up behind him.",
          "explain": "Bg4+ is a skewer! The king must step aside, and then you take the queen on d1. Even if the king takes back, you win 9 points for 3.",
          "wrong": {
            "Bb5+": "That is check, but the king just steps aside and nothing is behind him."
          }
        },
        {
          "id": "u4-l3-07",
          "fen": "3q4/pp3ppp/8/3k4/8/8/PP3PPP/Q5K1 w - - 0 1",
          "solutions": [
            "Qd1+"
          ],
          "hint": "Check the king so that his queen is lined up behind him.",
          "explain": "Qd1+ is a skewer! The king must step aside, and then you take the queen on d8: 9 points!"
        },
        {
          "id": "u4-l3-08",
          "fen": "1r6/pp3ppp/3k4/8/8/4B3/PP3PPP/6K1 w - - 0 1",
          "solutions": [
            "Bf4+"
          ],
          "hint": "Look along the diagonal: the king is in front and a rook is behind him.",
          "explain": "Bf4+ is a skewer! The king must step aside, and then you take the rook on b8: 5 points.",
          "wrong": {
            "Bc5+": "The king takes your bishop on c5."
          }
        },
        {
          "id": "u4-l3-09",
          "fen": "2b3k1/p4ppp/8/8/8/5K2/PP3P1P/7R b - - 0 1",
          "solutions": [
            "Bb7+"
          ],
          "hint": "Look along the long diagonal: the white king is in front and a rook is behind him.",
          "explain": "Bb7+ is a skewer! The king must step aside, and then you take the rook on h1: 5 points.",
          "wrong": {
            "Bg4+": "The king takes your bishop on g4."
          }
        },
        {
          "id": "u4-l3-10",
          "fen": "4q3/pp3pp1/8/4k3/8/8/PP3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Re1+"
          ],
          "hint": "Check the king so that his queen is lined up behind him on the same file.",
          "explain": "Re1+ is a skewer! The king must step aside, and then you take the queen on e8: 9 points!",
          "wrong": {
            "Rd5+": "The king takes your rook on d5."
          }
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
