/* =========================================================
   WHEEL SETTINGS — edit this file to customise your wheel
   =========================================================
   • Number of slices = number of items in PRIZES.
     Add or remove entries to change how many partitions the wheel has (2–24 works well).
   • image  : path to a picture inside the /images folder (png, jpg, webp, svg).
              Use null if you want text only.
   • color  : slice background colour.
   • weight : chance of winning relative to the others (1 = normal, 2 = twice as likely,
              0 = never wins). Leave all at 1 for a fair wheel.
*/
const PRIZES = [
  { label: "Gift Box",   image: "images/prize1.svg", color: "#ff6b6b", weight: 1 },
  { label: "₹500 Cash",  image: "images/prize2.svg", color: "#ffd166", weight: 1 },
  { label: "20% Coupon", image: "images/prize3.svg", color: "#06d6a0", weight: 1 },
  { label: "Smartphone", image: "images/prize4.svg", color: "#4cc9f0", weight: 1 },
  { label: "Coffee Mug", image: "images/prize5.svg", color: "#9b5de5", weight: 1 },
  { label: "Try Again",  image: "images/prize6.svg", color: "#f15bb5", weight: 1 },
];

const SETTINGS = {
  title: "Spin & Win!",
  spinDurationMs: 5000,   // how long the wheel spins
  minFullTurns: 5,        // extra full rotations before stopping
  maxSpinsPerUser: 0,     // 0 = unlimited; otherwise limited per browser
};
