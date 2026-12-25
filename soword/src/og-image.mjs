// @ts-check
// 社群分享圖（1200×630）：在站內插畫左側的留白寫上書名。建置時產生，不需要作者上傳。
import { copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

// 從專案根目錄讀取：建置後程式會被搬到別的資料夾，不能用 import.meta.url 定位
/** @param {string} name */
const asset = (name) => join(process.cwd(), 'assets', 'og', name);

// Windows 上路徑含中文時字型會載入失敗（而且不報錯，直接換成系統字型），先複製到暫存資料夾
function fontPath() {
  const original = asset('soword-og-serif.ttf');
  if (/^[\x20-\x7e]+$/.test(original)) return original;
  const copy = join(tmpdir(), 'soword-og-serif.ttf');
  copyFileSync(original, copy);
  return copy;
}
const FONT = fontPath();
const BACKGROUND = asset('background.jpg');
const LEFT = 64;
const TEXT_WIDTH = 460;

/** @param {string} s */
const escapeMarkup = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** @param {string} text @param {number} size @param {string} color */
export async function textLayer(text, size, color) {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${escapeMarkup(text)}</span>`,
      font: `Soword OG Serif ${size}`,
      fontfile: FONT,
      width: TEXT_WIDTH,
      wrap: 'word-char',
      spacing: Math.round(size * 0.35),
      dpi: 72,
      rgba: true,
    },
  }).png().toBuffer({ resolveWithObject: true });
  return { input: data, width: info.width, height: info.height };
}

/** @param {string} text @param {number} max */
function shorten(text, max) {
  const chars = [...text.trim()];
  return chars.length > max ? `${chars.slice(0, max - 1).join('')}…` : chars.join('');
}

/** @param {string} title @param {string} subtitle */
export async function renderOgImage(title, subtitle) {
  try {
    return await renderWithText(title, subtitle);
  } catch (error) {
    // 書名含無法繪製的字元時改用沒有文字的底圖，不能讓整個網站因此無法發布
    console.warn(`分享圖文字繪製失敗，改用底圖：${title}`, error);
    return sharp(BACKGROUND).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  }
}

/** @param {string} title @param {string} subtitle */
async function renderWithText(title, subtitle) {
  const heading = shorten(title, 40);
  const length = [...heading].length;
  const size = length <= 7 ? 62 : length <= 14 ? 54 : length <= 24 ? 44 : 36;
  const layers = [
    await textLayer(heading, size, '#23312e'),
    await textLayer(shorten(subtitle, 24), 26, '#55645f'),
  ];
  const gap = 30;
  let top = Math.round((630 - layers[0].height - gap - layers[1].height) / 2);
  const overlays = layers.map(layer => {
    const overlay = { input: layer.input, left: LEFT, top };
    top += layer.height + gap;
    return overlay;
  });
  return sharp(BACKGROUND).composite(overlays).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}
