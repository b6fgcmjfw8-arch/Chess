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
          "title": "Run away!",
          "text": "When a piece is attacked by something cheaper, move it away before it gets captured.",
          "fen": "4k3/p4ppp/3p4/1p6/N7/8/1P3PPP/4K3 w - - 0 1",
          "highlights": [
            "a4"
          ],
          "arrows": [
            [
              "b5",
              "a4"
            ]
          ]
        }
      ],
      puzzles: [
        {
          "id": "u2-l1-01",
          "fen": "4k3/p4ppp/3p4/1p6/N7/8/1P3PPP/4K3 w - - 0 1",
          "solutions": [
            "Nc3"
          ],
          "hint": "The black pawn on b5 attacks your knight. Find a square where nothing can take it.",
          "explain": "Nc3 saves the knight. The other squares were guarded by black pawns!",
          "wrong": {
            "Nb6": "The pawn on a7 would just take your knight on b6!"
          }
        },
        {
          "id": "u2-l1-02",
          "fen": "4k3/1p3ppp/8/n7/1P6/3P4/P4PPP/4K3 b - - 0 1",
          "solutions": [
            "Nc6"
          ],
          "hint": "The white pawn on b4 attacks your knight. Which square is safe?",
          "explain": "Nc6 is safe, so your knight lives to fight another day!"
        }
      ]
    },
    {
      id: "u2-l2",
      title: "Defend It",
      prompt: "Protect the piece that is under attack!",
      puzzles: []
    },
    {
      id: "u2-l3",
      title: "Save the Big One",
      prompt: "Save your most valuable piece!",
      puzzles: []
    },
    { id: "u2-review", title: "Unit Challenge", review: true }
  ]
};
