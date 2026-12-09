import React from "react";

// Animated "moodboard" behind the sign-in page: tilted photo columns that drift in opposite directions,
// neon blobs and a few stickers. Pure CSS motion (stops for people who prefer reduced motion).
const img = (id, w = 520, h = 720) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=70`;

const COLUMNS = [
  { dir: "up", speed: 46, photos: ["1676439977206-b5ffdfc03da2", "1572176079325-8d8674afe124", "1692265963326-1a9a7eafec5d", "1616766098956-c81f12114571"] },
  { dir: "down", speed: 54, photos: ["1583769298856-16aedeca86d9", "1765334666990-1bf2ce733864", "1622227793994-18528d9b71b4", "1703446485384-547d8550303c"] },
  { dir: "up", speed: 50, photos: ["1517258816664-87df4bbe5c1d", "1611605472181-7962c1c85ed5", "1676439977206-b5ffdfc03da2", "1572176079325-8d8674afe124"] },
  { dir: "down", speed: 58, photos: ["1692265963326-1a9a7eafec5d", "1583769298856-16aedeca86d9", "1616766098956-c81f12114571", "1765334666990-1bf2ce733864"] },
];

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-1", "-rotate-2"];

function Column({ col, index }) {
  // The list is doubled so the loop (translate -50%) is seamless.
  const items = [...col.photos, ...col.photos];
  return (
    <div className={`genz-col relative flex-1 ${index > 1 ? "hidden md:block" : ""} ${index > 2 ? "hidden lg:block" : ""}`} aria-hidden="true">
      <div className={`genz-track flex flex-col gap-4 ${col.dir === "up" ? "genz-up" : "genz-down"}`} style={{ "--genz-speed": `${col.speed}s` }}>
        {items.map((id, i) => (
          <div key={`${id}-${i}`} className={`shrink-0 overflow-hidden rounded-[28px] border-2 border-white/25 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)] ${TILTS[(i + index) % TILTS.length]}`}>
            <img src={img(id)} alt="" loading={i < 3 ? "eager" : "lazy"} decoding="async" draggable={false} className="aspect-[3/4.2] w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function GenZBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#1a0a17]" aria-hidden="true">
      <div className="genz-photos absolute -inset-x-8 -inset-y-24 flex gap-4 opacity-95 [transform:rotate(-6deg)_scale(1.08)]">
        {COLUMNS.map((col, i) => <Column key={i} col={col} index={i} />)}
      </div>

      {/* colour wash + vignette so the form stays readable */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,45,146,0.55),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(139,92,246,0.5),transparent_50%)] mix-blend-soft-light" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a0a17]/55 via-[#1a0a17]/35 to-[#1a0a17]/85" />

      {/* stickers */}
      <span className="genz-float absolute left-[6%] top-[14%] hidden rotate-[-8deg] rounded-full bg-[#ffe14d] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2a1a24] shadow-lg sm:block">main character era</span>
      <span className="genz-float absolute bottom-[16%] left-[9%] hidden rotate-[6deg] rounded-full bg-[#ff2d92] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg [animation-delay:-2s] md:block">lip drop</span>
      <span className="genz-float absolute right-[7%] top-[9%] hidden rotate-[7deg] rounded-full bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#8b5cf6] shadow-lg [animation-delay:-4s] lg:block">glow up</span>
    </div>
  );
}
