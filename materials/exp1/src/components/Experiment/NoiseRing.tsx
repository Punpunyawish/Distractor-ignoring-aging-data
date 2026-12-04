// Fn. of this page is given full instruction and show as instructed.

import ImageLoader from "./ImageLoader";
import OneRing from "./OneRing";

export default function NoiseRings() {
  const orientation = [
    "/overlay/up.png",
    "/overlay/right.png",
    "/overlay/down.png",
    "/overlay/left.png",
    "/overlay/full.png",
    "/overlay/none.png",
    "/overlay/noise.png",
  ];

  const boxColorPallet = [
    "bg-blue-400",
    "bg-red-400",
    "bg-green-400",
    "bg-yellow-400",
    "bg-gray-400",
  ];

  let testOrientation = [6, 6, 6, 6, 6, 6, 6, 6];
  let testColor = [0, 1, 2, 3, 0, 1, 2, 3];

  return (
    <>
      <ImageLoader />
      <div className="w-screen h-screen pt-12">
        <div className="mx-auto container relative">
          <div className="box flex items-center justify-center">
            <p className="text-6xl">+</p>
          </div>
          {testOrientation.map((orientationValue, index) => (
            <OneRing
              key={index}
              orientation={orientation[orientationValue]}
              color={boxColorPallet[testColor[index]]}
              boxClass={`box rotate${index}`}
              subBoxClass={`sub-box srotate${index}`}
            />
          ))}
        </div>
      </div>
    </>
  );
}
