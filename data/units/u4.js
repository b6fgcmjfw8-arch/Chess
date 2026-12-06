export default {
  id: "u4",
  title: "Tricks",
  subtitle: "Sneaky moves that win material",
  color: "#ce82ff",
  lessons: [
    {
      id: "u4-l1",
      title: "Forks",
      prompt: "Find the move that attacks two pieces at once!",
      teach: [
        {
          "title": "Forks",
          "text": "A fork is one piece attacking two things at once. Knights are great at it because they jump!",
          "fen": "r3k3/pp3ppp/8/1N6/8/8/PP3PPP/4K3 w - - 0 1",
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
        }
      ],
      puzzles: [
        {
          "id": "u4-l1-01",
          "fen": "r3k3/pp3ppp/8/1N6/8/8/PP3PPP/4K3 w - - 0 1",
          "solutions": [
            "Nc7+"
          ],
          "hint": "Find a square where your knight checks the king and also attacks a rook.",
          "explain": "Nc7+ forks the king and the rook! Black must save the king, then you take the rook."
        },
        {
          "id": "u4-l1-02",
          "fen": "4k3/pp3ppp/8/8/1n6/8/PP3PPP/R3K3 b - - 0 1",
          "solutions": [
            "Nc2+"
          ],
          "hint": "Your knight can attack the king and a rook at the same time.",
          "explain": "Nc2+ forks the king and the rook! White must move the king, then you take the rook."
        }
      ]
    },
    {
      id: "u4-l2",
      title: "Pins",
      prompt: "Find the pin!",
      puzzles: []
    },
    {
      id: "u4-l3",
      title: "Skewers",
      prompt: "Find the skewer!",
      puzzles: []
    },
    { id: "u4-review", title: "Unit Challenge", review: true }
  ]
};
