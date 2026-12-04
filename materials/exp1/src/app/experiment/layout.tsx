"use client";
// layout is to check screen-size : force to be over 700x700

import SmallScreen from "@/components/Warning/SmallScreen";
import { useState, useEffect } from "react";

export default function ExperimentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [screen, setScreen] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    setScreen({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", () => {
      setScreen({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    });
    return () => {
      window.removeEventListener("resize", () => {
        setScreen({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      });
    };
  }, []);

  if (screen.width <= 700 || screen.height <= 700) {
    return <SmallScreen />;
  }
  document.body.classList.add("overflow-y-hidden");
  return <>{children}</>;
}
