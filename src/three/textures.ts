import * as THREE from 'three';

let cachedCorrugatedBump: THREE.CanvasTexture | null = null;
let cachedContainerBlue: THREE.CanvasTexture | null = null;
let cachedContainerNavy: THREE.CanvasTexture | null = null;
let cachedContainerWhite: THREE.CanvasTexture | null = null;
let cachedEarthTexture: THREE.CanvasTexture | null = null;

/**
 * Generates a realistic corrugated steel normal/bump texture for ISO shipping containers.
 */
export function getCorrugatedBumpTexture(): THREE.CanvasTexture {
  if (cachedCorrugatedBump) return cachedCorrugatedBump;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const ribs = 28;
    const ribW = canvas.width / ribs;
    for (let i = 0; i < ribs; i++) {
      const grad = ctx.createLinearGradient(i * ribW, 0, (i + 1) * ribW, 0);
      grad.addColorStop(0, '#444444');
      grad.addColorStop(0.25, '#dcdcdc');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(0.75, '#dcdcdc');
      grad.addColorStop(1, '#444444');
      ctx.fillStyle = grad;
      ctx.fillRect(i * ribW, 14, ribW, canvas.height - 28);
    }
    // Top & bottom frame rails
    ctx.fillStyle = '#e5e5e5';
    ctx.fillRect(0, 0, canvas.width, 14);
    ctx.fillRect(0, canvas.height - 14, canvas.width, 14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  cachedCorrugatedBump = tex;
  return tex;
}

function createContainerSideTexture(
  bgColor: string,
  accentColor: string,
  textColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle vertical shading for corrugation depth
    const ribs = 36;
    const rw = canvas.width / ribs;
    for (let i = 0; i < ribs; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(i * rw, 22, rw * 0.55, canvas.height - 44);
    }

    // Top & bottom architectural rails
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, canvas.width, 16);
    ctx.fillRect(0, canvas.height - 16, canvas.width, 16);

    // OVAL GLOBAL brand mark
    ctx.save();
    ctx.translate(120, canvas.height / 2);
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 28, -0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 44, -0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = textColor;
    ctx.font = '700 62px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('OVAL GLOBAL', 200, canvas.height / 2 + 12);

    ctx.fillStyle = accentColor;
    ctx.font = '600 20px Inter, Arial, sans-serif';
    ctx.fillText('INTERNATIONAL LOGISTICS · 40HC', 202, canvas.height / 2 + 48);

    // Technical ISO stenciling on top right
    ctx.fillStyle = textColor;
    ctx.globalAlpha = 0.72;
    ctx.font = '600 18px monospace';
    ctx.fillText('OVGL 408291 [4]', 760, 62);
    ctx.font = '500 14px monospace';
    ctx.fillText('MAX GROSS  32,500 KG', 760, 90);
    ctx.fillText('TARE        3,750 KG', 760, 112);
    ctx.fillText('NET        28,750 KG', 760, 134);
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function getContainerBrandTexture(variant: 'royal' | 'navy' | 'white'): THREE.CanvasTexture {
  if (variant === 'royal') {
    if (!cachedContainerBlue) {
      cachedContainerBlue = createContainerSideTexture('#0057FF', '#38BDF8', '#FFFFFF');
    }
    return cachedContainerBlue;
  }
  if (variant === 'navy') {
    if (!cachedContainerNavy) {
      cachedContainerNavy = createContainerSideTexture('#002B5B', '#38BDF8', '#FFFFFF');
    }
    return cachedContainerNavy;
  }
  if (!cachedContainerWhite) {
    cachedContainerWhite = createContainerSideTexture('#F8FAFC', '#0057FF', '#002B5B');
  }
  return cachedContainerWhite;
}

/**
 * Generates a crisp architectural equirectangular world map texture for the 3D globe
 * with stylized continents, coastline highlights, and minimal latitude/longitude grid.
 */
export function getArchitecturalEarthTexture(): THREE.CanvasTexture {
  if (cachedEarthTexture) return cachedEarthTexture;

  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep architectural ocean gradient
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
    oceanGrad.addColorStop(0, '#001E42');
    oceanGrad.addColorStop(0.5, '#002B5B');
    oceanGrad.addColorStop(1, '#001B3A');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle latitude & longitude graticule
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
    ctx.lineWidth = 1.2;
    for (let lon = -180; lon <= 180; lon += 15) {
      const x = ((lon + 180) / 360) * width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let lat = -75; lat <= 75; lat += 15) {
      const y = ((90 - lat) / 180) * height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Equator accent
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Helper: convert [lon, lat] polygon into crisp landmass
    const drawContinent = (coords: [number, number][]) => {
      ctx.beginPath();
      coords.forEach(([lon, lat], idx) => {
        const x = ((lon + 180) / 360) * width;
        const y = ((90 - lat) / 180) * height;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();

      const landGrad = ctx.createLinearGradient(0, 120, 0, height - 120);
      landGrad.addColorStop(0, '#EAF2FF');
      landGrad.addColorStop(0.5, '#DCEBFF');
      landGrad.addColorStop(1, '#C5DDFC');
      ctx.fillStyle = landGrad;
      ctx.fill();

      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };

    // North America
    drawContinent([
      [-168, 66], [-152, 71], [-132, 69], [-110, 68], [-94, 62], [-80, 62],
      [-64, 59], [-55, 50], [-66, 44], [-75, 36], [-81, 25], [-88, 22],
      [-97, 26], [-96, 19], [-86, 14], [-80, 8], [-86, 10], [-95, 16],
      [-106, 20], [-112, 30], [-120, 35], [-125, 48], [-136, 58], [-152, 60],
      [-164, 55],
    ]);

    // Greenland
    drawContinent([
      [-52, 60], [-42, 61], [-22, 72], [-18, 81], [-44, 83], [-60, 76], [-56, 68],
    ]);

    // South America
    drawContinent([
      [-80, 9], [-72, 12], [-60, 8], [-50, 1], [-35, -6], [-38, -16],
      [-43, -23], [-53, -34], [-65, -42], [-68, -54], [-74, -52],
      [-73, -38], [-71, -20], [-81, -5],
    ]);

    // Europe
    drawContinent([
      [-10, 36], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58],
      [6, 61], [15, 69], [28, 71], [40, 67], [46, 60], [42, 50], [36, 46],
      [29, 41], [24, 37], [18, 40], [13, 45], [8, 44], [2, 42], [-5, 36],
    ]);

    // UK & Ireland (stylized)
    drawContinent([
      [-6, 50], [1, 51], [1, 55], [-4, 58], [-7, 55],
    ]);

    // Africa
    drawContinent([
      [-17, 15], [-10, 31], [-5, 36], [10, 37], [15, 32], [25, 32], [33, 31],
      [40, 18], [51, 12], [47, 4], [40, -6], [38, -16], [33, -26], [20, -35],
      [15, -28], [12, -14], [9, 3], [2, 6], [-8, 5], [-16, 11],
    ]);

    // Madagascar
    drawContinent([
      [44, -25], [47, -25], [50, -14], [48, -12], [44, -18],
    ]);

    // Asia & Middle East
    drawContinent([
      [27, 41], [36, 37], [35, 31], [44, 13], [56, 22], [59, 25], [68, 24],
      [73, 18], [78, 8], [86, 21], [92, 22], [98, 16], [101, 2], [105, 10],
      [109, 21], [121, 24], [122, 32], [120, 39], [128, 36], [132, 43],
      [142, 52], [160, 60], [176, 66], [160, 70], [130, 73], [100, 75],
      [70, 72], [50, 67], [42, 52], [38, 45],
    ]);

    // Japan
    drawContinent([
      [130, 31], [136, 34], [141, 38], [145, 44], [141, 44], [137, 37], [131, 34],
    ]);

    // Maritime Southeast Asia
    drawContinent([
      [96, 5], [104, -5], [116, -8], [119, -5], [106, -2], [99, 3],
    ]);
    drawContinent([
      [109, 1], [118, 5], [117, -3], [110, -3],
    ]);

    // Australia
    drawContinent([
      [114, -22], [122, -17], [131, -12], [136, -15], [143, -11], [150, -21],
      [153, -29], [149, -37], [139, -36], [130, -32], [115, -34], [113, -26],
    ]);

    // New Zealand
    drawContinent([
      [167, -46], [174, -41], [178, -36], [174, -35], [171, -42],
    ]);

    // Subtle architectural dot overlay on land
    ctx.fillStyle = 'rgba(0, 87, 255, 0.14)';
    for (let x = 16; x < width; x += 22) {
      for (let y = 16; y < height; y += 22) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedEarthTexture = tex;
  return tex;
}
