"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { task_order } from "../../../task";
import Link from "next/link";
import { saveAs } from "file-saver";

interface Response {
  trial: number;
  RT: number;
  correct: boolean;
  orientation: number[];
  target_orientation: number;
  answer: string;
  color: number[];
  target_color: number;
}

export default function Task() {
  const [saveResponse, setSaveResponseState] = useState<Response[]>([]);

  const orientation = [
    "/overlay/up.png",
    "/overlay/right.png",
    "/overlay/down.png",
    "/overlay/left.png",
  ];

  const boxColorPallet = [
    "bg-blue-400",
    "bg-red-400",
    "bg-green-400",
    "bg-yellow-400",
  ];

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

  const convertToCSV = (objArray: any) => {
    const array =
      typeof objArray !== "object" ? JSON.parse(objArray) : objArray;
    let str =
      `${Object.keys(array[0])
        .map((value) => `"${value}"`)
        .join(",")}` + "\r\n";

    return array.reduce(
      (str: string, next: { [s: string]: unknown } | ArrayLike<unknown>) => {
        str +=
          `${Object.values(next)
            .map((value) => `"${value}"`)
            .join(",")}` + "\r\n";
        return str;
      },
      str
    );
  };

  const downloadCSV = (array: Response[]) => {
    const csv = convertToCSV(array);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "distractor.csv");
  };

  const [suffledTask, setSuffledTask] = useState(() =>
    shuffleArray(task_order.slice())
  );

  // console.log(suffledTask);

  const [status, setStatus] = useState(0);

  const [trials, setTrials] = useState(0);
  const [currentTrial, setCurrentTrial] = useState(suffledTask[0]);
  const [timer, setTimer] = useState(Date.now());
  const [time, setTime] = useState(0);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false);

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
    currentTrial[0],
    currentTrial[0],
    currentTrial[0],
    currentTrial[0],
    currentTrial[0],
    currentTrial[0],
    currentTrial[0],
    currentTrial[0],
  ];
  var colorRandomArray = [0, 1, 2, 3, 4, 5, 6, 7];
  var colorShuffledArray = shuffleArray(colorRandomArray.slice());

  firstColor[currentTrial[2]] = currentTrial[1];

  firstColor[colorShuffledArray[0]] = currentTrial[1];
  firstColor[colorShuffledArray[1]] = currentTrial[1];
  firstColor[colorShuffledArray[2]] = currentTrial[1];
  if (
    colorShuffledArray[0] === currentTrial[2] ||
    colorShuffledArray[1] === currentTrial[2] ||
    colorShuffledArray[2] === currentTrial[2]
  ) {
    firstColor[colorShuffledArray[3]] = currentTrial[1];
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

    let response: Response = {
      trial: trials,
      RT: 0,
      correct: false,
      orientation: testOrientation,
      target_orientation: currentTrial[2],
      answer: "",
      color: testColor,
      target_color: currentTrial[0],
    };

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
      if ((event.key === "j" || event.key === "f") && showResponse === false) {
        if (trials % 60 === 0 && trials !== 0) {
          setShowResponse(true);
        }
        if (status === 99) {
          setShowResponse(false);
          return;
        }

        if (
          (correctAnswer === 1 && event.key === "j") ||
          (correctAnswer === 3 && event.key === "f")
        ) {
          setIsAnswerCorrect(true);
          response.RT = Date.now() - timer;
          response.correct = true;
          response.answer = event.key;

          setSaveResponseState((prev) => [...prev, response]);
          console.log(saveResponse);
        } else {
          setIsAnswerCorrect(false);
          response.RT = Date.now() - timer;
          response.correct = false;
          response.answer = event.key;

          setSaveResponseState((prev) => [...prev, response]);
          console.log(saveResponse);
        }

        setTimer(Date.now());
        setTime(Date.now() - timer);

        if (trials >= suffledTask.length - 1) {
          setStatus(99);
          const data_json = saveResponse;
          data_json.push(response);
          downloadCSV(data_json);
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
          thisTrial[0],
          thisTrial[0],
          thisTrial[0],
          thisTrial[0],
          thisTrial[0],
          thisTrial[0],
          thisTrial[0],
          thisTrial[0],
        ];
        var colorRandomArray = [0, 1, 2, 3, 4, 5, 6, 7];
        var colorShuffledArray = shuffleArray(colorRandomArray.slice());

        testColor[thisTrial[2]] = thisTrial[1];

        testColor[colorShuffledArray[0]] = thisTrial[1];
        testColor[colorShuffledArray[1]] = thisTrial[1];
        testColor[colorShuffledArray[2]] = thisTrial[1];
        if (
          colorShuffledArray[0] === thisTrial[2] ||
          colorShuffledArray[1] === thisTrial[2] ||
          colorShuffledArray[2] === thisTrial[2]
        ) {
          testColor[colorShuffledArray[3]] = thisTrial[1];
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  if (screenSize.width <= 500 || screenSize.height <= 700) {
    return (
      <>
        <h1>
          Please make sure the screen size larger than 500x700 square pixel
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
            <h1 className={"text-center text-2xl font-semibold mb-4"}>พัก</h1>
            <p className="text-center text-blue-500 font-bold">
              อย่าลืมมองไปที่กลางจอ และสีฟ้ามีโอกาสเป็นเป้าหมายสูงสุด
            </p>
            <p className="text-center text-blue-500 font-bold">
              กด spacebar เพื่อเล่นต่อ
            </p>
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
          <h1 className="text-center text-4xl font-bold mb-6">เกมหาซ้าย-ขวา (distractor)</h1>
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
            <h1 className="text-2xl font-semibold mb-4">กติกาเพิ่มเติม</h1>
            <div className="list-disc list-inside space-y-2">
              <p>
                ในเกมนี้ <span className="text-blue-400 font-bold">สีฟ้า</span>{" "}
                มักจะเป็นคำตอบน้อยกว่าสีอื่น
              </p>
            </div>
            <div className="flex justify-center"></div>
          </div>
          <h1 className="text-center text-xl mt-6">
            คำตอบที่ถูกต้องคือข้างขวา และต้องกดปุ่มไม้เอก (j) เพื่อตอบ
          </h1>
          <h1 className="text-center text-xl mt-6">
            กดปุ่ม เว้นวรรค(spacebar) เพื่อเริ่มเล่น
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
              จบการทดลอง
            </h1>
            <h1 className="text-center text-2xl font-semibold mb-4">
              End of Experiment
            </h1>
            <Link href="/">
              <div className="bg-pink-500 text-white text-center px-6 py-2 rounded-full text-lg font-semibold hover:bg-pink-600 transition duration-300">
                พัก 10 นาที
              </div>
            </Link>
          </div>
        </div>
      </>
    );
  }

  document.body.classList.add("overflow-y-hidden")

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

        {/* <h1 className="text-center text-xl m-2">visual search task</h1> */}
        <p className="text-right text-xl m-4">
          {trials + 1}/{task_order.length}
        </p>
      </div>
    </div>
  );
}
