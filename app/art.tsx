const palette = [
  ["#c2ceff", "#1111fb"],
  ["#ffdbcf", "#ff3910"],
  ["#ccfce2", "#054715"],
  ["#eadbff", "#7204d4"],
  ["#fff1b4", "#161407"],
  ["#ffd3e9", "#fc1389"],
  ["#b9f6ff", "#056ab1"],
  ["#e5f6bf", "#345704"],
  ["#ffdac2", "#ba3811"],
  ["#dee2ff", "#3432aa"],
];
const series = (count: number, draw: (i: number) => React.ReactNode) =>
  Array.from({ length: count }, (_, i) => <g key={i}>{draw(i)}</g>);
export function Art({ index }: { index: number }) {
  const n = index % 10;
  const [background, color] = palette[n];
  return (
    <svg
      aria-hidden
      className="art"
      viewBox="-220 -110 440 220"
      style={{ background }}
      stroke={color}
      strokeWidth="3.6"
      fill="none"
    >
      {n === 0 &&
        series(9, (i) => (
          <rect
            transform={`rotate(${13 + i * 2})`}
            x={-89 + i * 10}
            y={-89 + i * 10}
            width={178 - i * 20}
            height={178 - i * 20}
            strokeWidth={4 - i * 0.32}
          />
        ))}
      {n === 1 &&
        series(12, (i) => (
          <circle
            cy="83"
            r={172 - i * 13}
            strokeWidth="4"
            clipPath="inset(0 0 50% 0) fill-box"
          />
        ))}
      {n === 2 && (
        <path d="M0 -103 93 -52V51L0 103 -93 51V-52Z M-93 -52 0 0 93 -52 M0 0V103 M-93 0 0 52 93 0 M-46.5 77V-26L46.5 -77 M46.5 77V-26L-46.5 -77" />
      )}
      {(n === 3 || n === 6) &&
        series(6, (i) => (
          <ellipse
            cx={n === 3 ? -72 + i * 29 : 0}
            rx="83"
            ry={n === 3 ? 87 : 38}
            transform={n === 6 ? `rotate(${30 * i})` : undefined}
          />
        ))}
      {n === 4 &&
        series(5, (i) => (
          <path
            strokeWidth={5 - i * 0.5}
            transform={`translate(0 10) scale(${1 - i * 0.2})`}
            vectorEffect="non-scaling-stroke"
            d="M0 -114 31 -46 114 -41 51 13 77 90 0 46 -77 90 -51 13 -114 -41 -31 -46Z"
          />
        ))}
      {n === 5 &&
        series(5, (i) => (
          <path
            stroke="none"
            fill={color}
            opacity={0.32 + i * 0.17}
            transform={`translate(0 ${i * -29})`}
            d="M-155 91 0 28H155L22 91Z"
          />
        ))}
      {n === 7 &&
        series(10, (i) => (
          <rect
            x={-130 + 9 * i}
            y={-90 + 9 * i}
            rx="24"
            width={260 - 18 * i}
            height={180 - 18 * i}
          />
        ))}
      {n === 8 &&
        series(12, (i) => (
          <path
            transform={`translate(0 ${i * 10 - 55})`}
            d="M-170 0 Q-126 -90 -85 0T0 0T85 0T170 0"
          />
        ))}
      {n === 9 &&
        series(18, (i) => (
          <ellipse rx="12" ry="98" transform={`rotate(${10 * i})`} />
        ))}
    </svg>
  );
}
