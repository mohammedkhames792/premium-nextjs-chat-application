/** Deterministic SVG artwork used as locally generated "photos" for demo data. */
function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function svgArt(seed: string, w = 800, h = 600): string {
  const n = hash(seed);
  const h1 = n % 360;
  const h2 = (h1 + 40 + (n % 70)) % 360;
  const cx = 15 + (n % 70);
  const cy = 20 + ((n >> 3) % 50);
  const r = 90 + (n % 140);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h1} 75% 52%)"/><stop offset="1" stop-color="hsl(${h2} 80% 30%)"/></linearGradient>
<radialGradient id="s" cx="${cx}%" cy="${cy}%" r="45%"><stop offset="0" stop-color="hsl(${h2} 100% 85%)" stop-opacity=".9"/><stop offset="1" stop-color="hsl(${h2} 100% 85%)" stop-opacity="0"/></radialGradient>
</defs>
<rect width="100%" height="100%" fill="url(#g)"/>
<rect width="100%" height="100%" fill="url(#s)"/>
<circle cx="${(n % 60) + 20}%" cy="${((n >> 4) % 40) + 15}%" r="${r}" fill="hsl(${h1} 90% 75%)" opacity=".18"/>
<path d="M0 ${h * 0.78} Q ${w * 0.25} ${h * 0.55} ${w * 0.5} ${h * 0.75} T ${w} ${h * 0.68} V ${h} H0Z" fill="hsl(${h2} 60% 18%)" opacity=".75"/>
<path d="M0 ${h * 0.88} Q ${w * 0.3} ${h * 0.7} ${w * 0.6} ${h * 0.86} T ${w} ${h * 0.82} V ${h} H0Z" fill="hsl(${h1} 50% 10%)" opacity=".85"/>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function textFileData(content: string): string {
  return `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`;
}
