"use client";
import { useState, useEffect } from "react";
import useKeyPress from "@/app/utils/keypress";
import Rings from "@/components/Experiment/Rings";
import { reaction_task_random } from "../../../../data/reaction-time";
import Blank from "@/components/Experiment/Blank";
import BlankReady from "@/components/Experiment/BlankReady";
import { saveAs } from "file-saver";
import downloadCSV from "@/app/utils/csv";
import RtToInstruction from "@/app/utils/rt-to-instruction";
import ImageLoader from "@/components/Experiment/ImageLoader";
import Head from "next/head";
import NoisePage from "@/components/Experiment/NoisePage";
import NoiseRings from "@/components/Experiment/NoiseRing";

export default function Task() {
  // what trial we are on
  //general variable of the task
  const task = reaction_task_random;
  const [trial, setTrials] = useState(-1);
  const [time, setTime] = useState(0);

  //operational variables
  const [clickedTime, setClickedTime] = useState(0);
  const [testOrientation, setTestOrientation] = useState(
    RtToInstruction(task[0])[0]
  );
  const [testColor, setTestColor] = useState(RtToInstruction(task[0])[1]);

  //save variable
  const [save, setSave] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 10);

    return () => clearInterval(interval);
  });

  useKeyPress([" "], () => {
    if (trial === -1) {
      setTrials(0);
      setClickedTime(time);
    }
  });

  useKeyPress(["f"], () => {
    setTrials((prev) => prev + 1);
    if (trial === -1) {
      setTrials(0);
      setClickedTime(time);
    }
    if (trial >= 0 && trial + 1 < task.length) {
      setSave((prev) => [...prev, [task[trial], "f"]]);

      setClickedTime(time);
      setTestOrientation(RtToInstruction(task[trial + 1])[0]);
      setTestColor(RtToInstruction(task[trial + 1])[1]);
    }
  });

  useKeyPress(["j"], () => {
    setSave((prev) => [...prev, [task[trial], "j"]]);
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
  });

  if (trial === -1) {
    return (
      <>
        <p className="p-2 m-2 absolute -z-10">{trial}</p>
        {time} : {task.length}
        <ImageLoader />
        <Blank />
      </>
    );
  }

  if (trial === task.length) {
    saveAs(downloadCSV(save), "reaction-time.csv");
    return (
      <>
        <p className="p-2 m-2 absolute -z-10">End Of Experiment</p>
      </>
    );
  }

  if (
    trial >= 0 &&
    time >= clickedTime + 20 &&
    time <= clickedTime + 20 + task[trial][0] + 1
  ) {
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
    trial >= 0 &&
    time >= clickedTime + 20 + task[trial][0] + 1 &&
    time <= clickedTime + 20 + task[trial][0] + 10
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
        <ImageLoader />
        <NoiseRings />
      </>
    );
  }

  return (
    <>
      <p className="p-2 m-2 absolute -z-10">{trial}</p>
      {time} : {task.length}
      <ImageLoader />
      <Blank />
    </>
  );
}
