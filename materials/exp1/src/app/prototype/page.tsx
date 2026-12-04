"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { distract_order } from "../../../task-distract";

export default function Home() {
  const orientation = [
    "/overlay/up.png",
    "/overlay/right.png",
    "/overlay/down.png",
    "/overlay/left.png",
  ];

  const boxColorPallet = [
    "bg-green-400",
    "bg-red-400",
    "bg-yellow-400",
    "bg-blue-400",
  ];

  function shuffleArray(array: Array<any> ) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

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

  const [suffledTask, setSuffledTask] = useState(() =>
    shuffleArray(distract_order.slice())
  );

  const [trials, setTrials] = useState(0);
  const [currentTrial, setCurrentTrial] = useState(suffledTask[0]);

  const [testOrientation, setTestOrientation] = useState([
    0, 1, 2, 3, 0, 1, 2, 3,
  ]);
  const [testColor, setTestColor] = useState([0, 1, 2, 3, 0, 1, 2, 3]);

  const [screenSize, setScreenSize] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    setScreenSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    const handleKeyPress = (event: any) => {
      if (event.key === "j" || event.key === "f") {
        if (trials >= suffledTask.length) return;

        setTrials((prevTrials) => prevTrials + 1);
        setCurrentTrial(suffledTask[trials]);

        var testOrientation = [
          getRandomZeroOrTwo(),
          getRandomZeroOrTwo(),
          getRandomZeroOrTwo(),
          getRandomZeroOrTwo(),
          getRandomZeroOrTwo(),
          getRandomZeroOrTwo(),
          getRandomZeroOrTwo(),
          getRandomZeroOrTwo(),
        ];
        testOrientation[currentTrial[2]] = getRandomOneOrThree();
        console.log(currentTrial);
        setTestOrientation(testOrientation);

        var testColor = [
          currentTrial[1],
          currentTrial[1],
          currentTrial[1],
          currentTrial[1],
          currentTrial[1],
          currentTrial[1],
          currentTrial[1],
          currentTrial[1],
        ];
        var colorRandomArray = [0, 1, 2, 3, 4, 5, 6, 7];
        var colorShuffledArray = shuffleArray(colorRandomArray.slice());

        testColor[currentTrial[2]] = currentTrial[0];

        testColor[colorShuffledArray[0]] = currentTrial[0];
        testColor[colorShuffledArray[1]] = currentTrial[0];
        testColor[colorShuffledArray[2]] = currentTrial[0];
        if (
          colorShuffledArray[0] === currentTrial[2] ||
          colorShuffledArray[1] === currentTrial[2] ||
          colorShuffledArray[2] === currentTrial[2]
        ) {
          testColor[colorShuffledArray[3]] = currentTrial[0];
        }
        setTestColor(testColor);
      }

      if (event.key === "j") {
      } else if (event.key === "f") {
        // Handle 'f' key press if needed
      }
    };

    const updateScreenSize = () => {
      setScreenSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("keydown", handleKeyPress);
    window.addEventListener("resize", updateScreenSize);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
      window.removeEventListener("resize", updateScreenSize);
    };
  }, [currentTrial, suffledTask, trials]);

  if (screenSize.width <= 500 || screenSize.height <= 500) {
    return (
      <>
        <h1>
          Please make sure the screen size larger than 500x500 square pixel
        </h1>
      </>
    );
  }

  return (
    <div className="">
      <div className="absolute invisible -z-10">
        <Image src={"/overlay/up.png"} width={175} height={175} alt="Spinner" />
        <Image
          src={"/overlay/down.png"}
          width={175}
          height={175}
          alt="Spinner"
        />
        <Image
          src={"/overlay/right.png"}
          width={175}
          height={175}
          alt="Spinner"
        />
        <Image
          src={"/overlay/left.png"}
          width={175}
          height={175}
          alt="Spinner"
        />
      </div>
      <div className="w-screen h-screen">
        <div className="mx-auto container relative">
          <div className="box flex items-center justify-center">
            <p className="text-6xl">+</p>
          </div>
          <div className="box ">
            <div
              className={`sub-box rounded-full ${boxColorPallet[testColor[0]]}`}
            >
              <Image
                src={`${orientation[testOrientation[0]]}`}
                width={175}
                height={175}
                alt="Spinner"
              />
            </div>
          </div>
          <div className="box rotate1">
            <div
              className={`sub-box rounded-full  srotate1 ${
                boxColorPallet[testColor[1]]
              }`}
            >
              <Image
                src={`${orientation[testOrientation[1]]}`}
                width={175}
                height={175}
                alt="Spinner"
              />
            </div>
          </div>
          <div className="box rotate2">
            <div
              className={`sub-box rounded-full  srotate2 ${
                boxColorPallet[testColor[2]]
              }`}
            >
              <Image
                src={`${orientation[testOrientation[2]]}`}
                width={175}
                height={175}
                alt="Spinner"
              />
            </div>
          </div>
          <div className="box rotate3">
            <div
              className={`sub-box rounded-full  srotate3 ${
                boxColorPallet[testColor[3]]
              }`}
            >
              <Image
                src={`${orientation[testOrientation[3]]}`}
                width={175}
                height={175}
                alt="Spinner"
              />
            </div>
          </div>
          <div className="box rotate4">
            <div
              className={`sub-box rounded-full  srotate4 ${
                boxColorPallet[testColor[4]]
              }`}
            >
              <Image
                src={`${orientation[testOrientation[4]]}`}
                width={175}
                height={175}
                alt="Spinner"
              />
            </div>
          </div>
          <div className="box rotate5">
            <div
              className={`sub-box rounded-full  srotate5 ${
                boxColorPallet[testColor[5]]
              }`}
            >
              <Image
                src={`${orientation[testOrientation[5]]}`}
                width={175}
                height={175}
                alt="Spinner"
              />
            </div>
          </div>
          <div className="box rotate6">
            <div
              className={`sub-box rounded-full  srotate6 ${
                boxColorPallet[testColor[6]]
              }`}
            >
              <Image
                src={`${orientation[testOrientation[6]]}`}
                width={175}
                height={175}
                alt="Spinner"
              />
            </div>
          </div>
          <div className="box rotate7">
            <div
              className={`sub-box rounded-full  srotate7 ${
                boxColorPallet[testColor[7]]
              }`}
            >
              <Image
                src={`${orientation[testOrientation[7]]}`}
                width={175}
                height={175}
                alt="Spinner"
              />
            </div>
          </div>
        </div>

        <h1 className="text-center text-xl m-2">visual search task</h1>
        <p className="text-center text-xl m-2">
          {trials}, {currentTrial}
        </p>
      </div>
    </div>
  );
}
