// [a,b,c,d] = [type_of_search, color_target, color_distractor, location_target]
// a = 0 means proactive search, a = 1 means search test
// color 0-3 is colored, color 4 is grey
// color 0 should be target color of this specific expriment - counterbalanced using other part of the code

// overall 600 trials

import shuffleArray from "@/app/utils/shuffle";

let task = [];

// z = number of repete per one trial
// i = type of trial (0 = proactive-test, 1 = search test)

// for (let z = 0; z < 1; z++) {
//   // first for loop is for creating proactive search
//   for (let i = 0; i < 40; i++) {
//     // push gray color
//     task.push([0, 4, 4, i % 8]);
//     // push target color
//     task.push([0, 0, 0, i % 8]);
//     // push distractor color
//     task.push([0, (Math.floor(i / 8) % 3) + 1, 2, i % 8]);
//   }
// }

// second for loop is for creating search test
for (let i = 0; i < 1; i++) {
  for (let j = 0; j < 480; j++) {
    task.push([1, 0, (Math.floor(j / 8) % 3) + 1, j % 8]);
  }
  for (let j = 0; j < 120; j++) {
    task.push([1, (Math.floor(j / 8) % 3) + 1, 0, j % 8]);
  }
}

const shuffledTask = shuffleArray(task);

export const experimentTask = task;
export const shuffledExperimentTask = shuffledTask;
