export default {
  "id": "u6",
  "title": "Start & Finish",
  "subtitle": "Win in the opening and the endgame",
  "color": "#00b3a4",
  "lessons": [
    {
      "id": "u6-l1",
      "title": "Opening Traps",
      "wrongFallback": "Look for a free piece or a trap first!",
      "prompt": "Find the best move!",
      "teach": [
        {
          "title": "Opening rules",
          "text": "Bring out your knights and bishops, take the centre, and castle early. Keep your queen at home at the start!",
          "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
          "highlights": [
            "e4",
            "f3",
            "c4"
          ],
          "arrows": [
            [
              "g1",
              "f3"
            ],
            [
              "f1",
              "c4"
            ]
          ]
        },
        {
          "title": "Watch f7",
          "text": "At the start, f7 is guarded only by the king. A bishop and a knight aiming at f7 are dangerous. Watch f2 for your own king too!",
          "fen": "r1bqkbnr/ppp2ppp/2np4/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 1 4",
          "highlights": [
            "f7"
          ],
          "arrows": [
            [
              "c4",
              "f7"
            ],
            [
              "g5",
              "f7"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u6-l1-01",
          "fen": "rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
          "solutions": [
            "Nxh4"
          ],
          "hint": "Black's queen came out early. Which of your pieces attacks it?",
          "explain": "Black's queen came out too early. Your knight takes it and nothing can take back: you win 9 points!",
          "wrong": {
            "Nxe5": "That wins a pawn, but Black's queen is hanging. Take the queen instead!"
          },
          "after": [
            [
              "f3",
              "h4"
            ]
          ]
        },
        {
          "id": "u6-l1-02",
          "fen": "rnbqkb1r/pppp1ppp/5n2/4N3/8/8/PPPPQPPP/RNB1KB1R w KQkq - 2 5",
          "solutions": [
            "Nc6+"
          ],
          "hint": "Move the knight and your queen on e2 will look straight at Black's king!",
          "explain": "Knight to c6 uncovers a check from your queen and also attacks Black's queen. After the check, you take her!",
          "wrong": {
            "Nxf7+": "Black's king just takes the knight on f7. Look for a check that also hits the queen."
          },
          "after": [
            [
              "c6",
              "d8"
            ]
          ]
        },
        {
          "id": "u6-l1-03",
          "fen": "r1bqkbnr/1pp2ppp/p1np4/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5",
          "solutions": [
            "Bxf7+",
            "Nxf7"
          ],
          "hint": "Look at f7. Black's king is its only guard, and you have a bishop AND a knight aiming there.",
          "explain": "Taking on f7 wins material! The king can't take back, because your other piece guards f7.",
          "after": [
            [
              "g5",
              "f7"
            ],
            [
              "c4",
              "f7"
            ]
          ]
        },
        {
          "id": "u6-l1-04",
          "fen": "rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6",
          "moves": [
            "Bxf7+",
            "Ke7",
            "Nd5#"
          ],
          "hint": "Black took your queen, but a bishop check changes everything!",
          "hint2": "The king has only one square, e7. Can a knight check it with no escape?",
          "step": "Black's king had to step to e7. Now find the final blow!",
          "explain": "That is Legal's mate! Bishop and knights trap the king on e7. You gave up a queen but won the game.",
          "wrong": {
            "Nxf7": "That takes a pawn, but a bishop check wins the game!"
          },
          "after": [
            [
              "d5",
              "e7"
            ]
          ]
        },
        {
          "id": "u6-l1-05",
          "fen": "r1b1kbnr/ppp1pppp/2nq4/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq - 1 4",
          "solutions": [
            "Bxd6"
          ],
          "hint": "Black's queen stepped onto a square that one of your bishops attacks.",
          "explain": "Black's queen walked into your bishop's attack! A pawn can take back, but you won 9 points for 3.",
          "after": [
            [
              "f4",
              "d6"
            ]
          ]
        },
        {
          "id": "u6-l1-06",
          "fen": "rnbqkb1r/pppp1ppp/8/4p3/4n3/3P1N2/PPP2PPP/RNBQKB1R w KQkq - 0 4",
          "solutions": [
            "dxe4"
          ],
          "hint": "Black's knight just grabbed a pawn. Is anything guarding it?",
          "explain": "Black's knight on e4 had no defenders, so your pawn takes it for free: 3 points!",
          "wrong": {
            "Nxe5": "That wins a pawn, but Black's knight on e4 is free. Take the knight!"
          },
          "after": [
            [
              "d3",
              "e4"
            ]
          ]
        },
        {
          "id": "u6-l1-07",
          "fen": "r1b1kbnr/pppp1ppp/2n5/4p1q1/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4",
          "solutions": [
            "Nxg5"
          ],
          "hint": "Black's queen went on a raid. Which of your pieces attacks g5?",
          "explain": "Black's queen raided too early and landed where your knight attacks. Take her: 9 points, and nothing takes back!",
          "wrong": {
            "d4": "That hits the centre, but Black's queen is hanging. Take it!"
          },
          "after": [
            [
              "f3",
              "g5"
            ]
          ]
        },
        {
          "id": "u6-l1-08",
          "fen": "r1bqkbnr/pppp1ppp/2n5/4Q3/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 0 3",
          "solutions": [
            "Nxe5"
          ],
          "hint": "White's queen is giving check. Can one of your pieces simply take it?",
          "explain": "White's queen grabbed a pawn, but your knight on c6 guards it. Take the queen: 9 points!",
          "wrong": {
            "Nge7": "That blocks the check, but you can simply take the queen!",
            "Qe7": "That blocks the check, but you can simply take the queen for free!"
          },
          "after": [
            [
              "c6",
              "e5"
            ]
          ]
        },
        {
          "id": "u6-l1-09",
          "fen": "r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6",
          "solutions": [
            "Nxd5"
          ],
          "hint": "Look at White's knight on d5. Who is guarding it?",
          "explain": "Your knight takes the free knight on d5! If White's bishop takes your queen, Bb4+ wins White's queen back.",
          "wrong": {
            "h6": "That chases the bishop, but you can just take the free knight on d5!"
          },
          "after": [
            [
              "f6",
              "d5"
            ]
          ]
        },
        {
          "id": "u6-l1-10",
          "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
          "solutions": [
            "g6",
            "Qe7",
            "Qf6",
            "Nh6"
          ],
          "hint": "White's queen and bishop both aim at f7. Guard f7 or block the way!",
          "explain": "White threatened Qxf7, checkmate! Your move stops it. Always check f7 when queen and bishop aim there.",
          "wrong": {
            "Nf6": "That attacks the queen, but Qxf7 is checkmate!",
            "Bc5": "Then White plays Qxf7, and that is checkmate!"
          },
          "after": [
            [
              "h5",
              "f7"
            ]
          ]
        }
      ]
    },
    {
      "id": "u6-l2",
      "title": "Promote!",
      "wrongFallback": "Count the moves each pawn needs.",
      "prompt": "Find the best move!",
      "teach": [
        {
          "title": "Race to the queen",
          "text": "Count how many moves each pawn needs to reach the last row. If you are first, you win the race!",
          "fen": "7k/8/8/P7/7p/8/8/K7 w - - 0 1",
          "highlights": [
            "a5",
            "h4"
          ],
          "labels": {
            "a5": "3",
            "h4": "3"
          },
          "arrows": [
            [
              "a5",
              "a8"
            ],
            [
              "h4",
              "h1"
            ]
          ]
        },
        {
          "title": "The square of the pawn",
          "text": "Draw a box from the pawn to its queening square. If your king can step into the box, it catches the pawn!",
          "fen": "8/8/8/7p/8/4K3/8/k7 w - - 0 1",
          "highlights": [
            "e1",
            "e5",
            "h1",
            "h5"
          ],
          "arrows": [
            [
              "h5",
              "h1"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u6-l2-01",
          "fen": "8/4P1k1/8/8/8/8/5PPP/6K1 w - - 0 1",
          "solutions": [
            "e8=Q"
          ],
          "hint": "Your pawn is one step from the last row. What can it become?",
          "explain": "Your pawn reaches the last row and turns into a queen, the strongest piece! Always pick a queen.",
          "after": [
            [
              "e7",
              "e8"
            ]
          ]
        },
        {
          "id": "u6-l2-02",
          "fen": "4r1k1/3P4/8/8/8/8/5PPP/6K1 w - - 0 1",
          "solutions": [
            "dxe8=Q+"
          ],
          "hint": "Your pawn can capture diagonally and promote at the same time!",
          "explain": "Your pawn takes the rook AND becomes a queen, with check! That wins 5 points and makes a new queen.",
          "wrong": {
            "d8=Q": "Careful! The black rook on e8 takes your new queen."
          },
          "after": [
            [
              "d7",
              "e8"
            ]
          ]
        },
        {
          "id": "u6-l2-03",
          "fen": "7k/8/P7/8/8/7p/8/1K6 w - - 0 1",
          "solutions": [
            "a7"
          ],
          "hint": "Count: how many moves does each pawn need? You move first!",
          "explain": "Both pawns need 2 moves, but you move first. You queen first and can stop Black's pawn!",
          "wrong": {
            "Kc2": "Too slow! Black's pawn queens first."
          },
          "after": [
            [
              "a7",
              "a8"
            ]
          ]
        },
        {
          "id": "u6-l2-04",
          "fen": "8/ppp5/8/PPP5/8/8/8/k6K w - - 0 1",
          "solutions": [
            "b6"
          ],
          "hint": "Push the middle pawn! Black has to take it, and then something gets free.",
          "explain": "A breakthrough! You give up a pawn, but then one of your pawns has a free run to the last row.",
          "wrong": {
            "a6": "Black just takes with the b-pawn and your pawns are stuck.",
            "c6": "Black just takes with the b-pawn and your pawns are stuck."
          },
          "after": [
            [
              "b5",
              "b6"
            ]
          ]
        },
        {
          "id": "u6-l2-05",
          "fen": "8/8/8/4K3/p7/8/8/6k1 w - - 0 1",
          "solutions": [
            "Kd4"
          ],
          "prompt": "Stop the black pawn!",
          "hint": "Draw a box from the pawn down to a1. Step your king into it!",
          "explain": "Your king steps into the pawn's box, so it can catch the pawn. The game is a draw!",
          "wrong": {
            "Kd5": "Too far away! The pawn queens before your king can catch it."
          },
          "highlights": [
            "a4",
            "a1",
            "d1",
            "d4"
          ],
          "after": [
            [
              "e5",
              "d4"
            ]
          ]
        },
        {
          "id": "u6-l2-06",
          "fen": "8/5ppp/8/5PPP/8/8/8/K6k w - - 0 1",
          "solutions": [
            "g6"
          ],
          "hint": "Sacrifice the middle pawn so another pawn can run.",
          "explain": "A breakthrough! You give up a pawn, but one of your pawns gets a free run to the last row.",
          "wrong": {
            "f6": "Black just takes it and your pawns are stuck.",
            "h6": "Black just takes it and your pawns are stuck."
          },
          "after": [
            [
              "g5",
              "g6"
            ]
          ]
        },
        {
          "id": "u6-l2-07",
          "fen": "r3k3/1P6/8/8/8/8/5PPP/6K1 w - - 0 1",
          "solutions": [
            "bxa8=Q+"
          ],
          "hint": "One promotion square is guarded by a rook. Can you capture the rook instead?",
          "explain": "Pawn takes the rook on a8, becomes a queen, and gives check! Promoting on b8 would lose the queen.",
          "wrong": {
            "b8=Q+": "The black rook on a8 takes your new queen on b8!"
          },
          "after": [
            [
              "b7",
              "a8"
            ]
          ]
        },
        {
          "id": "u6-l2-08",
          "fen": "1k6/8/7P/8/8/p7/8/7K b - - 0 1",
          "solutions": [
            "a2"
          ],
          "hint": "Count: how many moves does each pawn need? You move first!",
          "explain": "Both pawns need 2 moves, but you move first. You queen first and can stop White's pawn!",
          "wrong": {
            "Kc7": "Too slow! White's pawn queens first."
          },
          "after": [
            [
              "a2",
              "a1"
            ]
          ]
        },
        {
          "id": "u6-l2-09",
          "fen": "6K1/8/8/P7/4k3/8/8/8 b - - 0 1",
          "solutions": [
            "Kd5"
          ],
          "prompt": "Stop the white pawn!",
          "hint": "Draw a box from the pawn up to a8. Step your king into it!",
          "explain": "Your king steps into the pawn's box, so it can catch the pawn. The game is a draw!",
          "wrong": {
            "Kd4": "Too far away! The pawn queens before your king can catch it."
          },
          "highlights": [
            "a5",
            "a8",
            "d8",
            "d5"
          ],
          "after": [
            [
              "e4",
              "d5"
            ]
          ]
        },
        {
          "id": "u6-l2-10",
          "fen": "k6K/8/8/8/5ppp/8/5PPP/8 b - - 0 1",
          "solutions": [
            "g3"
          ],
          "hint": "Sacrifice the middle pawn so another pawn can run.",
          "explain": "A breakthrough! You give up a pawn, but one of your pawns gets a free run to the last row.",
          "wrong": {
            "f3": "White just takes it and your pawns are stuck.",
            "h3": "White just takes it and your pawns are stuck."
          },
          "after": [
            [
              "g4",
              "g3"
            ]
          ]
        }
      ]
    },
    {
      "id": "u6-l3",
      "title": "Endgame Mates",
      "wrongFallback": "Check: does Black still have a legal move?",
      "prompt": "Find the best move!",
      "teach": [
        {
          "title": "Stalemate is a draw!",
          "text": "If the player to move has NO legal move and is NOT in check, it's stalemate: a draw, even if you have a queen!",
          "fen": "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1",
          "highlights": [
            "h8"
          ],
          "arrows": [
            [
              "f7",
              "g8"
            ],
            [
              "g6",
              "h7"
            ]
          ]
        },
        {
          "title": "Mate with a queen or rook",
          "text": "Use your king to take squares away, then check with your queen or rook. Before each move ask: can Black still move?",
          "fen": "k7/8/1K6/8/8/8/8/6Q1 w - - 0 1",
          "highlights": [
            "a8",
            "a7",
            "b7",
            "b8"
          ],
          "arrows": [
            [
              "g1",
              "g8"
            ]
          ]
        }
      ],
      "puzzles": [
        {
          "id": "u6-l3-01",
          "fen": "k7/8/K7/8/8/8/6R1/8 w - - 0 1",
          "solutions": [
            "Rg8#"
          ],
          "hint": "Your king guards a7 and b7. Put the rook on the back row with check!",
          "explain": "Rook to g8 is checkmate! Your king covers a7 and b7, and the rook covers the whole back row.",
          "wrong": {
            "Rb2": "Oh no — that's stalemate! Black has no moves but isn't in check, so it's a draw.",
            "Rg7": "Not mate: Black's king slips away to b8."
          },
          "after": [
            [
              "g8",
              "a8"
            ]
          ]
        },
        {
          "id": "u6-l3-02",
          "fen": "6k1/8/6KQ/8/8/8/8/8 w - - 0 1",
          "solutions": [
            "Qg7#"
          ],
          "hint": "Put your queen right next to the king, guarded by your own king!",
          "explain": "Queen to g7 is checkmate! Your king guards the queen, so Black's king cannot take it.",
          "wrong": {
            "Kf6": "Oh no — that's stalemate! Black has no moves but isn't in check, so it's a draw.",
            "Qh7+": "Check, but the king escapes to f8."
          },
          "after": [
            [
              "g7",
              "g8"
            ]
          ]
        },
        {
          "id": "u6-l3-03",
          "fen": "k1K5/8/8/8/8/8/8/4R3 w - - 0 1",
          "solutions": [
            "Ra1#"
          ],
          "hint": "Which file does the black king stand on? Check along it!",
          "explain": "Rook to a1 is checkmate! The rook checks along the a-file and your king covers b7 and b8.",
          "wrong": {
            "Re7": "Oh no — that's stalemate! Black has no moves but isn't in check, so it's a draw."
          },
          "after": [
            [
              "a1",
              "a8"
            ]
          ]
        },
        {
          "id": "u6-l3-04",
          "fen": "8/8/8/7Q/8/4K3/8/6k1 w - - 0 1",
          "moves": [
            "Kf3",
            "Kf1",
            "Qh1#"
          ],
          "hint": "Don't rush the queen! Bring your king closer first.",
          "hint2": "The king has only one square left. Where can your queen check it?",
          "step": "Black's king had only one square: f1. Now finish it!",
          "explain": "Your king stepped closer, the black king had to go to f1, and the queen on h1 is checkmate!",
          "wrong": {
            "Qh3+": "Check, but the king can escape. Find a check with no escape!",
            "Qh3": "Oh no — that's stalemate! Black has no moves but isn't in check, so it's a draw."
          },
          "after": [
            [
              "h5",
              "h1"
            ]
          ]
        },
        {
          "id": "u6-l3-05",
          "fen": "6k1/8/4K3/8/7Q/8/8/8 w - - 0 1",
          "solutions": [
            "Kf6"
          ],
          "prompt": "Win without stalemate!",
          "hint": "Careful! Black must always have a legal move. Move your king closer.",
          "explain": "Kf6 keeps Black's king moving, and next the queen mates on h8. Queen to h6 would be stalemate!",
          "wrong": {
            "Qh6": "Oh no — that's stalemate! Black has no moves but isn't in check, so it's a draw."
          },
          "after": [
            [
              "e6",
              "f6"
            ]
          ]
        },
        {
          "id": "u6-l3-06",
          "fen": "6k1/8/5K2/8/8/8/8/2R5 w - - 0 1",
          "moves": [
            "Rh1",
            "Kf8",
            "Rh8#"
          ],
          "hint": "Take away the h-file first, so the king has only one square left.",
          "hint2": "The king is on f8 now. Check it on the back row!",
          "step": "Black's king had only one move: f8. Now find the mate!",
          "explain": "The rook cuts off the h-file, the king must go to f8, then the rook on h8 is checkmate!",
          "wrong": {
            "Rc8+": "Check, but the king slips away to h7."
          },
          "after": [
            [
              "h1",
              "h8"
            ]
          ]
        },
        {
          "id": "u6-l3-07",
          "fen": "k7/2K5/8/8/7Q/8/8/8 w - - 0 1",
          "solutions": [
            "Qa4#"
          ],
          "hint": "Check the king on the a-file. Your king guards b7 and b8!",
          "explain": "Queen to a4 is checkmate! She checks along the a-file and your king covers the squares next to it.",
          "wrong": {
            "Qf2": "Oh no — that's stalemate! Black has no moves but isn't in check, so it's a draw.",
            "Qd4": "Oh no — that's stalemate! Black has no moves but isn't in check, so it's a draw."
          },
          "after": [
            [
              "a4",
              "a8"
            ]
          ]
        },
        {
          "id": "u6-l3-08",
          "fen": "8/8/8/8/8/2k4q/8/3K4 b - - 0 1",
          "solutions": [
            "Qf1#"
          ],
          "hint": "Which row is the white king on? Check along it!",
          "explain": "Queen to f1 is checkmate! The queen checks along the back row and your king covers the squares above.",
          "wrong": {
            "Qe3": "Oh no — that's stalemate! White has no moves but isn't in check, so it's a draw."
          },
          "after": [
            [
              "f1",
              "d1"
            ]
          ]
        },
        {
          "id": "u6-l3-09",
          "fen": "7K/1r6/5k2/8/8/8/8/8 b - - 0 1",
          "moves": [
            "Kg6",
            "Kg8",
            "Rb8#"
          ],
          "hint": "Bring your king closer, so the white king runs out of squares.",
          "hint2": "The white king must be on g8. Check it on the back row!",
          "step": "White's king had only one move: g8. Now find the mate!",
          "explain": "Your king stepped closer, White's king had to go to g8, and the rook on b8 is checkmate!",
          "wrong": {
            "Rg7": "Oh no — that's stalemate! White has no moves but isn't in check, so it's a draw."
          },
          "after": [
            [
              "b7",
              "b8"
            ]
          ]
        },
        {
          "id": "u6-l3-10",
          "fen": "8/8/8/8/q7/7K/8/5k2 b - - 0 1",
          "solutions": [
            "Kf2"
          ],
          "prompt": "Win without stalemate!",
          "hint": "Careful! White must always have a legal move. Move your king closer.",
          "explain": "Kf2 keeps White moving, and next the queen mates. Queen to f4 would be stalemate!",
          "wrong": {
            "Qf4": "Oh no — that's stalemate! White has no moves but isn't in check, so it's a draw."
          },
          "after": [
            [
              "f1",
              "f2"
            ]
          ]
        }
      ]
    },
    {
      "id": "u6-review",
      "title": "Unit Challenge",
      "review": true
    }
  ]
};
