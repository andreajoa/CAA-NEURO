"use client";
import { useEffect } from "react";
import { initNativeShell } from "../../lib/nativeBridge";

export default function NativeInit() {
  useEffect(() => {
    initNativeShell();
  }, []);
  return null;
}
