import fs from 'node:fs';
import path from 'node:path';

const seedPath = path.resolve('src/lib/seed-data.ts');
let content = fs.readFileSync(seedPath, 'utf8');

// Add optional imageUrl parameter to helper p() and map specific product IDs to distinct real Wikimedia photos
const IMAGE_BY_ID = {
  'prod-nodemcu': '/images/products/real-nodemcu.jpg',
  'prod-stm32': '/images/products/real-stm32.png',
  'prod-capacitors': '/images/products/real-capacitors.jpg',
  'prod-leds': '/images/products/real-leds.jpg',
  'prod-breadboards': '/images/products/real-breadboard.jpg',
  'prod-soldering-iron': '/images/products/real-soldering-iron.jpg',
  'prod-wire-stripper': '/images/products/real-wire-stripper.jpg',
  'prod-mouse': '/images/products/real-mouse.png',
  'prod-ssd': '/images/products/real-ssd.jpg',
  'prod-2tb-nvme': '/images/products/real-ssd.jpg',
  'prod-hdd': '/images/products/real-hdd.jpg',
  'prod-cooling-fan': '/images/products/real-cooling-fan.jpg',
  'prod-pendrives': '/images/products/real-pendrive.jpg',
  'prod-memory-cards': '/images/products/real-microsd.jpg',
  'prod-webcam': '/images/products/real-webcam.jpg',
  'prod-router': '/images/products/real-router.jpg',
  'prod-oscilloscope': '/images/products/real-oscilloscope.jpg',
  'prod-bambu-a1': '/images/products/real-3d-printer-bambu.png',
  'prod-creality-k1': '/images/products/real-3d-printer-bambu.png',
  'prod-ender3-v3-ke': '/images/products/3d-printers.jpg',
  'prod-anycubic-m5s': '/images/products/3d-printers.jpg',
  'prod-pla-1kg': '/images/products/real-filament.jpg',
  'prod-petg-1kg': '/images/products/real-filament.jpg',
  'prod-filament-bulk-5kg': '/images/products/real-filament.jpg',
  'prod-filament-bulk-10kg': '/images/products/real-filament.jpg',
};

if (!content.includes('const PRODUCT_IMAGE_OVERRIDES')) {
  content = content.replace(
    'export const SEED_PRODUCTS: Product[] = [',
    `const PRODUCT_IMAGE_OVERRIDES: Record<string, string> = ${JSON.stringify(
      IMAGE_BY_ID,
      null,
      2
    )};\n\nexport const SEED_PRODUCTS: Product[] = [`
  );
  content = content.replace(
    '    image_url: null,',
    '    image_url: PRODUCT_IMAGE_OVERRIDES[id] || null,'
  );
  fs.writeFileSync(seedPath, content);
  console.log('Applied distinct Wikimedia product image overrides to seed-data.ts.');
} else {
  console.log('Overrides already present.');
}
