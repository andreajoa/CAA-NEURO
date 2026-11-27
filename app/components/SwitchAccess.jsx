"use client";
import { useEffect, useState, useRef } from "react";

export default function SwitchAccess({ cards, onSelect, enabled, interval = 1500 }) {
  const [focusIndex, setFocusIndex] = useState(0);
  const [scanning, setScanning] = useState(false);
  const focusRef = useRef(0);
  const onSelectRef = useRef(onSelect);
  const cardsRef = useRef(cards);

  useEffect(() => {
    focusRef.current = focusIndex;
  }, [focusIndex]);

  useEffect(() => {
    onSelectRef.current = onSelect;
    cardsRef.current = cards;
  }, [onSelect, cards]);

  useEffect(() => {
    if (!enabled || !cards?.length) {
      setScanning(false);
      return;
    }

    setScanning(true);
    setFocusIndex(0);
    focusRef.current = 0;

    const timer = setInterval(() => {
      setFocusIndex((i) => {
        const len = cardsRef.current?.length || 1;
        return (i + 1) % len;
      });
    }, interval);

    const handleKey = (e) => {
      if (e.code === "Space" || e.code === "Enter" || e.code === "KeyA") {
        e.preventDefault();
        const current = cardsRef.current?.[focusRef.current];
        if (current) onSelectRef.current?.(current);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", handleKey);
      setScanning(false);
    };
  }, [enabled, cards?.length, interval]);

  return { focusIndex, scanning };
}
