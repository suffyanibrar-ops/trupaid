/**
 * Deterministic lexical similarity helpers used by the content audit.
 * Exported separately so they can be unit-tested with synthetic inputs —
 * a duplication detector that has never been shown to fire is not a detector.
 */
export const STOPWORDS = new Set(
  `a an the and or but if then than that this these those of to in for on with by from as at is are was were be been being it its you your yours we our ours they their them he she his her not no do does did done can could should would may might will just more most much many such very own same so too also into over under again further once here there when where why how all any both each few other some only`.split(
    /\s+/,
  ),
);

export function normalize(input: string): string {
  return input
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function words(input: string): string[] {
  const text = normalize(input);
  return text ? text.split(" ") : [];
}

export function shingles(input: string, size = 5): Set<string> {
  const tokens = words(input);
  const set = new Set<string>();
  if (tokens.length < size) {
    if (tokens.length) set.add(tokens.join(" "));
    return set;
  }
  for (let i = 0; i <= tokens.length - size; i += 1) set.add(tokens.slice(i, i + size).join(" "));
  return set;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let intersection = 0;
  for (const item of small) if (large.has(item)) intersection += 1;
  return intersection / (a.size + b.size - intersection);
}

export function termFrequency(input: string): Map<string, number> {
  const map = new Map<string, number>();
  for (const token of words(input)) {
    if (STOPWORDS.has(token) || token.length < 3) continue;
    map.set(token, (map.get(token) ?? 0) + 1);
  }
  return map;
}

export function buildIdf(documents: string[]): Map<string, number> {
  const df = new Map<string, number>();
  for (const doc of documents) {
    for (const term of new Set(termFrequency(doc).keys())) df.set(term, (df.get(term) ?? 0) + 1);
  }
  const idf = new Map<string, number>();
  for (const [term, count] of df) idf.set(term, Math.log(documents.length / (1 + count)) + 1);
  return idf;
}

export function cosine(idf: Map<string, number>, a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [term, count] of a) {
    const weight = count * (idf.get(term) ?? 1);
    normA += weight * weight;
    const other = b.get(term);
    if (other) dot += weight * (other * (idf.get(term) ?? 1));
  }
  for (const [term, count] of b) {
    const weight = count * (idf.get(term) ?? 1);
    normB += weight * weight;
  }
  if (!normA || !normB) return 0;
  return dot / Math.sqrt(normA * normB);
}

/** Mean of shingle Jaccard and TF-IDF cosine — the combined score used in reports. */
export function combinedSimilarity(idf: Map<string, number>, a: string, b: string): { jaccard: number; cosine: number; combined: number } {
  const j = jaccard(shingles(a, 5), shingles(b, 5));
  const c = cosine(idf, termFrequency(a), termFrequency(b));
  return { jaccard: j, cosine: c, combined: (j + c) / 2 };
}

/**
 * Removes the specialty/service name from a document so that a page which only
 * swaps the specialty label cannot pass as unique content.
 */
export function stripNames(text: string, names: string[]): string {
  let output = text;
  for (const name of names) {
    for (const token of normalize(name).split(" ")) {
      if (token.length <= 2) continue;
      output = output.replace(new RegExp(`\\b${token}\\b`, "g"), " ");
    }
  }
  return output;
}
