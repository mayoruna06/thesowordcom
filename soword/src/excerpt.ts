// 取內文開頭當頁面說明（搜尋結果與社群分享）；優先停在句尾
export function excerpt(text: string, max = 110) {
  const plain = text.replace(/\s+/g, ' ').trim();
  const chars = [...plain];
  if (chars.length <= max) return plain;
  const head = chars.slice(0, max).join('');
  const sentence = head.match(/^.*[。！？!?」』]/)?.[0] ?? '';
  return sentence.length >= max / 2 ? sentence : `${head.trimEnd()}…`;
}
