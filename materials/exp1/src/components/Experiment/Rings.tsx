// Fn. of this page is given full instruction and show as instructed.

import ImageLoader from "./ImageLoader";
import OneRing from "./OneRing";

export default function Rings(props: any) {
  const orientation = [
    "/overlay/up.png",
    "/overlay/right.png",
    "/overlay/down.png",
    "/overlay/left.png",
    "/overlay/full.png",
    "/overlay/none.png",
  ];

  const boxColorPallet = [
    "bg-0degree",
    "bg-90degree",
    "bg-180degree",
    "bg-270degree",
    "bg-grayn",
  ];

  let testOrientation = [0, 0, 0, 0, 0, 0, 0, 0];
  let testColor = [4, 4, 4, 4, 4, 4, 4, 4];

  testOrientation = props.testOrientation;
  testColor = props.testColor;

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
