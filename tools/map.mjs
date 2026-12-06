import { geoNaturalEarth1, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import fs from 'fs';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json'));
const land = feature(topo, topo.objects.land);
const W = 1200, H = 560;
const proj = geoNaturalEarth1().rotate([-30, 0]).fitExtent([[0, 0], [W, H]], { type: 'Sphere' });
const step = 9; let d = '', n = 0;
for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) {
  const ll = proj.invert([x, y]); if (!ll || ll[1] < -58 || ll[1] > 78) continue;
  if (geoContains(land, ll)) { d += `M${x.toFixed(1)} ${y.toFixed(1)}h0`; n++; }
}
const pts = { chennai: [80.27, 13.09], sea: [103.8, 1.35], me: [55.1, 25.0], eu: [4.4, 51.9], ea: [121.5, 31.2], na: [-74, 40.7], af: [31.0, -29.9], au: [151.2, -33.9] };
const P = {}; for (const k in pts) P[k] = proj(pts[k]).map(v => +v.toFixed(1));
// crop to used region: compute y range of dots
fs.writeFileSync('map.json', JSON.stringify({ W, H, d, P }));
console.log(n, d.length, JSON.stringify(P));
