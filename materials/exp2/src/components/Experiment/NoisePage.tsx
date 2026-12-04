"use client"; 

import Image from "next/image";
import { useState, useEffect } from 'react';

export default function NoisePage() {
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0); 

  useEffect(() => {
    setWidth(screen.width);
    setHeight(screen.height);
  }, []);

  return (
    <>
      {width > 0 && (
        <Image
          src={"/overlay/full-noise.png"}
          alt="Spinner"
          layout = "fill"
          objectFit="fill"
          priority
        />
      )}
    </>
  );
}