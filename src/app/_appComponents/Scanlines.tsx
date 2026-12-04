/** Global CRT scanline overlay. Pure CSS, never intercepts pointer events. */
export default function Scanlines() {
  return (
    <div
      aria-hidden="true"
      className="scanlines pointer-events-none fixed inset-0 z-[100] opacity-[0.03]"
    />
  );
}
