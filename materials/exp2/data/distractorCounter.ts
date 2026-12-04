// [a,b,c,d] = [type_of_search, color_target, color_distractor, location_target]
// a = 0 means proactive search, a = 1 means search test
// color 0-3 is colored, color 4 is grey
// color 0 should be target color of this specific expriment - counterbalanced using other part of the code

// overall 600 trials

import shuffleArray from "@/app/utils/shuffle";

// z = number of repete per one trial
// i = type of trial (0 = proactive-test, 1 = search test)

function createArray(group: number) {
  let task = [];
  const color = [0, 1, 2, 3, 0, 1, 2, 3];

  // for (let z = 0; z < 1; z++) {
  //   // first for loop is for creating proactive search
  //   for (let i = 0; i < 40; i++) {
  //     // push gray color
  //     task.push([0, 4, 4, i % 8]);

  //     // push target color
  //     task.push([0, color[group], 0, i % 8]);

  //     // push distractor color
  //     task.push([0, color[(Math.floor(i / 8) % 3) + 1 + group], 2, i % 8]);
  //   }
  // }

  // second for loop is for creating search test
  for (let i = 0; i < 1; i++) {
    for (let j = 0; j < 480; j++) {
      task.push([
        1, 
        color[(Math.floor(j / 8) % 3) + 1 + group],
        color[group],
        j % 8,
      ]);
    }
    for (let j = 0; j < 120; j++) {
      task.push([
        1,
        color[group],
        color[(Math.floor(j / 8) % 3) + 1 + group],
        j % 8,
      ]);
    }
  }

  return task;
}

export function createShuffleDistractFromGroup(group: number, seed: number = 0){
  const taskFromGroup = createArray(group)
  const taskGroupRand = shuffleArray(taskFromGroup, seed)
  return taskGroupRand
}

const distractorCounter = createArray(2);
const distractorShuffle = shuffleArray(distractorCounter);

export const experimentDistractCounter = distractorCounter;
export const shuffledDistractCounter = distractorShuffle;
