"use client";
export function Print() {
  return (
    <button className="btn red noprint" onClick={() => window.print()}>
      Print / save PDF
    </button>
  );
}
