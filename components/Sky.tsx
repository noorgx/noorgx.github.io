import styles from "./Sky.module.css";

type Puff = [cx: number, cy: number, r: number];

// Three flat layers of round puffs, back to front. The front layer is the
// page color, so the band melts into the page below it.
const BACK: Puff[] = [[120, 250, 190], [430, 222, 170], [720, 262, 200], [1000, 216, 176], [1320, 240, 200], [270, 150, 80], [575, 168, 74], [870, 140, 92], [1185, 160, 84]];
const MID: Puff[] = [[0, 272, 170], [300, 282, 180], [600, 272, 160], [880, 292, 190], [1180, 276, 176], [1440, 282, 170], [150, 196, 74], [455, 204, 66], [745, 198, 84], [1045, 206, 72], [1320, 194, 84]];
const FRONT: Puff[] = [[160, 336, 190], [520, 346, 200], [860, 334, 180], [1220, 346, 210], [345, 236, 84], [700, 240, 92], [1040, 232, 84], [1400, 236, 76]];

function Layer({ puffs, top, fill }: { puffs: Puff[]; top: number; fill: string }) {
  return (
    <g fill={fill}>
      {puffs.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
      ))}
      <rect x="0" y={top} width="1440" height={200 - top} />
    </g>
  );
}

export function Clouds({ className = "" }: { className?: string }) {
  return (
    <svg className={`${styles.clouds} ${className}`} viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <Layer puffs={BACK} top={110} fill="var(--sky-2)" />
      <Layer puffs={MID} top={150} fill="var(--sky-3)" />
      <Layer puffs={FRONT} top={186} fill="#fff" />
    </svg>
  );
}

/** Sky-blue band that starts behind the nav and ends in a row of clouds. */
export function Sky({ children, tall = false }: { children?: React.ReactNode; tall?: boolean }) {
  return (
    <div className={`${styles.sky} ${tall ? styles.tall : ""}`}>
      {children}
      <Clouds />
    </div>
  );
}
