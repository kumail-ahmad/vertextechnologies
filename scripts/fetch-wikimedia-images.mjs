import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('public/images/products');
fs.mkdirSync(OUT_DIR, { recursive: true });

const QUERIES = [
  ['arduino-uno', 'Arduino Uno'],
  ['esp32', 'ESP32'],
  ['raspberry-pi', 'Raspberry Pi 4'],
  ['ultrasonic', 'HC-SR04'],
  ['servo', 'Servo motor'],
  ['oled', 'OLED display'],
  ['relay', 'Relay module'],
  ['resistors', 'Resistor'],
  ['leds', 'Light-emitting diode'],
  ['mosfet', 'MOSFET'],
  ['multimeter', 'Multimeter'],
  ['keyboard', 'Computer keyboard'],
  ['ram', 'DDR4'],
  ['motherboard', 'Motherboard'],
  ['gpu', 'Graphics card'],
  ['monitor', 'Computer monitor'],
  ['smps', 'Power supply unit'],
  ['pendrive', 'USB flash drive'],
  ['webcam', 'Webcam'],
  ['power-bank', 'Power bank'],
  ['oscilloscope', 'Oscilloscope'],
  ['filament', '3D printing filament'],
];

async function searchWikimedia(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=640&format=json`;

  const res = await fetch(url, {
    headers: { 'User-Agent': 'VertexTechnologiesCatalog/1.0 (support@vertextech.in)' },
  });
  if (!res.ok) return null;
  const data = await res.json();
  const pages = Object.values(data?.query?.pages || {});
  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    if (!info) continue;
    const mime = info.mime || '';
    if (!mime.startsWith('image/jpeg') && !mime.startsWith('image/png')) continue;
    const thumbUrl = info.thumburl || info.url;
    if (thumbUrl) return thumbUrl;
  }
  return null;
}

const mapPath = path.resolve('scripts/wikimedia-map.json');
const results = fs.existsSync(mapPath) ? JSON.parse(fs.readFileSync(mapPath, 'utf8')) : {};

for (const [key, q] of QUERIES) {
  if (results[key]) continue;
  try {
    const imgUrl = await searchWikimedia(q);
    if (!imgUrl) {
      console.log(`MISS: ${key}`);
      continue;
    }
    const ext = imgUrl.toLowerCase().includes('.png') ? 'png' : 'jpg';
    const dest = path.join(OUT_DIR, `real-${key}.${ext}`);
    const imgRes = await fetch(imgUrl, {
      headers: { 'User-Agent': 'VertexTechnologiesCatalog/1.0 (support@vertextech.in)' },
    });
    if (!imgRes.ok) continue;
    const buf = Buffer.from(await imgRes.arrayBuffer());
    if (buf.length < 3000) continue;
    fs.writeFileSync(dest, buf);
    results[key] = `/images/products/real-${key}.${ext}`;
    console.log(`OK: ${key} -> ${results[key]}`);
  } catch {
    // ignore
  }
}

fs.writeFileSync(mapPath, JSON.stringify(results, null, 2));
console.log(`Total distinct real product images: ${Object.keys(results).length}`);
