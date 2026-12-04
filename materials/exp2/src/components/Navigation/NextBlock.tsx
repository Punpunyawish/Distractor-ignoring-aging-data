import Link from "next/link";

export default function NextBlockNavigation(props: {
  name: string;
  group: number;
  groupDistract: number;
  block: number;
  seed: number;
  shuffleOrder: string;
  probeTime: number;
}) {
  const { name, group, groupDistract, block, seed, shuffleOrder, probeTime } =
    props;
  const nextBlock = block + 1;
  let startPointTask = 0;
  let startPointDistract = 0;

  // TO DO: fix logic error
  for (let i = 0; i <= block; i++) {
    if (Number(shuffleOrder[i]) === 1) {
      startPointTask += 200;
    }
    if (Number(shuffleOrder[i]) === 2) {
      startPointDistract += 200;
    }
  }

  if (block === 5) {
    return (
      <>
        <h1>สิ้นสุดการทดลอง</h1>
        <p>ขอบคุณที่เข้าร่วมการทดลอง</p>
      </>
    );
  }

  if (Number(shuffleOrder[nextBlock]) === 1) {
    return (
      <>
        <hr className="p-2" />
        <h1 className="text-center text-lg p-2">
          พัก 2 นาที: เกมต่อไปเป็นเกมบอกสิ่งรบกวน (HF)
        </h1>
        <div className="flex justify-center m-2">
          <button
            onClick={() =>
              (window.location.href = `/experiment/task?group=${group}&groupDistract=${groupDistract}&name=${name}&block=${nextBlock}&shuffleOrder=${shuffleOrder}&seed=${seed}&startPoint=${startPointTask}&probeTime=${probeTime}`)
            }
            className="text-center text-white text-lg bg-pink-600 rounded-full hover:bg-pink-500 p-2"
          >
            ไปยังเกมถัดไป
          </button>
        </div>
      </>
    );
  }
  if (Number(shuffleOrder[nextBlock]) === 2) {
    return (
      <>
        <hr className="p-2" />
        <h1 className="text-center text-lg p-2">
          พัก 2 นาที: เกมต่อไปเป็นเกมบอกสิ่งรบกวน (LF)
        </h1>
        <div className="flex justify-center m-2">
          <div className="text-center text-white text-lg bg-pink-600 rounded-full hover:bg-pink-500 w-1/2">
            <button
              onClick={() =>
                (window.location.href = `/experiment/distract?group=${group}&groupDistract=${groupDistract}&name=${name}&block=${nextBlock}&shuffleOrder=${shuffleOrder}&seed=${seed}&startPoint=${startPointDistract}&probeTime=${probeTime}`)
              }
            >
              {" "}
              ไปยังเกมถัดไป{" "}
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <p>Some error occur: มีปัญหาขัดข้อง</p>
      <p>
        name {typeof name}, group {typeof group}, , groupDistract{" "}
        {groupDistract}, , block {block}, , seed {seed}, , shuffleOrder{" "}
        {Number(shuffleOrder[nextBlock]) === 2}
      </p>
    </>
  );
}
