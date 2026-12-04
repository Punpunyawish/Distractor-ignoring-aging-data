"use client";
import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import useKeyPress from "@/app/utils/keypress";
import { reaction_task_random } from "../../../../data/reaction-time";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import createReactionTrain from "../../../../data/reaction-train";
import Rings from "@/components/Experiment/Rings";
import ImageLoader from "@/components/Experiment/ImageLoader";
import NoiseRings from "@/components/Experiment/NoiseRing";
import RtToInstruction from "@/app/utils/rt-to-instruction";
import Blank from "@/components/Experiment/Blank";
import NextBlockNavigation from "@/components/Navigation/NextBlock";

export default function RT() {
  const [status, setStatus] = useState(0);
  const [wrong, setWrong] = useState(0);

  const [trial, setTrials] = useState(0);
  const [time, setTime] = useState(0);
  const [clickedTime, setClickedTime] = useState(0);
  const [response, setResponse] = useState("");

  let group = 0;
  let groupDistract = 0;
  let name = "not-identified";
  let seed = 0;
  let block = 0;
  let shuffleOrder = "";
  let probeTime = 100;

  try {
    const searchParams = useSearchParams();
    group = parseInt(searchParams.get("group") || "0");
    groupDistract = parseInt(searchParams.get("groupDistract") || "0");
    name = searchParams.get("name") || "not-identified";
    seed = parseInt(searchParams.get("seed") || "0");
    block = parseInt(searchParams.get("block") || "0");
    shuffleOrder = searchParams.get("shuffleOrder") || "121212";
    probeTime = parseInt(searchParams.get("probeTime") || "100");
  } catch (e) {
    console.error(e);
  }

  const groupArray = ["แดง", "น้ำตาล", "เขียว", "ม่วง"];
  const groupClass = ["0degree", "90degree", "180degree", "270degree"];

  const numberOfCircles = 8;
  const radius = 100; // Distance from the center to each circle

  // Function to generate positions for the circles
  const circles = Array.from({ length: numberOfCircles }).map((_, index) => {
    const angle = index * (360 / numberOfCircles) * (Math.PI / 180); // Convert degrees to radians
    const x = radius * Math.cos(angle); // X position
    const y = radius * Math.sin(angle); // Y position
    return { x, y };
  });

  const task = useMemo(() => createReactionTrain(group), [group]);
  const [testOrientation, setTestOrientation] = useState(
    RtToInstruction(task[0])[0]
  );
  const [testColor, setTestColor] = useState(RtToInstruction(task[0])[1]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 10);

    return () => clearInterval(interval);
  });

  useKeyPress([" "], () => {
    if (status === 0 || status === 1) {
      setStatus((prev) => prev + 1);
      setClickedTime(time);
    }
  });

  useKeyPress(["f", "ArrowLeft"], () => {
    if (task[trial][2] === 4) {
      setTrials((prev) => prev + 1);
      if (trial === -1) {
        setTrials(0);
        setClickedTime(time);
      }
      if (trial >= 0 && trial + 1 < task.length) {
        setClickedTime(time);
        setTestOrientation(RtToInstruction(task[trial + 1])[0]);
        setTestColor(RtToInstruction(task[trial + 1])[1]);
      }
      if (trial >= task.length - 1) {
        setTrials(0);
        setStatus(99);
      }
      setResponse("");
    } else {
      setTrials((prev) => prev);
      setResponse("ผิด กรุณาตอบใหม่");
      setClickedTime(time + 20);
      setWrong((prev) => prev + 1);
    }
  });

  useKeyPress(["j", "ArrowRight"], () => {
    if (task[trial][2] === group) {
      setTrials((prev) => prev + 1);
      if (trial === -1) {
        setTrials(0);
        setClickedTime(time);
      }
      if (trial >= 0 && trial + 1 < task.length) {
        setClickedTime(time);
        setTestOrientation(RtToInstruction(task[trial + 1])[0]);
        setTestColor(RtToInstruction(task[trial + 1])[1]);
      }
      if (trial >= task.length - 1) {
        setTrials(0);
        setStatus(99);
      }
      setResponse("");
    } else {
      setTrials((prev) => prev);
      setResponse("ผิด กรุณาตอบใหม่");
      setWrong((prev) => prev + 1);
      setClickedTime(time + 20);
    }
  });

  useKeyPress(["ArrowUp"], () => {
    if (task[trial][2] !== group && task[trial][2] !== 4) {
      setTrials((prev) => prev + 1);
      if (trial === -1) {
        setTrials(0);
        setClickedTime(time);
      }
      if (trial >= 0 && trial + 1 < task.length) {
        setClickedTime(time);
        setTestOrientation(RtToInstruction(task[trial + 1])[0]);
        setTestColor(RtToInstruction(task[trial + 1])[1]);
      }
      if (trial >= task.length - 1) {
        setTrials(0);
        setStatus(99);
      }
      setResponse("");
    } else {
      setTrials((prev) => prev);
      setResponse("ผิด กรุณาตอบใหม่");
      setWrong((prev) => prev + 1);
      setClickedTime(time + 20);
    }
  });

  if (status === 0) {
    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
          <h1 className="text-center text-4xl font-bold mb-2">
            Visual Search Task
          </h1>
          <h1 className="text-center text-4xl font-bold mb-6">
            ตอบว่าวงที่เห็นคือสีอะไร
          </h1>
          <div className="w-full max-w-2xl border bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-semibold mb-4">วิธีการเล่น</h1>
            <ul className="list-disc list-inside space-y-2">
              <li>กติกา มองไปที่เครื่องหมายกากบาทกลางจอ</li>
              <li>
                หน้าจอจะปรากฏวงกลม 1 วงสั้น ๆ ให้พยายามมองว่าวงนั้นเป็นสีอะไร
              </li>
              <li>
                กดปุ่ม ขวา ถ้าวงกลมที่เห็นเป็นสี{" "}
                <span className={`text-${groupClass[group]}`}>
                  {groupArray[group]}
                </span>
              </li>
              <li>กดปุ่ม บน ถ้าเห็นวงกลมที่เห็นเป็นสีอื่น</li>
              <li>กดปุ่ม ซ้าย ถ้าเห็นวงกลมที่เห็นไม่มีสี (เป็นสีเทา)</li>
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
            <div className="flex justify-center items-center">
              <div className="relative flex items-center justify-center border w-1/2 aspect-square">
                <div>+</div>
                {circles.map((circle, index) => (
                  <div
                    key={index}
                    className="absolute w-12 h-12 bg-transparent rounded-full"
                    style={{
                      transform: `translate(${circle.x}px, ${circle.y}px)`,
                    }}
                  ></div>
                ))}
                <div
                  className={`absolute w-12 h-12 bg-${groupClass[group]} rounded-full`}
                  style={{
                    transform: `translate(${0}px, ${100}px)`,
                  }}
                ></div>
                <div
                  className={`absolute w-10 h-10 bg-white rounded-full`}
                  style={{
                    transform: `translate(${0}px, ${100}px)`,
                  }}
                ></div>
              </div>
            </div>
          </div>
          <h1 className="text-center text-xl mt-6">
            เนื่องจากเป็นสี {groupArray[group]} ต้องกดปุ่มขวา เพื่อตอบ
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
              คุณผิดทั้งหมด {wrong} ครั้ง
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
              probeTime={probeTime}
            />
            {/* TO DO: Add go to next box component */}
            {/* <Link
              href={`/experiment/instruct?group=${group}&groupDistract=${groupDistract}&name=${name}`}
            >
              <div className="bg-pink-500 text-white text-center px-6 py-2 rounded-full text-lg font-semibold hover:bg-pink-600 transition duration-300">
                ไปยังตัวอย่างถัดไป
              </div>
            </Link> */}
          </div>
        </div>
      </>
    );
  }

  document.body.classList.add("overflow-y-hidden");

  if (trial >= 0 && time <= clickedTime + task[trial][0]) {
    return (
      <>
        <p className="p-2 m-2 absolute -z-10">{trial}</p>
        {time} : {task.length}
        <ImageLoader />
        <Rings testOrientation={testOrientation} testColor={testColor} />
      </>
    );
  }
  if (
    time >= clickedTime + task[trial][0] &&
    time <= clickedTime + task[trial][0] + 20
  ) {
    return (
      <>
        <p className="p-2 m-2 absolute -z-10">{trial}</p>
        {time} : {task.length}
        <ImageLoader />
        <NoiseRings />
      </>
    );
  }
  if (trial >= 0 && time >= clickedTime + 20) {
    return (
      <>
        <p className="p-2 m-2 absolute -z-10">{trial}</p>
        {time} : {task.length}
        <p className="p-2 m-2 absolute -z-10 top-2/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-red-500">
          {response}
        </p>
        <ImageLoader />
        <Blank />
      </>
    );
  }
}
