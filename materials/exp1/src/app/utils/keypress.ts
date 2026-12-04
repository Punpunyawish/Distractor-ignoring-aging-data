import { useEffect } from "react";

interface KeyHandler {
  (event: KeyboardEvent): void;
}

const useKeyPress = (targetKeys: string[], handler: KeyHandler): void => {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (targetKeys.includes(event.key)) {
        handler(event);
      }
    };

    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [targetKeys, handler]);
};

export default useKeyPress;
