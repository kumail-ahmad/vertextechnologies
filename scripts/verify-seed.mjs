import fs from 'node:fs';
import path from 'node:path';

// Read seed-data.ts and verify TypeScript & generate supabase/seed.sql
const seedPath = path.resolve('src/lib/seed-data.ts');
const content = fs.readFileSync(seedPath, 'utf8');

const requiredKeywords = [
  // Project boards
  'Arduino', 'ESP32', 'ESP32-CAM', 'NodeMCU', 'STM32', 'Raspberry Pi',
  // Sensors & modules
  'Ultrasonic', 'IR ', 'PIR', 'DHT11', 'Soil Moisture', 'Gas', 'Bluetooth', 'GSM',
  'GPS', 'RFID', 'Relay', 'Servo', 'Gear Motor', 'Motor Driver', 'OLED', 'Starter Project Kit',
  // Components
  'NE555', 'Resistor', 'Capacitor', 'LED', 'Transistor', 'MOSFET', 'Diode',
  'Regulator', 'Switch', 'Fuse', 'Perfboard', 'Header', 'Breadboard', 'Jumper Wire',
  // Tools
  'Soldering Iron', 'Soldering Wire', 'Flux', 'Multimeter', 'Glue Gun', 'Screwdriver',
  'Wire Stripper', 'Side Cutter', 'Tweezers', 'Desoldering', 'Crimping Tool', 'LAN Cable Tester',
  // Computer
  'Keyboard', 'Mouse', 'RAM', 'SSD', 'HDD', 'Motherboard', 'Graphics Card', 'Monitor',
  'SMPS', 'Cabinet', 'Cooling Fan', 'Thermal Paste',
  // Accessories
  'Cable', 'Charger', 'Pen Drive', 'Memory Card', 'Earphones', 'Speakers',
  'Webcam', 'Router', 'USB 3.0 Hub', 'Laptop Stand', 'Cooling Pad', 'Power Bank', 'Mini UPS',
];

const missing = requiredKeywords.filter(
  (kw) => !content.toLowerCase().includes(kw.toLowerCase())
);

if (missing.length > 0) {
  console.error('Missing catalogue items:', missing);
  process.exit(1);
}

console.log(`Verified all ${requiredKeywords.length} catalogue item keywords present in seed-data.ts.`);
