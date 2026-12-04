import Image from "next/image";

export default function OneRing(props: any) {
  const orientation = props.orientation;
  const color = props.color;
  const boxClass = props.boxClass;
  const subBoxClass = props.subBoxClass;

  return (
    <>
      <div className={`${boxClass}`}>
        <div className={`${subBoxClass}`}>
          <Image
            src={orientation}
            width={175}
            height={175}
            alt="Spinner"
            className="relative z-10"
            priority
          />
          <div
            className={`${color} rounded-full absolute inset-0 z-0 m-2`}
          ></div>
        </div>
      </div>
    </>
  );
}
