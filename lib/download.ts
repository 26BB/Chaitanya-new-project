import {
  ResolutionOption,
  WallpaperItem,
  slugifyFileName,
} from '@/lib/wallpapers';

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetW: number,
  targetH: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = targetW / targetH;
  let drawW = targetW;
  let drawH = targetH;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > targetRatio) {
    drawW = targetH * imgRatio;
    offsetX = (targetW - drawW) / 2;
  } else {
    drawH = targetW / imgRatio;
    offsetY = (targetH - drawH) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function drawAtlanticTwilight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  const horizonY = height * 0.57;

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, '#222E38');
  sky.addColorStop(0.38, '#3B4D59');
  sky.addColorStop(0.68, '#6B7E85');
  sky.addColorStop(0.88, '#A9B0AA');
  sky.addColorStop(1, '#D6CBB8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY);

  // Subtle horizon glow
  const glow = ctx.createRadialGradient(
    width * 0.62,
    horizonY,
    0,
    width * 0.62,
    horizonY,
    width * 0.45
  );
  glow.addColorStop(0, 'rgba(234, 214, 186, 0.55)');
  glow.addColorStop(0.4, 'rgba(186, 174, 158, 0.22)');
  glow.addColorStop(1, 'rgba(34, 46, 56, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, horizonY);

  // Soft distant cloud bands
  ctx.fillStyle = 'rgba(232, 226, 214, 0.14)';
  ctx.beginPath();
  ctx.ellipse(width * 0.34, height * 0.41, width * 0.28, height * 0.025, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 214, 204, 0.10)';
  ctx.beginPath();
  ctx.ellipse(width * 0.72, height * 0.36, width * 0.24, height * 0.02, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ocean base
  const sea = ctx.createLinearGradient(0, horizonY, 0, height);
  sea.addColorStop(0, '#4E6068');
  sea.addColorStop(0.18, '#32424B');
  sea.addColorStop(0.55, '#1E2A31');
  sea.addColorStop(1, '#121A1F');
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Shimmer reflection
  const reflection = ctx.createRadialGradient(
    width * 0.62,
    horizonY + height * 0.02,
    0,
    width * 0.62,
    horizonY + height * 0.08,
    width * 0.32
  );
  reflection.addColorStop(0, 'rgba(225, 209, 184, 0.38)');
  reflection.addColorStop(0.5, 'rgba(130, 145, 148, 0.12)');
  reflection.addColorStop(1, 'rgba(18, 26, 31, 0)');
  ctx.fillStyle = reflection;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Gentle layered swells
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const y = horizonY + (height - horizonY) * (0.14 + t * 0.78);
    ctx.strokeStyle = `rgba(218, 224, 226, ${0.09 - t * 0.05})`;
    ctx.lineWidth = Math.max(1, height * (0.0012 + t * 0.001));
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= width; x += width / 8) {
      const waveOffset =
        Math.sin((x / width) * Math.PI * 3 + i * 1.4) * height * (0.004 + t * 0.005);
      ctx.lineTo(x, y + waveOffset);
    }
    ctx.stroke();
  }

  // Horizon mist line
  const mist = ctx.createLinearGradient(0, horizonY - height * 0.02, 0, horizonY + height * 0.025);
  mist.addColorStop(0, 'rgba(214, 205, 190, 0)');
  mist.addColorStop(0.5, 'rgba(214, 205, 190, 0.25)');
  mist.addColorStop(1, 'rgba(214, 205, 190, 0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, horizonY - height * 0.02, width, height * 0.045);
}

export async function downloadWallpaperPng(
  wallpaper: WallpaperItem,
  resolution: ResolutionOption
): Promise<string> {
  // Cap internal canvas allocation at 2560px wide on very tight browsers if needed,
  // while preferring full 3840px/5120px when supported.
  const canvas = document.createElement('canvas');
  canvas.width = resolution.width;
  canvas.height = resolution.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas for export.');
  }

  if (wallpaper.procedural === 'atlantic-twilight') {
    drawAtlanticTwilight(ctx, canvas.width, canvas.height);
  } else if (wallpaper.imageSrc) {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.crossOrigin = 'anonymous';
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error('Failed to load source artwork for download.'));
      element.src = wallpaper.imageSrc!;
    });
    drawCoverImage(ctx, img, canvas.width, canvas.height);
  } else {
    throw new Error('No artwork source available to export.');
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png', 1)
  );
  if (!blob) {
    throw new Error('Failed to encode PNG file.');
  }

  const filename = `${slugifyFileName(wallpaper.title)}-${resolution.width}x${resolution.height}.png`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  return filename;
}
