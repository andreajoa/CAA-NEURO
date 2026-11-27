"use client";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Quebra-cabeça animado estilo Autismo (TEA) + TDAH
 * 4 peças perfeitamente encaixáveis + caixas/faíscas de foco em movimento calmo e interativo.
 */
const PUZZLE_PIECES = [
  {
    id: "tea-azul",
    label: "TEA",
    color: "#2563EB",
    stroke: "#1D4ED8",
    textColor: "#FFFFFF",
    tx: 86,
    ty: 96,
    scatter: { x: -40, y: -34, rotate: -12 },
    d: "M 58 40 L 140 40 L 140 76 C 140 70, 160 66, 160 90 C 160 114, 140 110, 140 104 L 140 140 L 104 140 C 110 140, 114 160, 90 160 C 66 160, 70 140, 76 140 L 40 140 L 40 58 Q 40 40, 58 40 Z",
  },
  {
    id: "tdah-amarelo",
    label: "TDAH",
    color: "#F4B400",
    stroke: "#D99B00",
    textColor: "#1B2D5B",
    tx: 196,
    ty: 96,
    scatter: { x: 42, y: -30, rotate: 11 },
    d: "M 140 40 L 222 40 Q 240 40, 240 58 L 240 140 L 204 140 C 210 140, 214 160, 190 160 C 166 160, 170 140, 176 140 L 140 140 L 140 104 C 140 110, 160 114, 160 90 C 160 66, 140 70, 140 76 Z",
  },
  {
    id: "foco-verde",
    label: "Foco",
    color: "#0D9488",
    stroke: "#0F766E",
    textColor: "#FFFFFF",
    tx: 86,
    ty: 198,
    scatter: { x: -38, y: 34, rotate: 9 },
    d: "M 40 140 L 76 140 C 70 140, 66 160, 90 160 C 114 160, 110 140, 104 140 L 140 140 L 140 176 C 140 170, 160 166, 160 190 C 160 214, 140 210, 140 204 L 140 240 L 58 240 Q 40 240, 40 222 Z",
  },
  {
    id: "caa-coral",
    label: "CAA",
    color: "#E05A47",
    stroke: "#C44533",
    textColor: "#FFFFFF",
    tx: 196,
    ty: 198,
    scatter: { x: 40, y: 32, rotate: -10 },
    d: "M 140 140 L 176 140 C 170 140, 166 160, 190 160 C 214 160, 210 140, 204 140 L 240 140 L 240 222 Q 240 240, 222 240 L 140 240 L 140 204 C 140 210, 160 214, 160 190 C 160 166, 140 170, 140 176 Z",
  },
];

const ORBIT_BLOCKS = [
  { id: "o1", bg: "#2563EB", x: -138, y: -74, size: 16, delay: 0 },
  { id: "o2", bg: "#F4B400", x: 142, y: -62, size: 18, delay: 0.4 },
  { id: "o3", bg: "#0D9488", x: -134, y: 76, size: 14, delay: 0.8 },
  { id: "o4", bg: "#E05A47", x: 136, y: 74, size: 15, delay: 1.2 },
];

export default function HeroPuzzleStage() {
  const reduceMotion = useReducedMotion();
  const [assembled, setAssembled] = useState(false);
  const [manualOverride, setManualOverride] = useState(false);
  const [flipped, setFlipped] = useState({});

  useEffect(() => {
    if (reduceMotion) {
      setAssembled(true);
      return;
    }
    if (manualOverride) return;

    const first = setTimeout(() => setAssembled(true), 600);
    const loop = setInterval(() => setAssembled((prev) => !prev), 3400);
    return () => {
      clearTimeout(first);
      clearInterval(loop);
    };
  }, [reduceMotion, manualOverride]);

  function handlePieceTap(id) {
    setManualOverride(true);
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleToggleAll() {
    setManualOverride(true);
    setFlipped({});
    setAssembled((prev) => !prev);
  }

  return (
    <div
      style={{
        position: "relative",
        width: "min(330px, 84vw)",
        height: "min(330px, 84vw)",
        display: "grid",
        placeItems: "center",
      }}
    >
      {/* Clean ambient aura */}
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                scale: assembled ? 1.04 : 0.88,
                opacity: assembled ? 0.52 : 0.2,
              }
        }
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: "absolute",
          width: "228px",
          height: "228px",
          borderRadius: "42px",
          background:
            "radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(244,180,0,0.14) 45%, rgba(13,148,136,0.1) 75%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Orbiting ADHD/sensory modular mini-boxes */}
      {!reduceMotion &&
        ORBIT_BLOCKS.map((b) => (
          <motion.div
            key={b.id}
            animate={{
              y: [b.y - 6, b.y + 6, b.y - 6],
              rotate: [0, 14, -10, 0],
              scale: assembled ? 1.05 : 0.85,
            }}
            transition={{
              duration: 3.4,
              repeat: Infinity,
              delay: b.delay,
              ease: "easeInOut",
            }}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              marginLeft: b.x,
              marginTop: 0,
              width: b.size,
              height: b.size,
              borderRadius: "5px",
              background: b.bg,
              opacity: 0.72,
              pointerEvents: "none",
            }}
          />
        ))}

      {/* Interlocking 4-piece Autism + ADHD SVG Puzzle */}
      <svg
        viewBox="0 0 280 280"
        role="img"
        aria-label="Quebra-cabeça animado de Autismo e TDAH"
        style={{ width: "100%", height: "100%", overflow: "visible" }}
      >
        <defs>
          <filter id="neuroPuzzleShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#1B2D5B" floodOpacity="0.16" />
          </filter>
        </defs>

        {PUZZLE_PIECES.map((piece, idx) => {
          const isSnapped = assembled ? !flipped[piece.id] : Boolean(flipped[piece.id]);
          return (
            <motion.g
              key={piece.id}
              onClick={() => handlePieceTap(piece.id)}
              initial={
                reduceMotion
                  ? false
                  : { x: piece.scatter.x, y: piece.scatter.y, rotate: piece.scatter.rotate }
              }
              animate={
                isSnapped
                  ? { x: 0, y: 0, rotate: 0 }
                  : { x: piece.scatter.x, y: piece.scatter.y, rotate: piece.scatter.rotate }
              }
              whileHover={reduceMotion ? undefined : { scale: 1.03 }}
              whileTap={reduceMotion ? undefined : { scale: 0.96 }}
              transition={{
                type: "spring",
                stiffness: 185,
                damping: 20,
                delay: manualOverride ? 0 : idx * 0.08,
              }}
              style={{ transformOrigin: `${piece.tx}px ${piece.ty}px`, cursor: "pointer" }}
              filter="url(#neuroPuzzleShadow)"
            >
              <path
                d={piece.d}
                fill={piece.color}
                stroke={piece.stroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <text
                x={piece.tx}
                y={piece.ty + 5}
                textAnchor="middle"
                fill={piece.textColor}
                fontSize="16"
                fontWeight="900"
                style={{ userSelect: "none", pointerEvents: "none", letterSpacing: "0.02em" }}
              >
                {piece.label}
              </text>
            </motion.g>
          );
        })}
      </svg>

      {/* Tiny subtle tap hint under the puzzle */}
      <button
        type="button"
        onClick={handleToggleAll}
        style={{
          position: "absolute",
          bottom: "-10px",
          background: "transparent",
          border: "none",
          color: "#64748b",
          fontSize: "12px",
          fontWeight: "600",
          cursor: "pointer",
          padding: "4px 10px",
        }}
      >
        {assembled ? "Toque para montar de novo" : "Encaixando..."}
      </button>
    </div>
  );
}
