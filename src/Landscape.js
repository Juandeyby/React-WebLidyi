import { useRef, useEffect } from "react";

// Draw at low resolution so the skyline keeps its pixel grid at any screen size.
function paint(canvas, night) {
  const c = canvas.getContext("2d");
  let seed = 333;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const box = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const gradient = (a, b, colors) => {
    const g = c.createLinearGradient(0, a, 0, b);
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  };
  const sky = night
    ? ["#100f29", "#30255b", "#804680", "#ed7376", "#ffad71"]
    : ["#75cbea", "#abdff2", "#ffdfb9", "#ffb085", "#ff9974"];
  box(0, 0, 600, 330, gradient(0, 236, sky));
  for (let i = 0; i < 150; i++) {
    let x = rand() * 600,
      y = rand() * 164;
    if (night) {
      box(x, y, 1, 1, "#fff9");
      if (i % 14 === 0) {
        box(x - 1, y, 3, 1, "#fff8");
        box(x, y - 1, 1, 3, "#fff8");
      }
    }
  }
  const glow = c.createRadialGradient(415, 155, 32, 415, 155, 120);
  glow.addColorStop(0, "#ffbc6599");
  glow.addColorStop(1, "#ffb36200");
  box(290, 30, 250, 250, glow);
  for (let y = -36; y <= 36; y++) {
    let r = Math.sqrt(36 * 36 - y * y);
    box(415 - r, 155 + y, 2 * r, 1, night ? "#fff1ca" : "#fffbe0");
  }
  for (let i = 0; i < 23; i++) {
    let x = rand() * 620,
      y = 80 + rand() * 112;
    for (let j = 0; j < 7; j++)
      box(
        x + rand() * 65 - 30,
        y + rand() * 5,
        rand() * 42 + 4,
        1 + rand() * 2,
        night ? "#ffacaa36" : "#fff9e568",
      );
  }
  const colors = night
    ? ["#995077", "#653969", "#422859", "#291d44", "#14152e", "#0c0d20"]
    : ["#d99187", "#a67f91", "#716e8c", "#465777", "#273e5a", "#162739"];
  const pine = (x, y, h, col) => {
    box(x, y - h, 1, h, col);
    for (let k = 2; k < h * 0.88; k++) {
      let r = k * (0.09 + rand() * 0.12);
      box(x - r, y - h + k, 2 * r + 1, 1, col);
    }
  };
  for (let layer = 0; layer < 3; layer++) {
    let noise = 0;
    for (let x = 0; x < 600; x++) {
      noise = noise * 0.96 + rand() * 2.6 - 1.3;
      let y =
        180 +
        layer * 18 +
        noise +
        11 * Math.sin(x / 27 + layer * 2) +
        6 * Math.sin(x / 11 + layer) -
        Math.abs(x - 402) * 0.09;
      box(x, y, 1, 241 - y, colors[layer]);
      if (layer === 2) pine(x, y + 2, rand() * 10, colors[layer]);
    }
  }
  box(
    0,
    237,
    600,
    93,
    gradient(
      237,
      316,
      night
        ? ["#e98888", "#623e72", "#212042"]
        : ["#ffc49a", "#88a8bc", "#416584"],
    ),
  );
  for (let i = 0; i < 510; i++) {
    let y = rand() * 80,
      x = rand() * 600;
    box(
      x,
      237 + y,
      rand() * 17,
      1,
      Math.abs(x - 410) < rand() * 55 ? "#fff0b4ac" : "#2718432b",
    );
  }
  // Forested headlands and a lookout tower
  for (let layer = 3; layer <= 5; layer++) {
    for (let x = 0; x < 600; x++) {
      let y =
        251 +
        (layer - 3) * 39 -
        Math.abs(x - 395) * 0.21 +
        Math.sin(x / 43 + layer) * 10 +
        Math.cos(x / 17) * 3;
      if (Math.abs(x - 395) < (5 - layer) * 57) continue;
      box(x, y, 1, 350 - y, colors[layer]);
      if (rand() < 0.36)
        pine(x, y + 2, rand() ** 2 * (layer - 2) * 19 + 5, colors[layer]);
    }
  }
  const ink = colors[5];
  function beam(x, y, dx, dy) {
    for (let n = 0; n <= dy; n++) box(x + (dx * n) / dy, y + n, 2, 2, ink);
  }
  for (let s of [-1, 1]) {
    beam(508 + s * 10, 184, s * 9, 113);
    for (let j = 0; j < 5; j++)
      beam(508 + s * (10 + j * 2), 184 + j * 23, -s * (22 + j * 4), 23);
  }
  box(487, 181, 44, 4, ink);
  box(493, 166, 32, 16, ink);
  for (let i = 0; i < 5; i++)
    box(495 + i * 6, 168, 5, 8, i === 3 ? "#ff9655" : "#ffde93");
  for (let j = 0; j < 10; j++) box(507 - 2 * j, 156 + j, 4 + j * 4, 1, ink);
  box(514, 142, 1, 20, ink);
  box(514, 142, 10, 4, "#fb674f");
  box(486, 175, 46, 1, ink);
  for (let i = 0; i < 10; i++) box(486 + i * 5, 175, 1, 8, ink);
  for (let [x, y, h] of [
    [560, 280, 126],
    [586, 280, 164],
    [542, 281, 80],
    [45, 310, 91],
    [9, 310, 133],
    [90, 310, 69],
  ])
    pine(x, y, h, ink);
  for (let [x, y] of [
    [346, 144],
    [361, 137],
    [373, 148],
    [352, 155],
    [390, 132],
  ]) {
    box(x, y, 3, 1, ink);
    box(x + 2, y + 1, 3, 1, ink);
    box(x + 4, y + 2, 2, 1, ink);
    box(x + 5, y + 1, 2, 1, ink);
    box(x + 7, y, 2, 1, ink);
  }
}
export default function Landscape({ night }) {
  const ref = useRef();
  useEffect(() => paint(ref.current, night), [night]);
  return <canvas aria-hidden="true" width="600" height="330" ref={ref} />;
}
