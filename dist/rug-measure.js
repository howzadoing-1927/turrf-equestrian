export function measureDiagram() {
  // Keep the tape and its endpoints in the photograph's native coordinates.
  return `<svg class="rug-measure-diagram" viewBox="0 0 1024 768" role="img"
    aria-label="Measure from the centre of the chest, across the shoulder and along the side to the back of the tail. Keep the tape level.">
    <defs>
      <pattern id="rug-tape" width="48" height="24" patternUnits="userSpaceOnUse" y="336">
        <rect width="48" height="24" fill="#ffda72"/>
        <path d="M4 0v14 M20 0v7 M36 0v7" stroke="#49380e" stroke-width="3"/>
      </pattern>
    </defs>
    <g stroke="none">
      <image href="assets/bella.webp" width="1024" height="768"/>
      <rect x="327" y="336" width="543" height="24" fill="url(#rug-tape)"/>
      <g fill="#203d2c" stroke="#fff" stroke-width="6">
        <circle cx="327" cy="348" r="17"/>
        <circle cx="870" cy="348" r="17"/>
      </g>
      <g fill="#203d2c" font-family="Mulish, sans-serif" font-size="40" font-weight="800" text-anchor="middle">
        <text x="166" y="337">Centre of</text>
        <text x="166" y="384">chest</text>
        <text x="829" y="126">Back of tail</text>
        <path d="M270 348H307 M870 150V328" stroke="#203d2c" stroke-width="5"/>
        <text x="598" y="314" fill="#fff">Keep tape level</text>
      </g>
    </g>
  </svg>`;
}
