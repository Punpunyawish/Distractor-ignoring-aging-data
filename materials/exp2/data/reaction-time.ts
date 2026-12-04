// time (ms), location, color

import shuffleArray from "@/app/utils/shuffle";

let reactionTest = [];

for (let z = 0; z < 1; z++) {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 8; j++) {
      for (let k = 0; k < 4; k++) {
        let l = 4;
        if (k % 2 == 0){
          l = k;
        }
        reactionTest.push([2 * i + 20, j, l]);
      }
    }
  }
}

const shuffledReactionTest = shuffleArray(reactionTest);

export const reaction_task_order = reactionTest;
export const reaction_task_random = shuffledReactionTest;
