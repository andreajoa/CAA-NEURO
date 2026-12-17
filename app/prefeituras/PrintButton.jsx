"use client";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="gp-btn">
      Baixar o guia em PDF
    </button>
  );
}
