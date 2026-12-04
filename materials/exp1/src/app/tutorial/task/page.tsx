"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { train_order } from "../../../../train";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import NextBlockNavigation from "@/components/Navigation/NextBlock";

export default function TaskTutorial() {
  const orientation = [
    "/overlay/up.png",
    "/overlay/right.png",
    "/overlay/down.png",
    "/overlay/left.png",
  ];

  const boxColorPallet = ["bg-black", "bg-black", "bg-black", "bg-black"];

  let group = 0;
  let groupDistract = 0;
  let name = "not-identified";
  let block = 0;
  let seed = 0;
  let shuffleOrder = "";

  try {
    const searchParams = useSearchParams();
    group = parseInt(searchParams.get("group") || "0");
    groupDistract = parseInt(searchParams.get("groupDistract") || "0");
    name = searchParams.get("name") || "not-identified";
    block = parseInt(searchParams.get("block") || "0");
    seed = parseInt(searchParams.get("seed") || "0");
    shuffleOrder = searchParams.get("shuffleOrder") || "121212";
  } catch (e) {
    console.error(e);
  }

  function shuffleArray(array: Array<any>) {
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
    shuffleArray(train_order.slice())
  );

  // console.log(suffledTask);

  const [status, setStatus] = useState(0);

  const [trials, setTrials] = useState(0);
  const [currentTrial, setCurrentTrial] = useState(suffledTask[0]);
  const [timer, setTimer] = useState(Date.now());
  const [time, setTime] = useState(0);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false);
  const [score, setScore] = useState(0);

  var firstOrientation = [
    getRandomZeroOrTwo(),
    getRandomZeroOrTwo(),
    getRandomZeroOrTwo(),
    getRandomZeroOrTwo(),
    getRandomZeroOrTwo(),
    getRandomZeroOrTwo(),
    getRandomZeroOrTwo(),
    getRandomZeroOrTwo(),
  ];

  firstOrientation[currentTrial[2]] = getRandomOneOrThree();

  const [testOrientation, setTestOrientation] = useState(firstOrientation);
  const [correctAnswer, setCorrectAnswer] = useState(
    firstOrientation[currentTrial[2]]
  );

  // color starter

  var firstColor = [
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

  firstColor[currentTrial[2]] = currentTrial[0];

  firstColor[colorShuffledArray[0]] = currentTrial[0];
  firstColor[colorShuffledArray[1]] = currentTrial[0];
  firstColor[colorShuffledArray[2]] = currentTrial[0];
  if (
    colorShuffledArray[0] === currentTrial[2] ||
    colorShuffledArray[1] === currentTrial[2] ||
    colorShuffledArray[2] === currentTrial[2]
  ) {
    firstColor[colorShuffledArray[3]] = currentTrial[0];
  }
  const [testColor, setTestColor] = useState(firstColor);

  const [showResponse, setShowResponse] = useState(false);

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
      // console.log(trials);

      if (event.key === " ") {
        if (status === 99) {
          setShowResponse(false);
          return;
        }
        if (showResponse === true) {
          setIsAnswerCorrect(false);
          setShowResponse(false);
          setTimer(Date.now());
          setTime(0);
        }
        if (status === 0 || 1) {
          setStatus((prevStatus) => prevStatus + 1);
          setTimer(Date.now());
          setTime(Date.now() - timer);
          // console.log(timer);
          // console.log(Math.floor(Date.now() - timer));
        }
      }
      if (
        (event.key === "ArrowRight" || event.key === "ArrowLeft") &&
        showResponse === false
      ) {
        setShowResponse(true);
        if (status === 99) {
          setShowResponse(false);
          return;
        }

        if (
          (correctAnswer === 1 && event.key === "ArrowRight") ||
          (correctAnswer === 3 && event.key === "ArrowLeft")
        ) {
          setIsAnswerCorrect(true);
          if (time < 1500) {
            setScore((prevScore) => prevScore + 1);
          }
        }

        setTimer(Date.now());
        setTime(Date.now() - timer);

        if (trials >= suffledTask.length - 1) {
          setStatus(99);
          return;
        }

        setTrials((prevTrials) => prevTrials + 1);
        setCurrentTrial(suffledTask[trials + 1]);

        var thisTrial = suffledTask[trials + 1];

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
        testOrientation[thisTrial[2]] = getRandomOneOrThree();
        setCorrectAnswer(testOrientation[thisTrial[2]]);
        setTestOrientation(testOrientation);

        var testColor = [
          thisTrial[1],
          thisTrial[1],
          thisTrial[1],
          thisTrial[1],
          thisTrial[1],
          thisTrial[1],
          thisTrial[1],
          thisTrial[1],
        ];
        var colorRandomArray = [0, 1, 2, 3, 4, 5, 6, 7];
        var colorShuffledArray = shuffleArray(colorRandomArray.slice());

        testColor[thisTrial[2]] = currentTrial[0];

        testColor[colorShuffledArray[0]] = thisTrial[0];
        testColor[colorShuffledArray[1]] = thisTrial[0];
        testColor[colorShuffledArray[2]] = thisTrial[0];
        if (
          colorShuffledArray[0] === thisTrial[2] ||
          colorShuffledArray[1] === thisTrial[2] ||
          colorShuffledArray[2] === thisTrial[2]
        ) {
          testColor[colorShuffledArray[3]] = thisTrial[0];
        }
        setTestColor(testColor);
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
  }, [
    currentTrial,
    suffledTask,
    time,
    timer,
    trials,
    status,
    showResponse,
    isAnswerCorrect,
    correctAnswer,
  ]);

  if (screenSize.width <= 500 || screenSize.height <= 500) {
    return (
      <>
        <h1>
          Please make sure the screen size larger than 500x500 square pixel
        </h1>
      </>
    );
  }

  if (showResponse === true) {
    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
          <div
            className={`w-full max-w-2xl p-6 rounded-lg shadow-md ${
              isAnswerCorrect ? "bg-white border" : "bg-white border-red-500"
            }`}
          >
            <h1
              className={`text-center text-2xl font-semibold mb-4 ${
                isAnswerCorrect ? "" : "text-red-500"
              }`}
            >
              {isAnswerCorrect ? (
                <p className="text-green-600">ถูกต้อง</p>
              ) : (
                <p className="text-red-600">ผิด</p>
              )}
            </h1>
            <h1 className="text-center text-xl mb-4">
              คุณใช้เวลาทั้งสิ้น {time / 1000} วินาที
            </h1>
            {time < 1500 ? (
              <p className="text-center font-bold">คุณตอบได้เร็วดีมาก!</p>
            ) : (
              <p className="text-center text-red-500 font-bold">
                เกือบแล้ว! พยายามให้เร็วกว่า 1.5 วินาที
              </p>
            )}
          </div>
        </div>
      </>
    );
  }

  if (status === 0) {
    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
          <h1 className="text-center text-4xl font-bold mb-2">
            Visual Search Task
          </h1>
          <h1 className="text-center text-4xl font-bold mb-6">เกมหาซ้าย-ขวา</h1>
          <div className="w-full max-w-2xl border bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-semibold mb-4">วิธีการเล่น</h1>
            <ul className="list-disc list-inside space-y-2">
              <li>กติกา มองไปที่เครื่องหมายกากบาทกลางจอ</li>
              <li>หน้าจอจะปรากฏวงกลม 8 วง บางวงเปิดที่ด้านซ้าย/ขวา/ บน/ล่าง</li>
              <li>มองหาวงกลมที่มีวงเปิดท้างด้านซ้ายหรือขวา</li>
              <li>กดปุ่ม ขวา ถ้าเห็นวงกลมที่เปิดทางด้านขวา</li>
              <li>กดปุ่ม ซ้าย ถ้าเห็นวงกลมที่เปิดทางด้านซ้าย</li>
            </ul>
          </div>
          <h1 className="text-center text-xl mt-6">
            กด เว้นวรรค (spacebar) เพื่อไปต่อ
          </h1>
        </div>
      </>
    );
  }
  if (status === 1) {
    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
          <h1 className="text-center text-4xl font-bold mb-2">
            Visual Search Task
          </h1>
          <h1 className="text-center text-4xl font-bold mb-6">เกมหาซ้าย-ขวา</h1>
          <div className="w-full max-w-2xl border bg-white p-6 rounded-lg shadow-md mb-6">
            <h1 className="text-2xl font-semibold mb-4">ตัวอย่าง</h1>
            <div className="flex justify-center">
              <Image
                src={"/tester/example.png"}
                width={400}
                height={400}
                alt="Spinner"
              />
            </div>
          </div>
          <h1 className="text-center text-xl mt-6">
            คำตอบที่ถูกต้องคือข้างขวา และต้องกดปุ่มไม้เอก (j) เพื่อตอบ
          </h1>
          <h1 className="text-center text-xl mt-6">
            กดปุ่ม เว้นวรรค(spacebar) เพื่อลองเล่น
          </h1>
        </div>
      </>
    );
  }
  if (status === 99) {
    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
          <div className="w-full max-w-2xl p-6 rounded-lg shadow-md bg-white border">
            <h1 className="text-center text-2xl font-semibold mb-4">
              สิ้นสุดตัวอย่าง
            </h1>
            <h1 className="text-center text-2xl font-semibold mb-4">
              {" "}
              คะแนนของคุณคือ {score}/24
            </h1>
            <h1 className="text-center text-2xl font-semibold mb-4">
              End of Tutorial
            </h1>

            <NextBlockNavigation
              name={name}
              group={group}
              groupDistract={groupDistract}
              block={-1}
              seed={seed}
              shuffleOrder={shuffleOrder}
              probeTime={100}
            />
            
          </div>
        </div>
      </>
    );
  }

  document.body.classList.add("overflow-y-hidden");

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
      <div className="w-screen h-screen pt-12">
        <div className="mx-auto container relative">
          <div className="box flex items-center justify-center">
            <p className="text-6xl">+</p>
          </div>

          {/*  */}
          <div className="box">
            <div className="sub-box">
              <Image
                src={`${orientation[testOrientation[0]]}`}
                width={175}
                height={175}
                alt="Spinner"
                className="relative z-10"
              />
              <div
                className={`${
                  boxColorPallet[testColor[0]]
                } rounded-full absolute inset-0 z-0 m-2`}
              ></div>
            </div>
          </div>
          <div className="box rotate1">
            <div className="sub-box srotate1">
              <Image
                src={`${orientation[testOrientation[1]]}`}
                width={175}
                height={175}
                alt="Spinner"
                className="relative z-10"
              />
              <div
                className={`${
                  boxColorPallet[testColor[1]]
                } rounded-full absolute inset-0 z-0 m-2`}
              ></div>
            </div>
          </div>

          <div className="box rotate2">
            <div className="sub-box srotate2">
              <Image
                src={`${orientation[testOrientation[2]]}`}
                width={175}
                height={175}
                alt="Spinner"
                className="relative z-10"
              />
              <div
                className={`${
                  boxColorPallet[testColor[2]]
                } rounded-full absolute inset-0 z-0 m-2`}
              ></div>
            </div>
          </div>

          <div className="box rotate3">
            <div className="sub-box srotate3">
              <Image
                src={`${orientation[testOrientation[3]]}`}
                width={175}
                height={175}
                alt="Spinner"
                className="relative z-10"
              />
              <div
                className={`${
                  boxColorPallet[testColor[3]]
                } rounded-full absolute inset-0 z-0 m-2`}
              ></div>
            </div>
          </div>

          <div className="box rotate4">
            <div className="sub-box srotate4">
              <Image
                src={`${orientation[testOrientation[4]]}`}
                width={175}
                height={175}
                alt="Spinner"
                className="relative z-10"
              />
              <div
                className={`${
                  boxColorPallet[testColor[4]]
                } rounded-full absolute inset-0 z-0 m-2`}
              ></div>
            </div>
          </div>

          <div className="box rotate5">
            <div className="sub-box srotate5">
              <Image
                src={`${orientation[testOrientation[5]]}`}
                width={175}
                height={175}
                alt="Spinner"
                className="relative z-10"
              />
              <div
                className={`${
                  boxColorPallet[testColor[5]]
                } rounded-full absolute inset-0 z-0 m-2`}
              ></div>
            </div>
          </div>

          <div className="box rotate6">
            <div className="sub-box srotate6">
              <Image
                src={`${orientation[testOrientation[6]]}`}
                width={175}
                height={175}
                alt="Spinner"
                className="relative z-10"
              />
              <div
                className={`${
                  boxColorPallet[testColor[6]]
                } rounded-full absolute inset-0 z-0 m-2`}
              ></div>
            </div>
          </div>

          <div className="box rotate7">
            <div className="sub-box srotate7">
              <Image
                src={`${orientation[testOrientation[7]]}`}
                width={175}
                height={175}
                alt="Spinner"
                className="relative z-10"
              />
              <div
                className={`${
                  boxColorPallet[testColor[7]]
                } rounded-full absolute inset-0 z-0 m-2`}
              ></div>
            </div>
          </div>
        </div>

        {/* <h1 className="text-center text-xl m-2">visual search task {screenSize.height}</h1> */}
        <p className="text-xl m-4">{trials + 1}/24</p>
      </div>
    </div>
  );
}
