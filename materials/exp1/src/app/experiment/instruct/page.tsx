"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function Instruction() {
  const searchParams = useSearchParams();
  let group = 0;
  let groupDistract = 0;
  let name = "not-identified";

  try {
    group = parseInt(searchParams.get("group") || "0");
    groupDistract = parseInt(searchParams.get("groupDistract") || "0");
    name = searchParams.get("name") || "not-identified";
  } catch (e) {
    console.error(e);
  }

  const groupArray = ["แดง", "น้ำตาล", "เขียว", "ม่วง"];
  const groupClass = ["0degree", "90degree", "180degree", "270degree"];

  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
        <h1 className="text-center text-4xl font-bold mb-2">
          Visual Search Task
        </h1>
        <h1 className="text-center text-4xl font-bold mb-6">การทดลอง</h1>
        <div className="w-full max-w-2xl border bg-white p-6 rounded-lg shadow-md">
          <h1 className="text-2xl font-semibold mb-4">กติกา</h1>
          <ul className="list-disc list-inside space-y-2">
            <li>การทดลองจริงประกอบไปด้วยเกมทั้งสองแบบที่ฝึกมา</li>
            <li>
                กดปุ่ม ขวา ถ้าหากวงกลมเปิดทางด้านขวา กดปุ่ม ซ้าย ถ้าหากวงกลมเปิดทางด้านซ้าย
            </li>
            {/* <li>ให้ใช้ตัวช่วยที่จะบอก ในการหาคำตอบ</li> */}
            {/* <li className="font-bold text-xl"> 
              ตัวช่วย : สี
              <span className={`text-${groupClass[group]}`}>
                {groupArray[group]}
              </span>{" "}
              มักจะเป็นคำตอบบ่อยกว่าสีอื่น 4 เท่า
            </li> */}
            <hr />
            <li>
              กดปุ่ม ขวา หากสีที่ขึ้นมาเป็นสี{" "}
              <span className={`text-${groupClass[group]}`}>
                {groupArray[group]}
              </span>{" "}
            </li>
            <li>กดปุ่ม บน หากทีี่ขึ้นมาเป็นสีอื่น</li>
            <li>กดปุ่ม ซ้าย หากที่ขึ้นมาเป็นสีเทา</li>
            <li>หากมองไม่ทัน ให้เดาโดยนึกสีที่จำได้มากที่สุด</li>
          </ul>
          <Link
            href={`/experiment/task?group=${group}&groupDistract=${groupDistract}&name=${name}`}
          >
            <div className="bg-pink-500 text-white text-center px-6 py-2 rounded-full text-lg font-semibold hover:bg-pink-600 transition duration-300 my-6">
              เริ่มการทดลอง
            </div>
          </Link>
        </div>
      </div>
    </>
  );
}
