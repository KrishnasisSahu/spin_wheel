/* =========================================================
   WHEEL SETTINGS — edit this file to customise your wheel
   =========================================================
   • Number of slices = number of items in PRIZES (clockwise, first one under the pointer).
   • label  : text on the slice. Use \n to break onto two lines.
   • image  : picture inside the /images folder (png, jpg, webp, svg). null = text only.
   • color  : slice colour.
   • weight : chance of winning. Chance % = weight / total of all weights.
              Current total = 100, so each weight is its % chance. 0 = never wins.
*/
const PRIZES = [
  { label: "Tempered\nGlass", image: "images/tempered-glass.png", color: "#1e88ff", weight: 25 },
  { label: "Earphones",       image: "images/earphones.png",      color: "#2fcf2f", weight: 10 },
  { label: "Data\nCable",     image: "images/data-cable.png",     color: "#9b2fe0", weight: 15 },
  { label: "Neckband",        image: "images/neckband.png",       color: "#ff8a00", weight: 3 },
  { label: "Sticker",         image: "images/sticker.png",        color: "#22c55e", weight: 35 },
  { label: "Mobile\nStand",   image: "images/mobile-stand.png",   color: "#ff2fa0", weight: 12 },
];

const SETTINGS = {
  title: "Spin & Win Free",
  subtitle: "Quick Mobile Service · iCare",
  spinDurationMs: 5000,   // how long the wheel spins
  minFullTurns: 6,        // extra full rotations before stopping
  maxSpinsPerUser: 0,     // 0 = unlimited; otherwise limited per browser
  rimBulbs: 24,           // number of lights on the gold rim
};
