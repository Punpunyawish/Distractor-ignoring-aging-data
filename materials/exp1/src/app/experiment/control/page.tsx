"use client";
import { useState, useEffect } from "react";
import useKeyPress from "@/app/utils/keypress";
import Rings from "@/components/Experiment/Rings";
import Blank from "@/components/Experiment/Blank";
import BlankReady from "@/components/Experiment/BlankReady";
import { saveAs } from "file-saver";
import downloadCSV from "@/app/utils/csv";
import RtToInstruction from "@/app/utils/rt-to-instruction";
import ImageLoader from "@/components/Experiment/ImageLoader";
import Head from "next/head";
import NoisePage from "@/components/Experiment/NoisePage";
import NoiseRings from "@/components/Experiment/NoiseRing";
import { shuffledExperimentTask } from "../../../../data/task";
import taskToInstruct from "@/app/utils/taskToInstruct";
import { shuffledControl } from "../../../../data/control";

export default function Task() {
  const maskingInterval = 20;
  const proactiveProbeInterval = 20;
  const beforeProbeInterval = 200;
  const afterTaskInterval = 200;
  // what trial we are on
  //general variable of the task
  const task = shuffledControl;
  const [trial, setTrials] = useState(-1);
  const [time, setTime] = useState(0);

  //operational variables
  const [clickedTime, setClickedTime] = useState(0);
  const [testOrientation, setTestOrientation] = useState(
    taskToInstruct(task[0])[1]
  );
  const [testColor, setTestColor] = useState(taskToInstruct(task[0])[2]);

  //save variable
  const [save, setSave] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1);

    return () => clearInterval(interval);
  });

  useKeyPress([" "], () => {
    if (trial === -1) {
      setTrials(0);
      setClickedTime(time);
    }
  });

  useKeyPress(["f", "ArrowLeft"], () => {
    setTrials((prev) => prev + 1);
    if (trial === -1) {
      setTrials(0);
      setClickedTime(time);
    }
    if (trial >= 0 && time >= clickedTime && trial + 1 < task.length) {
      setSave((prev) => [
        ...prev,
        [
          task[trial],
          "f",
          time,
          clickedTime,
          time - clickedTime - afterTaskInterval,
        ],
      ]);

      setClickedTime(time);
      setTestOrientation(taskToInstruct(task[trial + 1])[1]);
      setTestColor(taskToInstruct(task[trial + 1])[2]);
    }
  });

  useKeyPress(["j", "ArrowRight"], () => {
    setSave((prev) => [
      ...prev,
      [
        task[trial],
        "j",
        time,
        clickedTime,
        time - clickedTime - afterTaskInterval,
      ],
    ]);
    setTrials((prev) => prev + 1);
    if (trial === -1) {
      setTrials(0);
      setClickedTime(time);
    }
    if (trial >= 0 && time >= clickedTime && trial + 1 < task.length) {
      setClickedTime(time);
      setTestOrientation(taskToInstruct(task[trial + 1])[1]);
      setTestColor(taskToInstruct(task[trial + 1])[2]);
    }
  });

  useKeyPress(["ArrowUp"], () => {
    setSave((prev) => [
      ...prev,
      [
        task[trial],
        "up",
        time,
        clickedTime,
        time - clickedTime - afterTaskInterval,
      ],
    ]);
    setTrials((prev) => prev + 1);
    if (trial === -1) {
      setTrials(0);
      setClickedTime(time);
    }
    if (trial >= 0 && time >= clickedTime && trial + 1 < task.length) {
      setClickedTime(time);
      setTestOrientation(taskToInstruct(task[trial + 1])[1]);
      setTestColor(taskToInstruct(task[trial + 1])[2]);
    }
  });

  useKeyPress(["5"], () => {
    saveAs(downloadCSV(save), "reaction-time-abort.csv");
  });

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
        <Blank />
      </>
    );
  }

  if (trial === task.length) {
    saveAs(downloadCSV(save), "reaction-time-distract.csv");
    setTrials(0);

    return (
      <>
        <p className="p-2 m-2 absolute -z-10">End Of Experiment</p>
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
