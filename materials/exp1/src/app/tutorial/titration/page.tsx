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
import { createShuffleTaskFromGroup } from "../../../../data/taskCounter";
import { useSearchParams } from "next/navigation";
import { trialsPerBlock } from "../../../../data/randomized-setup";
import NextBlockNavigation from "@/components/Navigation/NextBlock";
import { createShuffleTitration } from "../../../../data/titration";
import Link from "next/link";

export default function Task() {
  let maskingInterval = 100;
  let proactiveProbeInterval = 100;
  const beforeProbeInterval = 400;
  const afterTaskInterval = 400;
  // what trial we are on
  //general variable of the task

  const searchParams = useSearchParams();
  let group = 0;
  let startPoint = 0;

  const today = new Date().toISOString().slice(0, 10);
  try {
    group = parseInt(searchParams.get("group") || "0");
    proactiveProbeInterval = parseInt(searchParams.get("probeTime") || "100");
  } catch (e) {
    console.error(e);
  }

  const groupArray = ["แดง", "น้ำตาล", "เขียว", "ม่วง"];
  const groupClass = ["0degree", "90degree", "180degree", "270degree"];

  const task = useMemo(() => createShuffleTitration(group), [group]);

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
  const [endTitration, setEndTitration] = useState(false);
  const [right, setRight] = useState(0);

  // function
  function checkIfEndOfBlock() {
    if (trial === startPoint + trialsPerBlock || trial === task.length - 1) {
      setEndTitration(true);
    }
  }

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
      if (task[trial][1] === 4) {
        setRight((prev) => prev + 1);
      }
      checkIfEndOfBlock();
      setClickedTime(Date.now());
      if (trial !== task.length - 1) {
        setTrials((prev) => prev + 1);
        setTestOrientation(taskToInstruct(task[trial + 1])[1]);
        setTestColor(taskToInstruct(task[trial + 1])[2]);
      }
    }
  });

  useKeyPress(["j", "ArrowRight"], () => {
    if (trial === -1) {
      return;
    }
    if (trial >= 0) {
      if (task[trial][1] === group) {
        setRight((prev) => prev + 1);
      }
      checkIfEndOfBlock();
      setClickedTime(Date.now());
      if (trial !== task.length - 1) {
        setTrials((prev) => prev + 1);
        setTestOrientation(taskToInstruct(task[trial + 1])[1]);
        setTestColor(taskToInstruct(task[trial + 1])[2]);
      }
    }
  });

  useKeyPress(["ArrowUp"], () => {
    if (trial === -1) {
      return;
    }
    if (trial >= 0) {
      if (task[trial][1] !== 4 && task[trial][1] !== group) {
        setRight((prev) => prev + 1);
      }
      checkIfEndOfBlock();
      setClickedTime(Date.now());
      if (trial !== task.length - 1) {
        setTrials((prev) => prev + 1);
        setTestOrientation(taskToInstruct(task[trial + 1])[1]);
        setTestColor(taskToInstruct(task[trial + 1])[2]);
      }
    }
  });

  if (endTitration) {
    return (
      <>
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto text-center my-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Accuracy</h1>
          <p className="text-2xl font-semibold">
            {right}/48 = {((right / 48) * 100).toFixed(2)}%
          </p>
          <Link href="/">
            <div className="text-blue-500 hover:underline mt-4 block">
              Restart Titration
            </div>
          </Link>
        </div>
      </>
    );
  }

  if (trial === -1) {
    return (
      <>
        {/* <p className="p-2 m-2 absolute -z-10">
          {time} : {trial}/ {task.length}
        </p> */}
        <ImageLoader />
        <h1 className="text-center w-screen text-lg p-2 m-2 absolute -z-10">
          กด spacebar เพื่อเริ่ม
        </h1>
        <div className="w-screen justify-center flex absolute h-screen items-end">
          <div className="w-screen max-w-2xl border bg-white p-6 rounded-lg shadow-md w-screen/2 m-4">
            <h1 className="text-2xl font-semibold mb-4">
              ตอบว่าสีที่ขึ้นมาเป็นสีอะไร
            </h1>
            <ul className="list-disc list-inside space-y-2">
              <li>
                กดปุ่ม ขวา หากสีที่ขึ้นมาเป็นสี{" "}
                <span className={`text-${groupClass[group]}`}>
                  {groupArray[group]}
                </span>{" "}
              </li>
              <li>กดปุ่ม บน หากสีที่ขึ้นมาเป็นสีอื่น</li>
              <li>กดปุ่ม ซ้าย หากสีที่ขึ้นมาเป็นสีเทา</li>
              <li>หากมองไม่ทัน ให้เดาโดยนึกสีที่จำได้มากที่สุด</li>
            </ul>
          </div>
        </div>
        <Blank />
      </>
    );
  }

  if (trial === task.length) {
    setEndTitration(true);
    return (
      <>
        <p className="p-2 m-2 absolute -z-10">พัก 2 นาที เปลี่ยนเกม</p>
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
          {/* <p className="p-2 m-2 absolute -z-10">
            {time} : {trial}/ {task.length}
          </p> */}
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
          {/* <p className="p-2 m-2 absolute -z-10">
            {time} : {trial}/ {task.length}
          </p> */}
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
          {/* <p className="p-2 m-2 absolute -z-10">
            {time} : {trial}/ {task.length}
          </p> */}
          <Rings testOrientation={testOrientation} testColor={testColor} />;
        </>
      );
    } else if (time <= clickedTime + afterTaskInterval) {
      return (
        <>
          {/* <p className="p-2 m-2 absolute -z-10">
            {time} : {trial}/ {task.length}
          </p> */}
          <ImageLoader />
          <BlankReady />
        </>
      );
    }
  }

  return (
    <>
      {/* <p className="p-2 m-2 absolute -z-10">
        {time} : {trial}/ {task.length}
      </p> */}
      <ImageLoader />
      <BlankReady />
    </>
  );
}
