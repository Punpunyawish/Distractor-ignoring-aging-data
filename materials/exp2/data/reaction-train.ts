// time (10 ms), location, color

const color = [0, 1, 2, 3, 0, 1, 2, 3];

export default function createReactionTrain(group: number) {
  const reaction_train = [
    [20, 1, color[group]],
    [20, 3, color[group]],
    [20, 2, color[group]],
    [20, 5, color[group + 1]],
    [20, 3, color[group + 2]],
    [20, 6, 4],
    [20, 4, 4],
    [10, 7, color[group]],
    [10, 3, color[group]],
    [10, 1, color[group]],
    [10, 5, color[group + 2]],
    [10, 4, color[group + 3]],
    [10, 6, 4],
    [10, 3, 4],
  ];

  return reaction_train;
}
