import { tokenize } from "./tokenizer.js";
import { stopWordsDict, cleanWord, getBoldLength } from "./rules.js";

export const createTokens = (text, lang = "en", color = "#1A202C") => {
  const stopWords = stopWordsDict[lang] || stopWordsDict.en;
  const tokens = tokenize(text);

  return tokens.map((token) => {
    // boşluk / newline ise
    if (!/\S/.test(token)) {
      return { text: token, bold: false, color };
    }

    const cleaned = cleanWord(token);

    // stopword veya çok kısa kelime ise bold yapma
    if (cleaned.length <= 2 || stopWords.includes(cleaned)) {
      return { text: token, bold: false, color };
    }

    return {
      text: token,
      bold: true,
      boldLength: getBoldLength(token),
      color
    };
  });
};