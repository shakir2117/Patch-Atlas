"use client";

import { useEffect } from "react";

function respectDeviceOrientationLock() {
  const orientation = window.screen?.orientation;
  // Release any app-held lock so the OS rotation lock can take effect.
  if (orientation && typeof orientation.unlock === "function") {
    try {
      orientation.unlock();
    } catch {
      // Some browsers throw if there was no lock; ignore.
    }
  }
}

export default function PwaRegister() {
  useEffect(() => {
    respectDeviceOrientationLock();

    if (!("serviceWorker" in navigator)) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    navigator.serviceWorker.register(`${base}/sw.js`).catch(() => {});
  }, []);
  return null;
}
