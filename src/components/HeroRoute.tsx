// An illustrative objective landscape. Static SVG keeps the hero independent of playback.
export default function HeroRoute() {
  function project(i: number, j: number) {
    const hill = (x: number, y: number, w: number) =>
      Math.exp(-((i - x) ** 2 + (j - y) ** 2) / w);
    const h =
      166 * hill(24, 13, 44) +
      97 * hill(10, 25, 30) +
      80 * hill(33, 28, 28) +
      55 * hill(6, 8, 26);
    return [300 + (i - j) * 7, 240 + (i + j - 40) * 3.3 - h].map(Math.round);
  }
  const rows = Array.from({ length: 41 }, (_, i) => i);
  const route = [
    [2, 8],
    [9, 6],
    [17, 9],
    [24, 13],
    [34, 9],
    [37, 22],
    [33, 28],
    [28, 37],
    [17, 33],
    [10, 25],
    [3, 19],
  ].map(([i, j]) => project(i, j));
  return (
    <a
      className="terrain"
      href="#research"
      aria-label="Explore route optimization"
    >
      <svg viewBox="0 0 600 414" aria-hidden="true">
        <defs>
          <pattern
            id="dots"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="10" cy="10" r=".85" fill="#344440" />
          </pattern>
          <linearGradient id="wire" x2="0" y2="1">
            <stop stopColor="#6df4bf" />
            <stop offset="1" stopColor="#164034" />
          </linearGradient>
        </defs>
        <path fill="url(#dots)" d="M0 0H600V414H0z" />
        {[30, 570].map((x) =>
          [30, 390].map((y) => (
            <path
              key={x + "-" + y}
              d={"M" + (x - 5) + " " + y + "h10m-5 -5v10"}
              stroke="#849c98"
            />
          )),
        )}
        <g fill="#0b1415" stroke="url(#wire)" strokeWidth=".85">
          {rows.slice(1).map((j) => (
            <polygon
              key={j}
              points={[
                ...rows.map((i) => project(i, j - 1)),
                ...rows.map((i) => project(40 - i, j)),
              ].join(" ")}
            />
          ))}
        </g>
        <g fill="none" stroke="#47ad88" strokeWidth=".7">
          {rows.map((i) => (
            <polyline
              key={i}
              points={rows.map((j) => project(i, j)).join(" ")}
            />
          ))}
        </g>
        <polygon
          points={route.join(" ")}
          fill="none"
          stroke="#91ffcd"
          strokeWidth="2.5"
        />
        {route.map(([x, y], i) => (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <circle r="10" fill="#54e3ae33" stroke="#54e3ae" strokeWidth=".7" />
            <circle r="4.5" fill="#defff3" />
          </g>
        ))}
      </svg>
      <small>Fig. 01 &nbsp; / &nbsp; Route optimization ↗</small>
    </a>
  );
}
