// 5 DİLLİ STOP WORD SÖZLÜĞÜ
export const stopWordsDict = {
  tr: [
    "ve", "ile", "de", "da", "ki", "bir", "bu", "şu", "o",
    "ne", "kim", "mı", "mi", "mu", "mü", "ya", "hem"
  ],

  en: [
    "and", "or", "the", "a", "an", "is", "in", "on", "at",
    "to", "for", "of", "it", "as", "be", "by"
  ],

  de: [
    "und", "oder", "der", "die", "das", "ein", "eine",
    "ist", "in", "an", "zu", "für", "von", "mit", "es", "im"
  ],

  es: [
    "y", "o", "el", "la", "los", "las", "un", "una",
    "es", "en", "a", "de", "por", "con", "su", "al", "del"
  ],

  fr: [
    "et", "ou", "le", "la", "les", "un", "une",
    "est", "en", "à", "de", "pour", "avec", "sur", "du", "au"
  ]
};



// KELİME TEMİZLEME (Unicode güvenli)
// Noktalama, emoji vb. kaldırılır
export const cleanWord = (token) => {
  return token
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");
};



// BIONIC READING KALIN KISIM UZUNLUĞU
// kelimenin ilk yarısı bold yapılır
export const getBoldLength = (token) => {
  return Math.ceil(token.length / 2);
};