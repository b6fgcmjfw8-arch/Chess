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
          "title": "Free pieces",
          "text": "A piece with nobody guarding it is free. Look for pieces you can take without being taken back!",
          "fen": "4k3/pp3ppp/8/4n3/8/3N4/PP3PPP/4K3 w - - 0 1",
          "highlights": [
            "e5"
          ],
          "arrows": [
            [
              "d3",
              "e5"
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
          "explain": "The knight on e5 had no defenders, so you won 3 points for free!"
        },
        {
          "id": "u1-l1-02",
          "fen": "4k3/pp3ppp/8/8/3b4/2N5/P4PPP/4K3 b - - 0 1",
          "solutions": [
            "Bxc3+"
          ],
          "hint": "One of White's pieces is just sitting there with no guard.",
          "explain": "Nothing protects the knight on c3, so your bishop took it for free. It even gave check!"
        }
      ]
    },
    {
      id: "u1-l2",
      title: "Biggest Capture",
      prompt: "Capture the most valuable piece you safely can!",
      puzzles: []
    },
    {
      id: "u1-l3",
      title: "Good Trades, Bad Trades",
      prompt: "Make the best trade!",
      puzzles: []
    },
    { id: "u1-review", title: "Unit Challenge", review: true }
  ]
};
