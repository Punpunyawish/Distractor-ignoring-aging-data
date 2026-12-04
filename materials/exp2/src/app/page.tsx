"use client";

import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [group, setGroup] = useState("");
  const [groupDistract, setGroupDistract] = useState("");
  const [name, setName] = useState("");
  const [shuffleOrder, setShuffleOrder] = useState("");
  const [seed, setSeed] = useState("");
  const [probeTime, setProbeTime] = useState("100");

  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
        <div className="w-full max-w-2xl p-6 rounded-lg shadow-md bg-white border text-center">
          <h1 className="text-4xl font-bold mb-6">Visual Search Experiment</h1>
          <div className="w-24 h-1 bg-pink-500 mx-auto mb-6"></div>
          <h2 className="text-2xl font-semibold mb-4">CCCN Lab</h2>
          <h3 className="text-xl mb-4">
            Faculty of Medicine, Chulalongkorn University
          </h3>
          <p className="text-sm mb-4">
            วิธีใช้งาน : กรอก Group และ Probe time สำหรับ titration,
            กรอกทุกช่องสำหรับการทดลอง
          </p>
          <form className="my-8">
            <div className="flex items-center space-x-4 m-2">
              <label className="text-lg font-semibold text-gray-700 w-1/4">
                Group
              </label>
              <input
                type="text"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:outline-none p-3 rounded-lg w-full"
                required
              />
            </div>
            <div className="flex items-center space-x-4 m-2">
              <label className="text-lg font-semibold text-gray-700 w-1/4">
                Group Ignore
              </label>
              <input
                type="text"
                value={groupDistract}
                onChange={(e) => setGroupDistract(e.target.value)}
                className="border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:outline-none p-3 rounded-lg w-full"
                required
              />
            </div>
            <div className="flex items-center space-x-4 m-2">
              <label className="text-lg font-semibold text-gray-700 w-1/4">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:outline-none p-3 rounded-lg w-full"
                required
              />
            </div>
            <div className="flex items-center space-x-4 m-2">
              <label className="text-lg font-semibold text-gray-700 w-1/4">
                Shuffle Order
              </label>
              <input
                type="text"
                value={shuffleOrder}
                onChange={(e) => setShuffleOrder(e.target.value)}
                className="border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:outline-none p-3 rounded-lg w-full"
                required
              />
            </div>
            <div className="flex items-center space-x-4 m-2">
              <label className="text-lg font-semibold text-gray-700 w-1/4">
                Seed
              </label>
              <input
                type="number"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                className="border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:outline-none p-3 rounded-lg w-full"
                required
              />
            </div>
            {/* <div className="flex items-center space-x-4 m-2">
              <label className="text-lg font-semibold text-gray-700 w-1/4">
                Probe Time
              </label>
              <input
                type="number"
                value={probeTime}
                onChange={(e) => setProbeTime(e.target.value)}
                className="border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:outline-none p-3 rounded-lg w-full"
                required
              />
            </div> */}
          </form>
          {/* <Link
            href={`/tutorial/titration?group=${group}&probeTime=${probeTime}`}
            className="text-center text-white text-lg bg-pink-600 rounded-full hover:bg-pink-500 w-1/2 p-2 m-2"
          >
            Start Titration
          </Link> */}

          <Link
            href={`/tutorial/task?group=${group}&groupDistract=${groupDistract}&name=${name}&block=0&shuffleOrder=${shuffleOrder}&seed=${seed}&probeTime=${probeTime}`}
            className="text-center text-white text-lg bg-pink-600 rounded-full hover:bg-pink-500 w-1/2 p-2 m-2"
          >
            Start Tutorial
          </Link>
        </div>
      </div>
    </>
  );
}
