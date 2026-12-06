export default {
  id: "u3",
  title: "Checkmate in One",
  subtitle: "Trap the king with a single move",
  color: "#ff9600",
  lessons: [
    {
      id: "u3-l1",
      title: "Queen Mates",
      prompt: "Find checkmate in one move!",
      teach: [
        {
          "title": "Queen mates",
          "text": "Checkmate means the king is attacked and has nowhere to go. A queen guarded by another piece can't be captured by the king!",
          "fen": "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1",
          "highlights": [
            "g7"
          ],
          "arrows": [
            [
              "g1",
              "g7"
            ]
          ]
        }
      ],
      puzzles: [
        {
          "id": "u3-l1-01",
          "fen": "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1",
          "solutions": [
            "Qg7#"
          ],
          "hint": "Put the queen next to the king, where your own king guards her.",
          "explain": "Qg7 is checkmate! Your king guards the queen, and the black king has no squares left."
        },
        {
          "id": "u3-l1-02",
          "fen": "8/8/8/6q1/8/5k2/8/7K b - - 0 1",
          "solutions": [
            "Qg2#"
          ],
          "hint": "Find the square where your queen checks the king and your own king guards her.",
          "explain": "Qg2 is checkmate! Your king on f3 guards the queen, so White's king can't take her."
        }
      ]
    },
    {
      id: "u3-l2",
      title: "Back-Rank Mates",
      prompt: "Find checkmate in one move!",
      puzzles: []
    },
    {
      id: "u3-l3",
      title: "Mate Mix",
      prompt: "Find checkmate in one move!",
      puzzles: []
    },
    { id: "u3-review", title: "Unit Challenge", review: true }
  ]
};
