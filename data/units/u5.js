export default {
  "id": "u5",
  "title": "Sharper Tricks",
  "subtitle": "Discover, remove, and checkmate",
  "color": "#ff4b8b",
  "lessons": [
    {
      "id": "u5-l1",
      "title": "Discovered Attacks",
      "prompt": "Move one piece to unleash another!",
      "wrongFallback": "Not quite. Which piece is blocking a friend?",
      "teach": [
        {
          "title": "Move out of the way!",
          "text": "Your knight blocks your rook. Move the knight, and the rook suddenly attacks the king. That is a discovered check!",
          "fen": "4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1",
          "highlights": [
            "e4",
            "e8"
          ],
          "arrows": [
            [
              "e1",
              "e8"
            ]
          ]
        },
        {
          "title": "Two threats at once",
          "text": "The piece that moves can attack something too! Black can only fix one problem, so you win the other.",
          "fen": "3qk3/8/8/4N3/8/8/8/4R1K1 w - - 0 1",
          "highlights": [
            "d8",
            "e8"
          ],
          "arrows": [
            [
              "e5",
              "c6"
            ],
            [
              "c6",
              "d8"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u5-l1-01",
          "fen": "4k3/pp3ppp/2q5/4N3/8/8/PP3PPP/4R1K1 w - - 0 1",
          "solutions": [
            "Nxc6+"
          ],
          "hint": "Your knight blocks your rook. Can the knight grab something big?",
          "explain": "Your knight takes the queen with check from your rook. The pawn cannot take back: Black must save the king first!",
          "wrong": {
            "Nxf7+": "Also check, but the king just takes your knight! Look for a bigger prize."
          },
          "after": [
            [
              "e1",
              "e8"
            ]
          ]
        },
        {
          "id": "u5-l1-02",
          "fen": "8/ppp2pk1/3n4/4P3/8/8/PB3PPP/6K1 w - - 0 1",
          "solutions": [
            "exd6+"
          ],
          "hint": "Your pawn is blocking your bishop. Can the pawn capture something and open the line?",
          "explain": "Your pawn takes the knight and your bishop gives check. The pawn on c7 cannot take back: Black must save the king!",
          "wrong": {
            "e6+": "That is check too, but now your pawn does not attack the knight. Capture it!"
          },
          "after": [
            [
              "b2",
              "g7"
            ]
          ]
        },
        {
          "id": "u5-l1-03",
          "fen": "4r2k/4qp1p/6p1/4R3/8/8/1B3PPP/6K1 w - - 0 1",
          "solutions": [
            "Rxe7+"
          ],
          "hint": "Your rook blocks your bishop. Can the rook take something big?",
          "explain": "Your rook takes the queen and your bishop gives check. The rook on e8 cannot take back: Black must save the king!",
          "after": [
            [
              "b2",
              "h8"
            ]
          ]
        },
        {
          "id": "u5-l1-04",
          "fen": "7k/6pp/4qp2/4N3/8/8/5PPP/4R1K1 w - - 0 1",
          "solutions": [
            "Ng6+"
          ],
          "hint": "Your knight is blocking your rook. Move it with check!",
          "explain": "Knight check! The pawn takes it or the king moves, but either way your rook now takes the queen on e6.",
          "wrong": {
            "Nf7+": "Check, but the queen just takes your knight.",
            "Nc6": "Then the black queen takes your rook on e1, and that is checkmate!",
            "Nd3": "Then the black queen takes your rook with check. Move the knight with check instead!",
            "Nf3": "Then the black queen takes your rook with check. Move the knight with check instead!"
          },
          "after": [
            [
              "e1",
              "e6"
            ]
          ]
        },
        {
          "id": "u5-l1-05",
          "fen": "4q1k1/5ppp/8/8/4B3/8/5PPP/4R1K1 w - - 0 1",
          "solutions": [
            "Bxh7+"
          ],
          "hint": "Your rook and the black queen face each other, but your bishop is in the way. Move it with check!",
          "explain": "Your bishop steps off the e-file with check, so your rook attacks the queen. Black must save the king, and you take the queen!",
          "wrong": {
            "Bd5": "Then the black queen takes your rook on e1, and that is checkmate!"
          },
          "after": [
            [
              "e1",
              "e8"
            ]
          ]
        },
        {
          "id": "u5-l1-06",
          "fen": "3rk3/pp1p2pp/8/4N3/8/8/PP3PPP/4R1K1 w - - 0 1",
          "moves": [
            "Nc6+",
            "Kf8",
            "Nxd8"
          ],
          "hint": "Your knight blocks your rook. Where can it jump to uncover check AND attack a rook?",
          "hint2": "Now your knight is attacking a rook. Take it!",
          "step": "The king stepped aside. Now your knight attacks the rook on d8!",
          "explain": "Moving the knight uncovered check from your rook. When the king moved, your knight took the rook on d8: 5 points!",
          "wrong": {
            "Nxd7+": "A pawn, but the king can take your knight."
          }
        },
        {
          "id": "u5-l1-07",
          "fen": "6k1/pp2q1pp/8/3P4/8/1B6/PP3PPP/6K1 w - - 0 1",
          "moves": [
            "d6+",
            "Kf8",
            "dxe7+"
          ],
          "hint": "Your pawn blocks your bishop. Which pawn push gives check AND attacks the queen?",
          "hint2": "The king moved away. Now take the queen with your pawn!",
          "step": "The king stepped away. Now your pawn attacks the queen on e7!",
          "explain": "Your pawn moved out of the way with check from your bishop, and it attacked the queen too. Then it took the queen!"
        },
        {
          "id": "u5-l1-08",
          "fen": "6k1/1b3ppp/8/8/4r3/6P1/4QP1P/4R2K b - - 0 1",
          "solutions": [
            "Rxe2+"
          ],
          "hint": "Your rook blocks your bishop. Can the rook take something big?",
          "explain": "Your rook takes the queen and your bishop gives check. The rook on e1 cannot take back: White must save the king!",
          "after": [
            [
              "b7",
              "h1"
            ]
          ]
        },
        {
          "id": "u5-l1-09",
          "fen": "6k1/pb3ppp/8/8/4p3/8/PP1Q1PKP/8 b - - 0 1",
          "solutions": [
            "e3+"
          ],
          "hint": "Your pawn blocks your bishop. Can it step aside with check and attack something at the same time?",
          "explain": "Your pawn steps out of the way with check and attacks the queen on d2. White must save the king, then you take the queen!",
          "after": [
            [
              "e3",
              "d2"
            ]
          ]
        },
        {
          "id": "u5-l1-10",
          "fen": "4r1k1/5ppp/8/8/4n3/4QP2/6PP/7K b - - 0 1",
          "solutions": [
            "Ng3+"
          ],
          "hint": "Your knight is blocking your rook. Move it with check!",
          "explain": "Knight check! The pawn takes it or the king moves, but either way your rook now takes the queen on e3.",
          "wrong": {
            "Nf2+": "Check, but the queen just takes your knight.",
            "Nf6": "Your rook attacks the queen, but she takes your rook first, with check!",
            "Nd6": "Your rook attacks the queen, but she takes your rook first, with check!"
          },
          "after": [
            [
              "e8",
              "e3"
            ]
          ]
        }
      ]
    },
    {
      "id": "u5-l2",
      "title": "Remove the Defender",
      "prompt": "Take away the guard, then win the piece!",
      "wrongFallback": "Not quite. Which piece is guarding the target?",
      "teach": [
        {
          "title": "Who is guarding it?",
          "text": "A guarded piece is not free: if you take it, the guard takes back. So take the guard away first!",
          "fen": "6k1/6pp/4p3/3n4/6B1/8/8/3R2K1 w - - 0 1",
          "highlights": [
            "e6",
            "d5"
          ],
          "labels": {
            "d5": "3",
            "e6": "1"
          },
          "arrows": [
            [
              "g4",
              "e6"
            ],
            [
              "d1",
              "d5"
            ]
          ]
        },
        {
          "title": "Take, take back, win!",
          "text": "Take the guard. Black takes back. Now the piece it guarded is all alone, and you win it!",
          "fen": "6k1/6p1/5n2/3b2B1/8/8/8/3R2K1 w - - 0 1",
          "highlights": [
            "f6",
            "d5"
          ],
          "arrows": [
            [
              "g5",
              "f6"
            ],
            [
              "d1",
              "d5"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u5-l2-01",
          "fen": "8/3N4/1p2k2p/1pn5/7P/R2b4/1K6/8 w - - 0 1",
          "moves": [
            "Nxc5+",
            "bxc5",
            "Rxd3"
          ],
          "hint": "Which black piece is guarding the bishop on d3? Can you take it?",
          "hint2": "The guard is gone. Which black piece is all alone now?",
          "step": "Black took back. Now nothing guards the bishop on d3!",
          "explain": "Your knight took the guard with check. Black took back, but then your rook won the lonely bishop on d3.",
          "wrong": {
            "Rxd3": "The knight on c5 takes your rook, with check! Take that knight first."
          },
          "after": [
            [
              "a3",
              "d3"
            ]
          ]
        },
        {
          "id": "u5-l2-02",
          "fen": "8/2B1k3/3n1p1p/1b6/8/2P5/3K4/5B2 w - - 0 1",
          "moves": [
            "Bxd6+",
            "Kxd6",
            "Bxb5"
          ],
          "hint": "The knight on d6 guards the bishop on b5. How can you take that knight?",
          "hint2": "Nothing guards the bishop on b5 now. Take it!",
          "step": "The king took back. Now nothing guards the bishop on b5!",
          "explain": "Your bishop took the guard with check. The king took back, but your other bishop then won the lonely bishop on b5.",
          "wrong": {
            "Bxb5": "The knight on d6 takes back, so you only swap bishops. Take the knight first!"
          },
          "after": [
            [
              "f1",
              "b5"
            ]
          ]
        },
        {
          "id": "u5-l2-03",
          "fen": "8/k2Np3/1n2n3/2p5/b6P/R7/7P/6K1 w - - 0 1",
          "moves": [
            "Nxb6",
            "Kxb6",
            "Rxa4"
          ],
          "hint": "The knight on b6 guards the bishop on a4. How can you take that knight?",
          "hint2": "Nothing guards the bishop on a4 now. Take it with your rook!",
          "step": "The king took back. Now the bishop on a4 has no guard!",
          "explain": "Your knight took the guard. The king took back, and then your rook took the lonely bishop on a4.",
          "wrong": {
            "Rxa4+": "The knight on b6 takes your rook! Take that knight first."
          },
          "after": [
            [
              "a3",
              "a4"
            ]
          ]
        },
        {
          "id": "u5-l2-04",
          "fen": "8/1pb5/1B1k4/n3b2R/8/5K2/5P2/8 w - - 0 1",
          "moves": [
            "Bxc7+",
            "Kxc7",
            "Rxe5"
          ],
          "hint": "The king guards the bishop on e5. Can you take something with check, so the king has to move?",
          "hint2": "The king left! Now take the bishop on e5.",
          "step": "The king took the bishop. But now nothing guards the bishop on e5!",
          "explain": "Your bishop took with check, and the king took it back. But that king was guarding e5! Your rook wins the bishop.",
          "wrong": {
            "Rxe5": "Then the bishop on c7 takes your bishop on b6, and you only swap. Take that bishop with check first!",
            "Bxa5": "The bishop on c7 takes yours right back, and e5 is still guarded."
          },
          "after": [
            [
              "h5",
              "e5"
            ]
          ]
        },
        {
          "id": "u5-l2-05",
          "fen": "3k4/1pNp4/4np2/8/1P3r2/7K/4N1P1/8 w - - 0 1",
          "moves": [
            "Nxe6+",
            "dxe6",
            "Nxf4"
          ],
          "hint": "The knight on e6 guards the rook on f4. Can you take that knight with check?",
          "hint2": "The rook has no guard now. Take it with your other knight!",
          "step": "A pawn took back. Now nothing guards the rook on f4!",
          "explain": "Your knight took the guard with check and a pawn took back. Then your other knight took the lonely rook: 5 points!",
          "wrong": {
            "Nxf4": "The knight on e6 takes back with check, then your knight on c7 is lost too."
          },
          "after": [
            [
              "e2",
              "f4"
            ]
          ]
        },
        {
          "id": "u5-l2-06",
          "fen": "8/r2k4/2n5/pNn5/4B3/P1P5/2K4P/8 w - - 0 1",
          "moves": [
            "Bxc6+",
            "Kxc6",
            "Nxa7+"
          ],
          "hint": "Your knight attacks the rook on a7. Which black piece guards it?",
          "hint2": "The guard is gone. Take the rook with your knight!",
          "step": "The king took the bishop. Now nothing guards the rook on a7!",
          "explain": "Your bishop took the guard with check. The king took back, but your knight then took the rook on a7, with check again!",
          "wrong": {
            "Nxa7": "The knight on c6 guards the rook and takes your knight."
          },
          "after": [
            [
              "b5",
              "a7"
            ]
          ]
        },
        {
          "id": "u5-l2-07",
          "fen": "8/N6B/2r1k3/1bp5/7P/P1Kb2P1/8/8 w - - 0 1",
          "moves": [
            "Bxd3",
            "Bxd3",
            "Nxc6"
          ],
          "hint": "The bishop on b5 guards the rook on c6. Can you lure that bishop away?",
          "hint2": "The bishop left, so the rook is alone. Take it with your knight!",
          "step": "The bishop took back. Now nothing guards the rook on c6!",
          "explain": "Your bishop took the bishop on d3. The black bishop took back, but it was guarding the rook on c6, so your knight took the rook.",
          "wrong": {
            "Nxc6": "Then the bishop on d3 takes your bishop on h7! Swap those bishops first.",
            "Kxd3": "You get a bishop, but the rook on c6 runs away. Grab the rook, it is worth more!"
          },
          "after": [
            [
              "a7",
              "c6"
            ]
          ]
        },
        {
          "id": "u5-l2-08",
          "fen": "6n1/k7/1p5B/5b2/6N1/5K2/3P1P2/8 b - - 0 1",
          "moves": [
            "Bxg4+",
            "Kxg4",
            "Nxh6+"
          ],
          "hint": "The knight on g4 guards the bishop on h6. Can you take that knight with check?",
          "hint2": "The guard is gone. Take the bishop on h6 with your knight!",
          "step": "The king took back. Now nothing guards the bishop on h6!",
          "explain": "Your bishop took the guard with check. The king took back, but your knight then took the bishop on h6, with check again!",
          "wrong": {
            "Nxh6": "The knight on g4 guards that bishop, so it takes your knight."
          },
          "after": [
            [
              "g8",
              "h6"
            ]
          ]
        },
        {
          "id": "u5-l2-09",
          "fen": "8/2b5/p5k1/8/3nP3/5N2/3K2PB/8 b - - 0 1",
          "moves": [
            "Nxf3+",
            "gxf3",
            "Bxh2"
          ],
          "hint": "The knight on f3 guards the bishop on h2. Can you take that knight with check?",
          "hint2": "The guard is gone. Take the bishop on h2!",
          "step": "A pawn took back. Now nothing guards the bishop on h2!",
          "explain": "Your knight took the guard with check and a pawn took back. Then your bishop won the lonely bishop on h2.",
          "wrong": {
            "Bxh2": "The knight on f3 can take back, so you only swap pieces. Take that knight first!"
          },
          "after": [
            [
              "c7",
              "h2"
            ]
          ]
        },
        {
          "id": "u5-l2-10",
          "fen": "8/1k6/3p4/1p6/P4pn1/6B1/3K1P1N/8 b - - 0 1",
          "moves": [
            "fxg3",
            "fxg3",
            "Nxh2"
          ],
          "hint": "The bishop on g3 guards the knight on h2. How can you take that bishop?",
          "hint2": "The knight on h2 has no guard now. Take it!",
          "step": "A pawn took back. Now nothing guards the knight on h2!",
          "explain": "Your pawn took the bishop that guarded the knight. A pawn took back, and then your knight won the lonely knight on h2.",
          "wrong": {
            "Nxh2": "The bishop on g3 takes your knight back. Take the bishop first!"
          },
          "after": [
            [
              "g4",
              "h2"
            ]
          ]
        }
      ]
    },
    {
      "id": "u5-l3",
      "title": "Mate in Two",
      "prompt": "Find checkmate in two moves!",
      "wrongFallback": "Not quite. Look for a forcing check first!",
      "teach": [
        {
          "title": "Mate in two",
          "text": "You move, Black answers, then you checkmate. Start with a check: the king has very few ways to answer!",
          "fen": "3k3N/2pp4/1pR5/8/P7/1K6/6Q1/8 w - - 0 1",
          "highlights": [
            "d8"
          ],
          "arrows": [
            [
              "g2",
              "g8"
            ]
          ]
        },
        {
          "title": "Forced answers",
          "text": "When Black can only block or step one way, you know what comes next. Plan the checkmate before you start!",
          "fen": "7k/6pp/4rpp1/1Q6/1K6/6R1/8/6R1 w - - 0 1",
          "highlights": [
            "h8"
          ],
          "arrows": [
            [
              "b5",
              "b8"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u5-l3-01",
          "fen": "5k2/1n2p1p1/5p2/8/R1Q5/8/KP6/8 w - - 0 1",
          "moves": [
            "Ra8+",
            "Nd8",
            "Rxd8#"
          ],
          "hint": "Start with a rook check along the top row. Black has only one way to answer!",
          "hint2": "The knight blocked. Take it with the rook: is the king stuck?",
          "step": "The knight had to block. Now find the checkmate!",
          "explain": "Rook check! The knight must block, then your rook takes it: checkmate. Your queen covers f7, so the king cannot run.",
          "wrong": {
            "Qc8+": "Check, but the king just walks to f7."
          }
        },
        {
          "id": "u5-l3-02",
          "fen": "4k3/3pp3/4pp2/8/8/R7/1K5Q/8 w - - 0 1",
          "moves": [
            "Ra8+",
            "Kf7",
            "Qh7#"
          ],
          "hint": "Black's own pawns box the king in. A rook check on its back row leaves one square!",
          "hint2": "The king is on f7. Find the queen move that checkmates!",
          "step": "The king had to step to f7. Now find the checkmate!",
          "explain": "Rook check pushes the king to f7. Then the queen on h7 is checkmate: the rook guards the top row, the queen covers g6, g7 and g8."
        },
        {
          "id": "u5-l3-03",
          "fen": "7k/6p1/5ppp/3Q4/6P1/2P5/1RK5/8 w - - 0 1",
          "moves": [
            "Rb8+",
            "Kh7",
            "Qg8#"
          ],
          "hint": "Find a rook check where the king has just one square to run to.",
          "hint2": "The king is on h7. Which queen move is checkmate, with the rook guarding it?",
          "step": "The king had to go to h7. Now find the checkmate!",
          "explain": "Rook check, and the king must go to h7. Then your queen lands on g8, guarded by the rook: checkmate!",
          "wrong": {
            "Qg8+": "Check, but the king takes your queen. Nothing guards g8 yet!"
          }
        },
        {
          "id": "u5-l3-04",
          "fen": "3k4/4pp2/3p1p2/8/6R1/2Q2P2/BK6/8 w - - 0 1",
          "moves": [
            "Rg8+",
            "Kd7",
            "Qc8#"
          ],
          "hint": "A rook check along the 8th row leaves the king one square. Which rook move?",
          "hint2": "The king is on d7. Which queen move is checkmate, guarded by the rook?",
          "step": "The king had to step to d7. Now find the checkmate!",
          "explain": "Rook check forces the king to d7. Then the queen goes to c8, guarded by the rook, and your bishop covers e6: checkmate!",
          "wrong": {
            "Qc8+": "Check, but the king takes your queen. Nothing guards c8 yet!"
          }
        },
        {
          "id": "u5-l3-05",
          "fen": "3r3k/pp4pp/7N/8/2Q5/8/PP3PPP/6K1 w - - 0 1",
          "moves": [
            "Qg8+",
            "Rxg8",
            "Nf7#"
          ],
          "hint": "Can your queen check where the rook has to take her? Then the king is boxed in!",
          "hint2": "The rook took your queen. Now the king is trapped by its own pieces. Which knight move gives check?",
          "step": "Black had to take your queen. Now the king cannot move at all!",
          "explain": "Queen sacrifice! The rook had to take, so the king was boxed in by its own pieces. Your knight checks: checkmate!",
          "wrong": {
            "Nf7+": "Check, but the king slips out to g8. Try your queen first!"
          }
        },
        {
          "id": "u5-l3-06",
          "fen": "4k3/3p1p2/5Qp1/1N6/8/P7/5P1N/6K1 w - - 0 1",
          "moves": [
            "Nd6+",
            "Kf8",
            "Qxf7#"
          ],
          "hint": "Start with a knight check. The king has only one square to go to.",
          "hint2": "The king is on f8. Which pawn can your queen take for checkmate?",
          "step": "The king had to step to f8. Now find the checkmate!",
          "explain": "Knight check forces the king to f8. Then your queen takes the pawn on f7, guarded by the knight: checkmate!",
          "wrong": {
            "Qxf7+": "Check, but the king takes your queen. Nothing guards f7 yet!",
            "Nc7+": "Check, but from there your knight does not guard the pawn on f7. Try the other knight check!"
          }
        },
        {
          "id": "u5-l3-07",
          "fen": "k7/p6n/1pp5/2Q5/8/2R5/8/2K5 w - - 0 1",
          "moves": [
            "Qxc6+",
            "Kb8",
            "Qc8#"
          ],
          "hint": "Start by capturing with check. The king will have only one square.",
          "hint2": "The king is on b8. Which queen move is checkmate, guarded by the rook?",
          "step": "The king had to step to b8. Now find the checkmate!",
          "explain": "Your queen takes with check, and the king must go to b8. Then the queen goes to c8, guarded by the rook: checkmate!"
        },
        {
          "id": "u5-l3-08",
          "fen": "8/8/1q2k3/7n/4r3/5P1P/6P1/7K b - - 0 1",
          "moves": [
            "Re1+",
            "Kh2",
            "Qg1#"
          ],
          "hint": "Start with a rook check on White's back row. White has only one move!",
          "hint2": "The king is on h2. Which queen move is checkmate, guarded by the rook?",
          "step": "The king had to step to h2. Now find the checkmate!",
          "explain": "Rook check forces the king to h2. Then your queen lands on g1, guarded by the rook, and the knight covers g3: checkmate!",
          "wrong": {
            "Qg1+": "Check, but the king takes your queen. Nothing guards g1 yet!"
          }
        },
        {
          "id": "u5-l3-09",
          "fen": "8/4p3/8/2k4p/1r3q2/8/4PP1P/5K2 b - - 0 1",
          "moves": [
            "Rb1+",
            "Kg2",
            "Qg4#"
          ],
          "hint": "Look for a rook check on White's back row. White has only one move!",
          "hint2": "The king is on g2. Which queen move is checkmate?",
          "step": "The king had to step to g2. Now find the checkmate!",
          "explain": "Rook check forces the king to g2. Then queen to g4 is checkmate: the rook covers the back row, the queen g3, f3 and h3.",
          "wrong": {
            "Qxf2+": "Check, but the king takes your queen. Nothing guards f2!"
          }
        },
        {
          "id": "u5-l3-10",
          "fen": "k3r3/8/6r1/4q1p1/3P4/5P1P/5K2/8 b - - 0 1",
          "moves": [
            "Qe1+",
            "Kg2",
            "Re2#"
          ],
          "hint": "Start with a queen check on White's back row. Your rook guards the queen!",
          "hint2": "The king is on g2. Which rook move is checkmate?",
          "step": "The king had to step to g2. Now find the checkmate!",
          "explain": "Queen check forces the king to g2 (your rook guards the queen). Then the rook swings to e2: checkmate!",
          "wrong": {
            "Qxd4+": "Check, but the king has more than one escape."
          }
        }
      ]
    },
    {
      "id": "u5-review",
      "title": "Unit Challenge",
      "review": true
    }
  ]
};
