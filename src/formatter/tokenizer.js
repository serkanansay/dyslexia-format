// Unicode/Emoji güvenli tokenizer: Intl.Segmenter varsa onu kullanır (en doğru yol)
export const tokenize = (text) => {
  if (!text) return [];

  // Modern tarayıcılarda çok iyi sonuç verir
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    // "word" segmenter; spaces/punct da segment olarak gelir
    const seg = new Intl.Segmenter(undefined, { granularity: "word" });
    const out = [];
    for (const s of seg.segment(text)) out.push(s.segment);
    return out;
  }

  // Fallback: kelime + boşluk koruyan basit regex
  return text.match(/(\S+|\s+)/g) || [];
};