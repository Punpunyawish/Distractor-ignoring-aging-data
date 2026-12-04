import shuffleSeed from "shuffle-seed";

export default function shuffleArray<T>(array: T[], seed: number = 0): T[] {
  const randomArray = shuffleSeed.shuffle(array, seed);
  return randomArray;
}
