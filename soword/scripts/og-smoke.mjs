// 確認分享圖真的用到內附字型：字型載入失敗時不會報錯，只會悄悄換成系統字型或空白方塊
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { renderOgImage, textLayer } from '../src/og-image.mjs';

const { input } = await textLayer('未被聽見', 60, '#000000');
const { channels } = await sharp(input).stats();
const ink = channels[3].mean;
// 內附字型是粗體；細明體之類的替代字型或空白方塊，墨色會明顯較淺
assert.ok(ink > 82, `分享圖字型沒有正確載入（墨色 ${ink.toFixed(1)}）`);

const meta = await sharp(await renderOgImage('A & <b>測試</b>', '作者')).metadata();
assert.deepEqual([meta.width, meta.height, meta.format], [1200, 630, 'jpeg']);
// 無法繪製的字元不能讓建置失敗
assert.ok((await renderOgImage('壞\u0001字', '作者')).length > 10_000);
console.log(`Share image smoke test passed (ink ${ink.toFixed(1)}).`);
