"use client";

import { useState, useEffect, useRef } from "react";

const words = [
  { text: "community.", color: "text-cyan-400" },
  { text: "builders.", color: "text-blue-500" },
  { text: "innovators.", color: "text-purple-500" },
  { text: "founders.", color: "text-cyan-400" },
  { text: "future.", color: "text-blue-500" },
];

export function RotatingText() {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>(null);

  useEffect(() => {
    const current = words[wordIndex].text;

    if (!isDeleting && displayed === current) {
      // Finished typing — pause then start deleting
      timeoutRef.current = setTimeout(() => setIsDeleting(true), 1500);
    } else if (isDeleting && displayed === "") {
      // Finished deleting — move to next word
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
    } else {
      // Type or delete one character
      const speed = isDeleting ? 50 : 100;
      timeoutRef.current = setTimeout(() => {
        setDisplayed(
          isDeleting
            ? current.slice(0, displayed.length - 1)
            : current.slice(0, displayed.length + 1)
        );
      }, speed);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [displayed, isDeleting, wordIndex]);

  return (
    <span className={`font-semibold ${words[wordIndex].color}`}>
      {displayed}
      <span className="animate-pulse">|</span>
    </span>
  );
}
