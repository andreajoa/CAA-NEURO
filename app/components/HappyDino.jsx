"use client";
import { motion, useReducedMotion } from "motion/react";

export default function HappyDino({ size = 124, celebrating = false }) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        flexShrink: 0,
      }}
    >
      {/* Floating joyful sparkles around the dinosaur */}
      {celebrating && !reduceMotion && (
        <>
          <motion.span
            animate={{ y: [0, -10, 0], opacity: [0.4, 1, 0.4], scale: [0.85, 1.15, 0.85] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ position: "absolute", top: -4, left: 4, fontSize: Math.max(14, size * 0.16), pointerEvents: "none" }}
          >
            ✨
          </motion.span>
          <motion.span
            animate={{ y: [0, -12, 0], opacity: [0.45, 1, 0.45], scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: 0.35 }}
            style={{ position: "absolute", top: 0, right: 2, fontSize: Math.max(14, size * 0.16), pointerEvents: "none" }}
          >
            💛
          </motion.span>
          <motion.span
            animate={{ y: [0, -8, 0], opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.65 }}
            style={{ position: "absolute", bottom: 8, right: -4, fontSize: Math.max(12, size * 0.14), pointerEvents: "none" }}
          >
            🧩
          </motion.span>
        </>
      )}

      <motion.img
        src="/dino-mascot.png"
        alt="Dinossauro feliz do CAA Neuro"
        width={size}
        height={size}
        animate={
          reduceMotion
            ? undefined
            : celebrating
            ? {
                y: [0, -12, 0, -7, 0],
                rotate: [0, -5, 5, -3, 0],
                scale: [1, 1.05, 0.98, 1.03, 1],
              }
            : {
                y: [0, -5, 0],
                rotate: [0, -2.5, 2.5, 0],
              }
        }
        transition={{
          duration: celebrating ? 1.25 : 2.2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.24),
          objectFit: "cover",
          boxShadow: size >= 60 ? "0 12px 28px rgba(27,45,91,0.16)" : "none",
          userSelect: "none",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
