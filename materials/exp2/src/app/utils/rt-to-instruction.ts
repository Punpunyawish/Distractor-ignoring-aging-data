//time location color

export default function RtToInstruction(shuffleArray: Array<number>) {
    let orientation = [4, 4, 4, 4, 4, 4, 4, 4]
    let color = [4, 4, 4, 4, 4, 4, 4, 4]

    orientation[shuffleArray[1]] = 5
    color[shuffleArray[1]] = shuffleArray[2]


    return [orientation, color];
    
}