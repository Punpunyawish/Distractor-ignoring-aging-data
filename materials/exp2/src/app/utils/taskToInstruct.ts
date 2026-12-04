// [a,b,c,d] = [type_of_search, color_target, color_distractor, location_target]
// a = 0 means proactive search, a = 1 means search test
// color 0-3 is colored, color 4 is grey
// color 0 should be target color of this specific expriment - counterbalanced using other part of the code

function getRandomOneOrThree() {
  const options = [1, 3];
  const randomIndex = Math.floor(Math.random() * options.length);
  return options[randomIndex];
}
function getRandomZeroOrTwo() {
  const options = [0, 2];
  const randomIndex = Math.floor(Math.random() * options.length);
  return options[randomIndex];
}

function randomArrayOrder(array: Array<any>) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export default function taskToInstruct(
  shuffleArray: Array<number>,
  high_freq: boolean = false
) {
  let orientation = [4, 4, 4, 4, 4, 4, 4, 4];
  let color = [4, 4, 4, 4, 4, 4, 4, 4];
  let typeOfSearch = 1;

  if (shuffleArray[0] === 0) {
    typeOfSearch = 0;
    orientation[shuffleArray[3]] = 5;
    color[shuffleArray[3]] = shuffleArray[1];
  } else {
    let distractorColorArray = new Array(8).fill(shuffleArray[2]);
    let colorRandomArray = [0, 1, 2, 3, 4, 5, 6, 7];
    let colorShuffledArray = randomArrayOrder(colorRandomArray.slice());

    distractorColorArray[colorShuffledArray[0]] = shuffleArray[1];

    if (!high_freq) {
      distractorColorArray[colorShuffledArray[1]] = shuffleArray[1];
      distractorColorArray[colorShuffledArray[2]] = shuffleArray[1];

      if (
        colorShuffledArray[0] === shuffleArray[3] ||
        colorShuffledArray[1] === shuffleArray[3] ||
        colorShuffledArray[2] === shuffleArray[3]
      ) {
        distractorColorArray[colorShuffledArray[3]] = shuffleArray[1];
      } else {
        distractorColorArray[shuffleArray[3]] = shuffleArray[1];
      }
    } else {
      if (
        colorShuffledArray[0] === shuffleArray[3]
      ) {
        distractorColorArray[colorShuffledArray[1]] = shuffleArray[1];
      } else {
        distractorColorArray[shuffleArray[3]] = shuffleArray[1];
      }
    }

    color = distractorColorArray;

    orientation = [
      getRandomZeroOrTwo(),
      getRandomZeroOrTwo(),
      getRandomZeroOrTwo(),
      getRandomZeroOrTwo(),
      getRandomZeroOrTwo(),
      getRandomZeroOrTwo(),
      getRandomZeroOrTwo(),
      getRandomZeroOrTwo(),
    ];
    orientation[shuffleArray[3]] = getRandomOneOrThree();
  }

  return [typeOfSearch, orientation, color];
}
