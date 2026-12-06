export default {
  id: "u1",
  title: "Piece Power",
  subtitle: "Learn what your pieces are worth",
  color: "#58cc02",
  lessons: [
    {
      id: "u1-l1",
      title: "Free Pieces",
      prompt: "Capture the free piece!",
      teach: [
        {
          "title": "What are pieces worth?",
          "text": "Every piece has points: Pawn = 1, Knight = 3, Bishop = 3, Rook = 5, Queen = 9. The King is priceless. Never lose him!",
          "fen": "6k1/8/8/8/8/8/PNBRQ3/4K3 w - - 0 1",
          "highlights": [
            "a2",
            "b2",
            "c2",
            "d2",
            "e2"
          ]
        },
        {
          "title": "Free pieces",
          "text": "A piece that nobody guards is free. Take it and you win points for nothing! Always check first: can they take back?",
          "fen": "4k3/ppp2ppp/8/3b4/5N2/8/PPP2PPP/4K3 w - - 0 1",
          "highlights": [
            "d5"
          ],
          "arrows": [
            [
              "f4",
              "d5"
            ]
          ]
        }
      ],
      puzzles: [
        {
          "id": "u1-l1-01",
          "fen": "4k3/pp3ppp/8/4n3/8/3N4/PP3PPP/4K3 w - - 0 1",
          "solutions": [
            "Nxe5"
          ],
          "hint": "Which black piece has nobody guarding it?",
          "explain": "The knight on e5 had no guards, so you won 3 points for free!"
        },
        {
          "id": "u1-l1-02",
          "fen": "4k3/pp3ppp/8/8/3b4/2N5/P4PPP/4K3 b - - 0 1",
          "solutions": [
            "Bxc3+"
          ],
          "hint": "One of White's pieces is just sitting there with no guard.",
          "explain": "Nothing guards the knight on c3, so your bishop took it for free (3 points). It even gave check!",
          "wrong": {
            "Bxf2+": "Check looks fun, but the king just takes your bishop (3) for a pawn (1)!"
          }
        },
        {
          "id": "u1-l1-03",
          "fen": "2kr4/ppp2p2/8/8/1b6/8/PP1Q1PP1/2K5 w - - 0 1",
          "solutions": [
            "Qxb4"
          ],
          "hint": "Your queen can take two black pieces. Does a friend guard each one?",
          "explain": "Nobody guards the bishop on b4, so your queen won 3 points for free!",
          "wrong": {
            "Qxd8+": "The rook on d8 is guarded by the king on c8. You'd lose your queen (9) for a rook (5)!"
          }
        },
        {
          "id": "u1-l1-04",
          "fen": "4k3/pp4pp/2b1r3/8/3N4/8/PP3PPP/2K5 w - - 0 1",
          "solutions": [
            "Nxe6"
          ],
          "hint": "Look for a piece that no other black piece is guarding.",
          "explain": "Nothing guards the rook on e6, so your knight won 5 points for free!",
          "wrong": {
            "Nxc6": "The bishop on c6 is guarded by the pawn on b7 (and the rook on e6). You'd just swap a knight for a bishop (3 for 3), and the free rook is still waiting!"
          }
        },
        {
          "id": "u1-l1-05",
          "fen": "r4rk1/pp3p1p/6p1/3pb3/8/2Q5/PP3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Qxe5"
          ],
          "hint": "Two black pieces have no guards. Which one is the bigger prize?",
          "explain": "Nobody guards the bishop on e5, so your queen won 3 points for free, and it was attacking your queen too!",
          "wrong": {
            "Rxd5": "That only wins a pawn (1), and then the bishop on e5 could take your queen on c3!"
          }
        },
        {
          "id": "u1-l1-06",
          "fen": "2kr4/pp4p1/4n3/8/8/2N5/PP3PPP/2K1R3 w - - 0 1",
          "solutions": [
            "Rxe6"
          ],
          "hint": "Your rook can see a black piece with no guards. Which one?",
          "explain": "Nothing guards the knight on e6, so your rook took it for free (3 points)!"
        },
        {
          "id": "u1-l1-07",
          "fen": "r4rk1/pp3ppp/2p5/4p3/3B4/8/PP3PPP/R4RK1 b - - 0 1",
          "solutions": [
            "exd4"
          ],
          "hint": "Is one of White's pieces unguarded? Check all your pieces, even the small ones!",
          "explain": "Pawns can capture, too! Nothing guards the bishop on d4, so your pawn won 3 points for free."
        },
        {
          "id": "u1-l1-08",
          "fen": "r1bq1rk1/ppp2ppp/2np4/4p3/1b2n3/2N2N2/PPPBBPPP/R2Q1RK1 w - - 0 1",
          "solutions": [
            "Nxe4"
          ],
          "hint": "One black piece you can take has no guards. Which one?",
          "explain": "Nothing guards the knight on e4, so your knight took it for free (3 points)!",
          "wrong": {
            "Nxe5": "The pawn on e5 is guarded by the pawn on d6 and the knight on c6. You'd lose a knight (3) for a pawn (1)!"
          }
        },
        {
          "id": "u1-l1-09",
          "fen": "r1bq1rk1/ppp2ppp/3p1n2/4n3/2B5/2N2N2/PPPP1PPP/R1BQ1RK1 b - - 0 1",
          "solutions": [
            "Nxc4"
          ],
          "hint": "Look for a white piece with no guards. Check each of your captures!",
          "explain": "Nothing guards the bishop on c4, so your knight took it for free (3 points)!",
          "wrong": {
            "Nxf3+": "Check looks exciting, but the knight on f3 is guarded by the pawn on g2 and the queen on d1. It's just a knight-for-knight swap, with no gain."
          }
        },
        {
          "id": "u1-l1-10",
          "fen": "2k5/ppp2ppp/8/8/8/8/PPPn1PPP/3K4 w - - 0 1",
          "solutions": [
            "Kxd2"
          ],
          "hint": "Even your King can capture! Is a black piece right next to him?",
          "explain": "Kings can capture too! Nothing guards the knight on d2, so your king took it for free (3 points)."
        }
      ]
    },
    {
      id: "u1-l2",
      title: "Biggest Capture",
      prompt: "Capture the most valuable piece you safely can!",
      teach: [
        {
          "title": "Grab the biggest!",
          "text": "Sometimes you can capture more than one thing. Take the one worth the most points, as long as it is safe! Here the rook (5) is free, but the pawn (1) is guarded by the rook.",
          "fen": "4k3/p5r1/8/8/3B4/8/8/4K3 w - - 0 1",
          "highlights": [
            "g7"
          ],
          "arrows": [
            [
              "d4",
              "g7"
            ],
            [
              "d4",
              "a7",
              "red"
            ]
          ]
        }
      ],
      puzzles: [
        {
          "id": "u1-l2-01",
          "fen": "4k3/6pp/4r3/1p6/3N4/8/6PP/5K2 w - - 0 1",
          "solutions": [
            "Nxe6"
          ],
          "hint": "Two black pieces can be taken for free. Which is worth more points?",
          "explain": "Both pieces were unguarded, but a rook is worth 5 and a pawn only 1. Grab the biggest!",
          "wrong": {
            "Nxb5": "A pawn is only worth 1 point. The rook on e6 is worth 5 and it's free too!"
          }
        },
        {
          "id": "u1-l2-02",
          "fen": "1k6/3q1pp1/8/8/3R3n/8/PPP2PPP/2K5 w - - 0 1",
          "solutions": [
            "Rxd7"
          ],
          "hint": "You can take two things. One is worth a lot more!",
          "explain": "Nothing guarded the queen on d7, so your rook won 9 points! The knight was only worth 3.",
          "wrong": {
            "Rxh4": "That wins a knight (3), but the queen on d7 is worth 9 and it's free to take. Grab the biggest piece!"
          }
        },
        {
          "id": "u1-l2-03",
          "fen": "4k3/5pp1/8/3P4/4b3/8/5PPP/1R2K3 b - - 0 1",
          "solutions": [
            "Bxb1"
          ],
          "hint": "You can capture a few things. Pick the one worth the most!",
          "explain": "Your bishop could take pawns (1 point each) or a rook (5). The rook had no guards, so you won 5 points!",
          "wrong": {
            "Bxd5": "You'd win a pawn (1), but the rook on b1 is worth 5 and nobody guards it!",
            "Bxg2": "You'd win a pawn (1), but the rook on b1 is worth 5 and nobody guards it!"
          }
        },
        {
          "id": "u1-l2-04",
          "fen": "4k2r/p4p1p/8/1p6/8/N7/PB3PPP/6K1 w - - 0 1",
          "solutions": [
            "Bxh8"
          ],
          "hint": "Look all the way down your bishop's diagonal. Compare what's at the end with the other capture.",
          "explain": "Your bishop took a free rook (5). The knight could only have won a pawn (1)!",
          "wrong": {
            "Nxb5": "That wins a pawn (1), but your bishop can win a rook (5) on h8, and nobody guards it!"
          }
        },
        {
          "id": "u1-l2-05",
          "fen": "r5k1/5pp1/8/8/1n2Q3/8/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Qxa8+"
          ],
          "hint": "Two black pieces are free to take. Which one is worth more?",
          "explain": "Both were free, but a rook (5) beats a knight (3). And it gave check!",
          "wrong": {
            "Qxb4": "That knight is worth 3, but the rook on a8 is worth 5, and it's free too! Black could also checkmate you!"
          }
        },
        {
          "id": "u1-l2-06",
          "fen": "2k5/ppp5/8/8/3r2R1/8/3Q1PPP/1K6 b - - 0 1",
          "solutions": [
            "Rxd2"
          ],
          "hint": "You can take two white pieces. Which is worth more?",
          "explain": "Your rook could take a rook (5) or a queen (9). Nothing guarded the queen, so you won 9 points!",
          "wrong": {
            "Rxg4": "That rook is worth 5, but the queen on d2 is worth 9 and has no guards. Take the queen!"
          }
        },
        {
          "id": "u1-l2-07",
          "fen": "4k3/pp3ppp/8/2p1r3/3P4/8/PP3PPP/5K2 w - - 0 1",
          "solutions": [
            "dxe5"
          ],
          "hint": "Which of the two captures wins more points?",
          "explain": "A little pawn can take a big rook! Nothing guarded the rook on e5, so you won 5 points.",
          "wrong": {
            "dxc5": "That only wins a pawn (1), and the rook on e5 can take it right back. Taking the rook (5) is much better!"
          }
        },
        {
          "id": "u1-l2-08",
          "fen": "6k1/1p3ppp/1b6/3N4/5q2/8/5PPP/6K1 w - - 0 1",
          "solutions": [
            "Nxf4"
          ],
          "hint": "Your knight can take a bishop or something much bigger.",
          "explain": "Your knight could take a bishop (3) or a queen (9). Nothing guarded the queen, so you won 9 points!",
          "wrong": {
            "Nxb6": "A bishop is worth 3, but the queen on f4 is worth 9. Take the queen! Black could also checkmate you!"
          }
        },
        {
          "id": "u1-l2-09",
          "fen": "6k1/ppp2ppp/3r4/7n/8/8/PP3PPP/3Q2K1 w - - 0 1",
          "solutions": [
            "Qxh5"
          ],
          "hint": "Before you take the biggest piece, check: can they take your queen back?",
          "explain": "Your queen took a free knight (3). The rook on d6 was guarded by the pawn on c7, so taking it would have lost your queen!",
          "wrong": {
            "Qxd6": "The pawn on c7 guards that rook. You'd lose your queen (9) for a rook (5)!"
          }
        },
        {
          "id": "u1-l2-10",
          "fen": "6k1/5pp1/7p/3q3N/8/3R4/2P2PPP/6K1 b - - 0 1",
          "solutions": [
            "Qxh5"
          ],
          "hint": "One of the big captures is guarded. Look for the one nobody can take back.",
          "explain": "Your queen took a free knight (3). The rook on d3 was guarded by the pawn on c2, so taking it would have lost your queen!",
          "wrong": {
            "Qxd3": "The pawn on c2 guards that rook. You'd lose your queen (9) for a rook (5)!",
            "Qxg2+": "The king guards g2, so he would take your queen (9) for a pawn (1)!"
          }
        }
      ]
    },
    {
      id: "u1-l3",
      title: "Good Trades, Bad Trades",
      prompt: "Make the best trade!",
      teach: [
        {
          "title": "Count the trade",
          "text": "If a piece is guarded, they can take back. Ask: what do I take, and what do I lose? Here a knight (3) takes a rook (5). You win 5 and lose 3. Good trade!",
          "fen": "6k1/5p1p/4p1p1/3r4/8/2N5/5PPP/6K1 w - - 0 1",
          "highlights": [
            "d5",
            "e6"
          ],
          "arrows": [
            [
              "c3",
              "d5"
            ]
          ]
        },
        {
          "title": "Watch out for bad trades",
          "text": "A queen (9) taking a guarded pawn (1) is terrible: you win 1 and lose 9! Taking a guarded piece is only good if it is worth MORE than the piece you use, or the same for an even swap.",
          "fen": "6k1/5p2/4p3/3p4/8/8/8/3Q2K1 w - - 0 1",
          "highlights": [
            "d5",
            "e6"
          ]
        }
      ],
      puzzles: [
        {
          "id": "u1-l3-01",
          "fen": "6k1/5pb1/4p1p1/3r4/2B5/8/1P3PPP/3R2K1 w - - 0 1",
          "solutions": [
            "Bxd5"
          ],
          "hint": "The rook is guarded, but is it worth more than the piece that takes it?",
          "explain": "The rook on d5 is guarded by the pawn on e6, but you took 5 points with a bishop worth only 3. You came out 2 points ahead!",
          "wrong": {
            "Rxd5": "Rook takes rook, then the pawn on e6 takes yours back. That's 5 for 5 with no gain. Use the bishop instead!"
          }
        },
        {
          "id": "u1-l3-02",
          "fen": "r5k1/p4ppp/8/4n3/8/3P1R1P/2P2PP1/3B2K1 b - - 0 1",
          "solutions": [
            "Nxf3+"
          ],
          "hint": "What do you take, and what could you lose? Which capture gives you more?",
          "explain": "The rook on f3 was guarded, but your knight (3) won a rook (5). That's 2 points ahead, and with check!",
          "wrong": {
            "Nxd3": "The pawn on d3 is guarded by the pawn on c2 and the rook on f3. You'd lose a knight (3) for a pawn (1)!"
          }
        },
        {
          "id": "u1-l3-03",
          "fen": "r2q1rk1/pp3ppp/2p2n2/3b4/2P5/3Q1N2/PP3PPP/R4RK1 w - - 0 1",
          "solutions": [
            "cxd5"
          ],
          "hint": "A cheap piece taking an expensive one is a great trade, even if it gets taken back.",
          "explain": "The bishop on d5 was guarded, but your little pawn (1) took a bishop (3). You came out 2 points ahead!",
          "wrong": {
            "Qxd5": "Three black pieces guard d5: the pawn on c6, the knight on f6 and the queen on d8. You'd lose your queen (9) for a bishop (3)!",
            "Qxh7+": "The pawn on h7 is guarded by the king and the knight on f6. You'd lose your queen (9) for a pawn (1)!"
          }
        },
        {
          "id": "u1-l3-04",
          "fen": "6k1/pp3p1p/2p1b1p1/3q4/8/8/PP3PPP/3RR1K1 w - - 0 1",
          "solutions": [
            "Rxd5"
          ],
          "hint": "Count it up: what do you take, and what can they take back?",
          "explain": "The queen on d5 was guarded by the pawn on c6 and the bishop on e6, but your rook (5) took a queen (9). That's 4 points ahead!",
          "wrong": {
            "Rxe6": "That leaves your rook on d1 unguarded. The queen takes it with check, and checkmate follows. Take the queen!"
          }
        },
        {
          "id": "u1-l3-05",
          "fen": "4k3/5pp1/5r1p/6B1/8/8/5PPP/4K3 w - - 0 1",
          "solutions": [
            "Bxf6"
          ],
          "hint": "Your bishop is in danger, but it can take something worth more than itself.",
          "explain": "The rook on f6 was guarded by the pawn on g7, but your bishop (3) won a rook (5). That's 2 points ahead!",
          "wrong": {
            "Bxh6": "The pawn on h6 is guarded by the pawn on g7. You'd lose a bishop (3) for a pawn (1)!"
          }
        },
        {
          "id": "u1-l3-06",
          "fen": "r2q1rk1/pp2bppp/2n1pn2/3p4/2B5/2N1PN2/PP2QPPP/R1B2RK1 b - - 0 1",
          "solutions": [
            "dxc4"
          ],
          "hint": "Can a pawn win a bigger piece, even if it gets taken back?",
          "explain": "The bishop on c4 was guarded by the queen, but your pawn (1) took a bishop (3). That's 2 points ahead!"
        },
        {
          "id": "u1-l3-07",
          "fen": "6k1/ppp2ppp/3r4/4P3/8/8/PPPQ1PPP/6K1 w - - 0 1",
          "solutions": [
            "exd6"
          ],
          "hint": "What is the cheapest piece you have that can take the rook?",
          "explain": "The rook on d6 was guarded by the pawn on c7, but your pawn (1) took a rook (5). That's 4 points ahead!",
          "wrong": {
            "Qxd6": "The c7 pawn would take your queen (9), and you'd only get a rook (5). Let your pawn (1) take the rook!"
          }
        },
        {
          "id": "u1-l3-08",
          "fen": "3r2k1/5ppp/8/2b5/8/8/5PPP/3QR1K1 b - - 0 1",
          "solutions": [
            "Rxd1"
          ],
          "hint": "Your rook is facing something very valuable. Is it worth the trade?",
          "explain": "The queen on d1 was guarded by the rook on e1, but your rook (5) won a queen (9). That's 4 points ahead!",
          "wrong": {
            "Bxf2+": "The pawn on f2 is guarded by the king. You'd lose a bishop (3) for a pawn (1)!"
          }
        },
        {
          "id": "u1-l3-09",
          "fen": "r2q2k1/pp3ppp/2p1bn2/3r4/8/2NB4/PPPQ1PPP/R4RK1 w - - 0 1",
          "solutions": [
            "Nxd5"
          ],
          "hint": "The rook has lots of guards, but what is your knight worth compared to it?",
          "explain": "The rook had lots of guards, but they can only take back once, and your knight (3) is worth less than a rook (5). That's 2 points ahead!",
          "wrong": {
            "Bxh7+": "The pawn on h7 is guarded by the king and the knight on f6. You'd lose a bishop (3) for a pawn (1)!"
          }
        },
        {
          "id": "u1-l3-10",
          "fen": "3q2k1/1p1r1ppp/5n2/4N3/8/8/PP3PPP/3QR1K1 w - - 0 1",
          "solutions": [
            "Nxd7"
          ],
          "hint": "Which capture wins more points than you could lose?",
          "explain": "The rook on d7 was guarded, but your knight (3) won a rook (5). That's 2 points ahead!",
          "wrong": {
            "Nxf7": "The pawn on f7 is guarded by the king and the rook. You'd lose a knight (3) for a pawn (1)!",
            "Qxd7": "The rook on d7 is guarded by the queen and the knight. You'd lose your queen (9) for a rook (5)!"
          }
        }
      ]
    },
    { id: "u1-review", title: "Unit Challenge", review: true }
  ]
};
