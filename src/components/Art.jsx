// Original heraldry, drawn in SVG.
const star = (x, y, r) => Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.42 : r;
  return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;
}).join(' ');

const leaves = (side) => Array.from({ length: 8 }, (_, i) => {
  const a = Math.PI / 2 + side * (0.35 + i * 0.27), x = 100 + Math.cos(a) * 86, y = 102 + Math.sin(a) * 86;
  const deg = (a * 180) / Math.PI + (side > 0 ? 90 : -90);
  return <g key={i} transform={`translate(${x} ${y}) rotate(${deg})`}><path d="M0 0C5 -10 16 -10 22 -6C15 1 6 3 0 0Z" /><path d="M0 0C5 10 14 11 19 9C14 2 6 -2 0 0Z" /></g>;
});

export function Crest({ color = '#7a5a24', className }) {
  return (
    <img
      className={className}
      src={`${import.meta.env.BASE_URL}assets/hogwarts-logo.png`}
      alt="Hogwarts crest"
      draggable="false"
    />
  );
}

export function SealFace() {
  const blob = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2, r = 47 + Math.sin(a * 5 + 1) * 1.8 + Math.sin(a * 11) * 1.1 + (i > 12 && i < 17 ? 2.4 : 0);
    return `${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`;
  }).join(' ');
  const monogram = (dx, fill) => (
    <g transform={`translate(${dx} ${dx})`} fill={fill}>
      <text x="50" y="62" textAnchor="middle" fontFamily="'Cinzel Decorative'" fontWeight="700" fontSize="34">H</text>
      <polygon points={star(50, 24, 4.5)} /><polygon points={star(50, 76, 3.5)} />
      <polygon points={star(24, 50, 3)} /><polygon points={star(76, 50, 3)} />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="wax" cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#8f55b4" /><stop offset="0.55" stopColor="#582273" /><stop offset="1" stopColor="#2c0d3d" />
        </radialGradient>
      </defs>
      <polygon points={blob} fill="url(#wax)" />
      <circle cx="50" cy="50" r="36" fill="#4d1c66" stroke="#240a33" strokeWidth="2.4" />
      <circle cx="50.8" cy="50.8" r="36" fill="none" stroke="#a673c8" strokeWidth="0.8" opacity="0.7" />
      <circle cx="50" cy="50" r="31" fill="none" stroke="#b88ad6" strokeWidth="0.7" strokeDasharray="1 3" opacity="0.8" />
      {monogram(1, '#1f082c')}{monogram(-0.7, '#c49ae0')}{monogram(0, '#7b42a0')}
      <path d="M17 34Q27 14 50 10" fill="none" stroke="#e5c8f5" strokeWidth="2.2" opacity="0.35" strokeLinecap="round" />
    </svg>
  );
}

export function Corner({ className }) {
  return (
    <svg className={className} viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
      <path d="M2 58V2H58" strokeWidth="2" /><path d="M7 46V7H46" strokeWidth="0.8" />
      <path d="M7 24C24 24 24 24 24 7M13 13C30 14 34 22 29 28C24 33 18 27 23 23M13 13C14 30 22 34 28 29" strokeWidth="1" />
      <circle cx="13" cy="13" r="2.6" fill="currentColor" />
    </svg>
  );
}

export function Feather() {
  return (
    <svg viewBox="0 0 60 180" aria-hidden="true">
      <path d="M30 4C54 34 56 92 36 142L31 150L26 141C6 98 6 36 30 4Z" fill="#a98354" />
      {[34, 58, 82, 106].map((y) => <path key={y} d={`M12 ${y}Q30 ${y + 20} 49 ${y}L47 ${y + 11}Q30 ${y + 30} 14 ${y + 11}Z`} fill="#4a2f1a" opacity="0.8" />)}
      <path d="M30 10Q34 90 31 176" stroke="#ead9b8" strokeWidth="1.8" fill="none" />
    </svg>
  );
}

export function Castle() {
  // a generic gothic skyline
  const towers = [[60, 70, 34], [110, 120, 26], [150, 90, 50], [215, 165, 30], [262, 105, 60], [340, 140, 24], [1080, 110, 30], [1125, 175, 38], [1180, 100, 64], [1260, 140, 28], [1310, 80, 44]];
  return (
    <svg className="castle" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="#150811">
        {towers.map(([x, h, w]) => <path key={x} d={`M${x} 320V${300 - h}h${w}V320ZM${x - 5} ${302 - h}L${x + w / 2} ${300 - h - w * 1.6}L${x + w + 5} ${302 - h}Z`} />)}
        <path d="M0 320V262C160 210 300 235 430 272S700 318 860 296S1150 215 1440 250V320Z" />
      </g>
      <g fill="#e8b45c">
        {towers.flatMap(([x, h, w]) => [0, 1].map((i) => <rect key={`${x}-${i}`} x={x + w / 2 - 2 + (i ? 6 : -4)} y={312 - h + i * 24} width="3" height="7" rx="1.5" opacity={0.75 - i * 0.3} />))}
      </g>
    </svg>
  );
}
