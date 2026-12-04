"use client";
import { useState, useEffect, useMemo } from "react";
import useKeyPress from "@/app/utils/keypress";
import Rings from "@/components/Experiment/Rings";
import Blank from "@/components/Experiment/Blank";
import BlankReady from "@/components/Experiment/BlankReady";
import { saveAs } from "file-saver";
import downloadCSV from "@/app/utils/csv";
import ImageLoader from "@/components/Experiment/ImageLoader";
import NoiseRings from "@/components/Experiment/NoiseRing";
import taskToInstruct from "@/app/utils/taskToInstruct";
import { createShuffleDistractFromGroup } from "../../../../data/distractorCounter";
import { useSearchParams } from "next/navigation";
import { trialsPerBlock } from "../../../../data/randomized-setup";
import NextBlockNavigation from "@/components/Navigation/NextBlock";

export default function Task() {
  let maskingInterval = 100;
  let proactiveProbeInterval = 100;
  const beforeProbeInterval = 400;
  const afterTaskInterval = 400;
  // what trial we are on
  //general variable of the task

  const searchParams = useSearchParams();
  let group = 0;
  let groupDistract = 0;
  let startPoint = 0;
  let name = "not-identified";
  let seed = 0;
  let block = 0;
  let shuffleOrder = "";

  const today = new Date().toISOString().slice(0, 10);
  try {
    group = parseInt(searchParams.get("group") || "0");
    groupDistract = parseInt(searchParams.get("groupDistract") || "0");
    name = searchParams.get("name") || "not-identified";
    startPoint = parseInt(searchParams.get("startPoint") || "0");
    seed = parseInt(searchParams.get("seed") || "0");
    block = parseInt(searchParams.get("block") || "0");
    shuffleOrder = searchParams.get("shuffleOrder") || "";
    proactiveProbeInterval = parseInt(searchParams.get("probeTime") || "100");
  } catch (e) {
    console.error(e);
  }

  const groupArray = ["แดง", "น้ำตาล", "เขียว", "ม่วง"];
  const groupClass = ["0degree", "90degree", "180degree", "270degree"];

  // what trial we are on
  //general variable of the task
  const task = useMemo(
    () => createShuffleDistractFromGroup(groupDistract, seed),
    [groupDistract, seed]
  );

  const [trial, setTrials] = useState(-1);
  const [time, setTime] = useState(0);
  //operational variables
  const [clickedTime, setClickedTime] = useState(0);
  const [testOrientation, setTestOrientation] = useState(
    taskToInstruct(task[startPoint])[1]
  );
  const [testColor, setTestColor] = useState(
    taskToInstruct(task[startPoint])[2]
  );
  const [changeBlock, setChangeBlock] = useState(false);
  //save variable
  const [save, setSave] = useState<any[]>([]);

  // function
  useEffect(() => {
    function checkIfEndOfBlock() {
      if (trial === startPoint + trialsPerBlock || trial === task.length) {
        saveAs(
          downloadCSV(save),
          `${name}-distract-${groupDistract}reaction-time-${startPoint}-${block}.csv`
        );
        setChangeBlock(true);
        return;
      }
    }

    checkIfEndOfBlock(); // Call the function when the effect runs
  }, [
    trial,
    startPoint,
    task.length,
    save,
    name,
    groupDistract,
    setChangeBlock,
    block,
    group,
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(Date.now());
    }, 1);

    return () => clearInterval(interval);
  });

  useKeyPress([" "], () => {
    if (trial === -1) {
      setTrials(startPoint);
      setClickedTime(Date.now());
    }
  });

  useKeyPress(["f", "ArrowLeft"], () => {
    if (trial === -1) {
      return;
    }

    if (trial >= 0) {
      setSave((prev) => [
        ...prev,
        [
          trial,
          task[trial],
          "f",
          Date.now(),
          ,
          clickedTime,
          Date.now() - clickedTime - afterTaskInterval,
          testOrientation,
          testColor,
        ],
      ]);

      setClickedTime(Date.now());
      if (trial !== task.length - 1) {
        setTestOrientation(taskToInstruct(task[trial + 1])[1]);
        setTestColor(taskToInstruct(task[trial + 1])[2]);
      }
      setTrials((prev) => prev + 1);
    }
  });

  useKeyPress(["j", "ArrowRight"], () => {
    if (trial === -1) {
      return;
    }

    if (trial >= 0) {
      setSave((prev) => [
        ...prev,
        [
          trial,
          task[trial],
          "j",
          Date.now(),
          clickedTime,
          Date.now() - clickedTime - afterTaskInterval,
          testOrientation,
          testColor,
        ],
      ]);

      setClickedTime(Date.now());
      if (trial !== task.length - 1) {
        setTestOrientation(taskToInstruct(task[trial + 1])[1]);
        setTestColor(taskToInstruct(task[trial + 1])[2]);
      }
      setTrials((prev) => prev + 1);
    }
  });

  useKeyPress(["ArrowUp"], () => {
    if (trial === -1) {
      return;
    }

    if (trial >= 0) {
      setSave((prev) => [
        ...prev,
        [
          trial,
          task[trial],
          "up",
          Date.now(),
          clickedTime,
          Date.now() - clickedTime - afterTaskInterval,
          testOrientation,
          testColor,
        ],
      ]);

      setClickedTime(Date.now());
      if (trial !== task.length - 1) {
        setTestOrientation(taskToInstruct(task[trial + 1])[1]);
        setTestColor(taskToInstruct(task[trial + 1])[2]);
      }
      setTrials((prev) => prev + 1);
    }
  });

  useKeyPress(["5"], () => {
    saveAs(
      downloadCSV(save),
      `${name}-distract-abort-${groupDistract}-${today}.csv`
    );
  });

  if (changeBlock) {
    return (
      <>
        <NextBlockNavigation
          name={name}
          group={group}
          groupDistract={groupDistract}
          block={block}
          seed={seed}
          shuffleOrder={shuffleOrder}
          probeTime={proactiveProbeInterval}
        />
      </>
    );
  }

  if (trial === -1) {
    return (
      <>
        <p className="p-2 m-2 absolute -z-10">
          {time} : {trial}/ {task.length}
        </p>
        <ImageLoader />
        <h1 className="text-center w-screen text-lg p-2 m-2 absolute -z-10">
          กด spacebar เพื่อเริ่ม
        </h1>
        <div className="w-screen justify-center flex absolute h-screen items-end">
          <div className="w-screen max-w-2xl border bg-white p-6 rounded-lg shadow-md w-screen/2 m-4">
            <h1 className="text-2xl font-semibold mb-4">
              อย่าสนใจสี{" "}
              <span className={`text-${groupClass[group]}`}>
                {groupArray[group]}
              </span>{" "}
            </h1>
            <ul className="list-disc list-inside space-y-2">
              {/* <li>การทดลองประกอบไปด้วยเกมทั้งสองแบบที่ฝึกมา</li> */}

              <li>
                กดปุ่ม ขวา ถ้าหากวงกลมเปิดทางด้านขวา กดปุ่ม ซ้าย
                ถ้าหากวงกลมเปิดทางด้านซ้าย
              </li>
              <li className="font-bold text-xl">
                ตัวช่วย : สี
                <span className={`text-${groupClass[group]}`}>
                  {groupArray[group]}
                </span>{" "}
                มักจะเป็นคำตอบน้อยกว่าสีอื่น 4 เท่า
              </li>
              {/* <hr />
              <li>
                กดปุ่ม ขวา หากสีที่ขึ้นมาเป็นสี{" "}
                <span className={`text-${groupClass[group]}`}>
                  {groupArray[group]}
                </span>{" "}
              </li>
              <li>กดปุ่ม บน หากสีที่ขึ้นมาเป็นสีอื่น</li>
              <li>กดปุ่ม ซ้าย หากสีที่ขึ้นมาเป็นสีเทา</li>
              <li>หากมองไม่ทัน ให้เดาโดยนึกสีที่จำได้มากที่สุด</li> */}
            </ul>
          </div>
        </div>
        <Blank />
      </>
    );
  }

  if (trial === task.length) {
    saveAs(
      downloadCSV(save),
      `${name}-distract-${groupDistract}reaction-time-${startPoint}-${block}.csv`
    );
    setChangeBlock(true);
    return (
      <>
        <div className="p-2">
          {/* TO DO: Implement component to link to next experiment */}
          <NextBlockNavigation
            name={name}
            group={group}
            groupDistract={groupDistract}
            block={block}
            seed={seed}
            shuffleOrder={shuffleOrder}
            probeTime={proactiveProbeInterval}
          />
        </div>
      </>
    );
  }

  if (task[trial][0] === 0 && trial >= 0) {
    if (
      time >= clickedTime + beforeProbeInterval &&
      time <= clickedTime + beforeProbeInterval + proactiveProbeInterval
    ) {
      return (
        <>
          <p className="p-2 m-2 absolute -z-10">
            {time} : {trial}/ {task.length}
          </p>
          <ImageLoader />
          <Rings testOrientation={testOrientation} testColor={testColor} />
        </>
      );
    }
    if (
      time >= clickedTime + beforeProbeInterval + proactiveProbeInterval &&
      time <=
        clickedTime +
          beforeProbeInterval +
          proactiveProbeInterval +
          maskingInterval
    ) {
      return (
        <>
          <ImageLoader />
          <NoiseRings />
        </>
      );
    }
    if (
      time >=
      clickedTime +
        beforeProbeInterval +
        proactiveProbeInterval +
        maskingInterval
    ) {
      return (
        <>
          <p className="p-2 m-2 absolute -z-10">
            {time} : {trial}/ {task.length}
          </p>
          <ImageLoader />
          <BlankReady />
        </>
      );
    }
  }

  if (task[trial][0] === 1) {
    if (time > clickedTime + afterTaskInterval) {
      return (
        <>
          <p className="p-2 m-2 absolute -z-10">
            {time} : {trial}/ {task.length}
          </p>
          <Rings testOrientation={testOrientation} testColor={testColor} />;
        </>
      );
    } else if (time <= clickedTime + afterTaskInterval) {
      return (
        <>
          <p className="p-2 m-2 absolute -z-10">
            {time} : {trial}/ {task.length}
          </p>
          <ImageLoader />
          <BlankReady />
        </>
      );
    }
  }

  return (
    <>
      <p className="p-2 m-2 absolute -z-10">
        {time} : {trial}/ {task.length}
      </p>
      <ImageLoader />
      <BlankReady />
    </>
  );
}
