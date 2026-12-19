import type { AIMatchSuggestion, CampusReport } from '../src/types.ts';
import type { GeminiMatchCandidate } from './geminiMatcher.ts';

export type MatchCandidate = GeminiMatchCandidate;

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'at', 'to', 'for', 'with',
  'by', 'near', 'from', 'inside', 'left', 'found', 'lost', 'item', 'report',
  'this', 'that', 'was', 'were', 'is', 'are', 'has', 'have', 'had', 'its', 'it',
  'my', 'your', 'our', 'very', 'some', 'small', 'large', 'dark', 'light',
  'unknown', 'none', 'na', 'unspecified', 'other',
  // Exclude colour words from text-identity tokens so colour alone never drives item matching
  'black', 'white', 'navy', 'blue', 'red', 'green', 'silver', 'gray', 'grey',
  'gold', 'yellow', 'brown', 'tan', 'beige', 'teal', 'pink', 'purple', 'orange',
  'maroon', 'crimson', 'turquoise', 'ivory', 'cream', 'olive', 'emerald',
]);

const MISSING_VALUE_TOKENS = new Set([
  '', 'other', 'unknown', 'n/a', 'na', 'none', 'unspecified', 'not specified',
]);

const SYNONYM_MAP: Record<string, string> = {
  ultrabook: 'laptop',
  macbook: 'laptop',
  chromebook: 'laptop',
  notebook: 'laptop',
  computer: 'laptop',
  airpods: 'earbuds',
  earphones: 'earbuds',
  headphones: 'earbuds',
  flask: 'bottle',
  thermos: 'bottle',
  hydroflask: 'bottle',
  tumbler: 'bottle',
  rucksack: 'backpack',
  bagpack: 'backpack',
  knapsack: 'backpack',
  satchel: 'bag',
  tote: 'bag',
  purse: 'wallet',
  cardholder: 'wallet',
  billfold: 'wallet',
  keychain: 'keyring',
  keys: 'key',
  fob: 'key',
  badge: 'id',
  card: 'id',
  studentcard: 'id',
  metallic: 'metal',
  aluminum: 'metal',
  aluminium: 'metal',
  steel: 'metal',
  silicone: 'rubber',
  rubberized: 'rubber',
  canvas: 'fabric',
  cloth: 'fabric',
  origami: 'geometric',
  pouch: 'pocket',
  compartments: 'pocket',
  lid: 'cap',
  carabiner: 'clip',
  hoodie: 'jacket',
  sweatshirt: 'jacket',
  spectacles: 'glasses',
  eyeglasses: 'glasses',
};

const RELATED_CATEGORIES: Array<[string, string]> = [
  ['Bags & Backpacks', 'Apparel & Accessories'],
  ['Wallets & IDs', 'Keys & Access Cards'],
  ['Books & Notes', 'Bags & Backpacks'],
  ['Electronics', 'Books & Notes'],
];

const COLOR_EQUIVALENTS: Record<string, string[]> = {
  'navy blue': ['navy', 'blue', 'dark blue'],
  black: ['black', 'charcoal', 'dark'],
  white: ['white', 'cream', 'ivory'],
  'silver / gray': ['silver', 'gray', 'grey', 'aluminum', 'metallic'],
  teal: ['teal', 'turquoise', 'cyan', 'blue-green'],
  red: ['red', 'crimson', 'maroon', 'burgundy'],
  green: ['green', 'olive', 'emerald', 'forest'],
  'brown / tan': ['brown', 'tan', 'khaki', 'beige', 'leather'],
  'gold / yellow': ['gold', 'yellow', 'brass', 'amber'],
};

function isMissingValue(raw?: string): boolean {
  if (!raw) return true;
  return MISSING_VALUE_TOKENS.has(raw.trim().toLowerCase());
}

function normalizeToken(raw: string): string {
  let t = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!t || t.length < 2) return '';
  if (SYNONYM_MAP[t]) return SYNONYM_MAP[t];
  if (t.endsWith('ies') && t.length > 4) {
    t = `${t.slice(0, -3)}y`;
  } else if (
    t.endsWith('s') &&
    !t.endsWith('ss') &&
    !t.endsWith('as') &&
    !t.endsWith('is') &&
    !t.endsWith('us') &&
    t.length > 3
  ) {
    t = t.slice(0, -1);
  }
  return SYNONYM_MAP[t] ?? t;
}

function tokenize(text: string): string[] {
  if (!text) return [];
  const words = text
    .toLowerCase()
    .split(/[^a-z0-9]+/g)
    .map(normalizeToken)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return Array.from(new Set(words));
}

function computeTokenOverlap(tokensA: string[], tokensB: string[]): {
  ratio: number;
  shared: string[];
} {
  if (tokensA.length === 0 || tokensB.length === 0) {
    return { ratio: 0, shared: [] };
  }
  const setB = new Set(tokensB);
  const shared = tokensA.filter((t) => setB.has(t));
  const dice = (2 * shared.length) / (tokensA.length + tokensB.length);
  const minLen = Math.min(tokensA.length, tokensB.length);
  const coverage = shared.length / minLen;
  const ratio = Math.min(1, dice * 0.6 + coverage * 0.4);
  return { ratio, shared };
}

function scoreCategory(catA: string, catB: string): number {
  const a = (catA || '').trim().toLowerCase();
  const b = (catB || '').trim().toLowerCase();
  if (isMissingValue(a) || isMissingValue(b)) {
    // Two generic "Other" items should not receive full 20-pt category weight
    if (a === 'other' && b === 'other') return 4;
    return 0;
  }
  if (a === b) return 20;
  const related = RELATED_CATEGORIES.some(
    ([x, y]) =>
      (x.toLowerCase() === a && y.toLowerCase() === b) ||
      (x.toLowerCase() === b && y.toLowerCase() === a),
  );
  return related ? 6 : 0;
}

function scoreColor(colorA: string, colorB: string): {
  score: number;
  matched: boolean;
  missing: boolean;
} {
  if (isMissingValue(colorA) || isMissingValue(colorB)) {
    return { score: 0, matched: false, missing: true };
  }
  const a = colorA.trim().toLowerCase();
  const b = colorB.trim().toLowerCase();
  if (a === b) return { score: 5, matched: true, missing: false };

  const eqA = COLOR_EQUIVALENTS[a] ?? [a];
  const eqB = COLOR_EQUIVALENTS[b] ?? [b];
  const overlaps = eqA.some((term) => eqB.includes(term));
  return overlaps
    ? { score: 4, matched: true, missing: false }
    : { score: 0, matched: false, missing: false };
}

function scoreLocation(locA: string, locB: string): {
  score: number;
  status: 'exact' | 'partial' | 'different' | 'missing';
} {
  if (isMissingValue(locA) || isMissingValue(locB)) {
    return { score: 0, status: 'missing' };
  }
  const a = locA.trim().toLowerCase();
  const b = locB.trim().toLowerCase();
  if (a === b) return { score: 15, status: 'exact' };

  const tokensA = tokenize(a);
  const tokensB = tokenize(b);
  const shared = tokensA.filter((t) => tokensB.includes(t));
  if (shared.length > 0 || a.includes(b) || b.includes(a)) {
    return { score: 9, status: 'partial' };
  }
  return { score: 0, status: 'different' };
}

function scoreDatePlausibility(lostDateStr: string, foundDateStr: string): {
  score: number;
  daysDiff: number | null;
  missing: boolean;
  label: string;
  warning?: string;
} {
  if (!lostDateStr || !foundDateStr) {
    return {
      score: 0,
      daysDiff: null,
      missing: true,
      label: 'Dates unavailable for comparison',
    };
  }
  const lostMs = Date.parse(`${lostDateStr.trim()}T00:00:00Z`);
  const foundMs = Date.parse(`${foundDateStr.trim()}T00:00:00Z`);
  if (Number.isNaN(lostMs) || Number.isNaN(foundMs)) {
    return {
      score: 0,
      daysDiff: null,
      missing: true,
      label: 'Dates unavailable for comparison',
    };
  }
  const daysDiff = Math.round((foundMs - lostMs) / (1000 * 60 * 60 * 24));

  if (daysDiff === 0) {
    return { score: 10, daysDiff, missing: false, label: `Same-day timeline (${lostDateStr})` };
  }
  if (daysDiff >= 1 && daysDiff <= 2) {
    return {
      score: 8,
      daysDiff,
      missing: false,
      label: `Found ${daysDiff} ${daysDiff === 1 ? 'day' : 'days'} after lost date`,
    };
  }
  if (daysDiff >= 3 && daysDiff <= 7) {
    return {
      score: 5,
      daysDiff,
      missing: false,
      label: `Found ${daysDiff} days after lost date`,
    };
  }
  if (daysDiff >= 8 && daysDiff <= 14) {
    return {
      score: 2,
      daysDiff,
      missing: false,
      label: `Found ${daysDiff} days after lost date`,
    };
  }
  if (daysDiff === -1) {
    return {
      score: 4,
      daysDiff,
      missing: false,
      label: 'Reported 1 day apart (possible date estimate variance)',
      warning: 'Found date is 1 day earlier than lost date—confirm exact date.',
    };
  }
  if (daysDiff < -1) {
    return {
      score: 0,
      daysDiff,
      missing: false,
      label: `Found date is ${Math.abs(daysDiff)} days before lost date`,
      warning: `Found date (${foundDateStr}) precedes lost date (${lostDateStr}) by ${Math.abs(daysDiff)} days.`,
    };
  }
  return {
    score: 0,
    daysDiff,
    missing: false,
    label: `Reported ${daysDiff} days apart`,
    warning: `Large ${daysDiff}-day gap between lost and found dates.`,
  };
}

function evaluatePair(lost: CampusReport, found: CampusReport): MatchCandidate | null {
  const titleTokensLost = tokenize(lost.title || '');
  const titleTokensFound = tokenize(found.title || '');

  // Missing-data guardrail: reject reports lacking any meaningful item-name keywords
  if (titleTokensLost.length === 0 || titleTokensFound.length === 0) {
    return null;
  }

  const categoryScore = scoreCategory(lost.category, found.category);

  const titleOverlap = computeTokenOverlap(titleTokensLost, titleTokensFound);
  const titleScore = Math.round(titleOverlap.ratio * 25);

  const descTokensLost = tokenize(lost.description || '');
  const descTokensFound = tokenize(found.description || '');
  const descOverlap = computeTokenOverlap(descTokensLost, descTokensFound);

  const combinedLost = tokenize(`${lost.title || ''} ${lost.description || ''}`);
  const combinedFound = tokenize(`${found.title || ''} ${found.description || ''}`);
  const combinedOverlap = computeTokenOverlap(combinedLost, combinedFound);

  const descScore = Math.round(Math.max(descOverlap.ratio, combinedOverlap.ratio * 0.9) * 25);

  // Colour-only & sparse-text guardrail: require genuine item-identity overlap
  const textCombinedScore = titleScore + descScore;
  if (categoryScore < 10 && textCombinedScore < 14) {
    return null;
  }
  if (textCombinedScore < 6) {
    return null;
  }

  // If either description is missing/empty, require strong item-name + category alignment
  const missingDescription = descTokensLost.length === 0 || descTokensFound.length === 0;
  if (missingDescription && (titleScore < 10 || categoryScore < 15)) {
    return null;
  }

  const locationRes = scoreLocation(lost.location, found.location);
  const dateRes = scoreDatePlausibility(lost.date, found.date);
  const colorRes = scoreColor(lost.color, found.color);

  const rawTotal =
    categoryScore + titleScore + descScore + locationRes.score + dateRes.score + colorRes.score;
  const maxAllowedScore = missingDescription ? 75 : 96;
  const matchPercentage = Math.max(0, Math.min(maxAllowedScore, Math.round(rawTotal)));

  if (matchPercentage < 38) {
    return null;
  }

  let confidenceLabel: AIMatchSuggestion['confidenceLabel'] = 'Worth Reviewing';
  if (matchPercentage >= 80) confidenceLabel = 'Strong Similarity';
  else if (matchPercentage >= 60) confidenceLabel = 'Possible Match';

  const allSharedTerms = Array.from(
    new Set([...titleOverlap.shared, ...descOverlap.shared, ...combinedOverlap.shared]),
  ).slice(0, 6);

  const matchingFactors: string[] = [];
  if (categoryScore >= 20) {
    matchingFactors.push(`Category match: ${lost.category} (+${categoryScore}/20)`);
  } else if (categoryScore > 0) {
    matchingFactors.push(`Related categories (+${categoryScore}/20)`);
  }

  if (allSharedTerms.length > 0) {
    matchingFactors.push(
      `Shared keywords: ${allSharedTerms.join(', ')} (+${textCombinedScore}/50)`,
    );
  }

  if (locationRes.status === 'exact') {
    matchingFactors.push(`Same location: ${lost.location} (+${locationRes.score}/15)`);
  } else if (locationRes.status === 'partial') {
    matchingFactors.push(`Nearby location overlap (+${locationRes.score}/15)`);
  }

  if (dateRes.score > 0) {
    matchingFactors.push(`${dateRes.label} (+${dateRes.score}/10)`);
  }

  if (colorRes.matched) {
    matchingFactors.push(`Matching colour: ${lost.color} (+${colorRes.score}/5)`);
  }

  const differences: string[] = [];
  if (missingDescription) {
    differences.push('description missing or incomplete on one report');
  }
  if (locationRes.status === 'missing') {
    differences.push('location unavailable on one report');
  } else if (locationRes.status === 'different') {
    differences.push(`locations differ (${lost.location} vs. ${found.location})`);
  }
  if (colorRes.missing) {
    differences.push('colour unspecified on one report');
  } else if (!colorRes.matched) {
    differences.push(`listed colours differ (${lost.color} vs. ${found.color})`);
  }
  if (dateRes.missing) {
    differences.push('date unavailable on one report');
  } else if (dateRes.warning) {
    differences.push(dateRes.warning);
  }

  const reasoningParts = [
    `Rule-based similarity score ${matchPercentage}/100 comparing item name, category, description, location, date, and colour.`,
  ];
  if (allSharedTerms.length > 0) {
    reasoningParts.push(`Both reports reference "${allSharedTerms.join('", "')}".`);
  }
  if (differences.length > 0) {
    reasoningParts.push(`Note that ${differences.join('; ')}.`);
  }

  const cautionaryNote =
    dateRes.warning ||
    (missingDescription || locationRes.status === 'missing'
      ? 'Some details are missing on one report—confirm unique markings or contents directly before confirming.'
      : locationRes.status === 'different'
        ? `Verify how the item moved between ${lost.location} and ${found.location}, and confirm unique markings in person.`
        : 'Confirm identifying details, contents, or serial markings before releasing or marking this item as returned.');

  return {
    lostReportId: lost.id,
    foundReportId: found.id,
    matchPercentage,
    confidenceLabel,
    reasoning: reasoningParts.join(' '),
    matchingFactors: matchingFactors.slice(0, 6),
    cautionaryNote,
  };
}

export function analyzeLostAndFoundRuleBased(
  lostReports: CampusReport[],
  foundReports: CampusReport[],
  targetReport?: CampusReport,
): MatchCandidate[] {
  const candidates: MatchCandidate[] = [];
  const seenPairs = new Set<string>();

  for (const lost of lostReports) {
    for (const found of foundReports) {
      if (lost.id === found.id) continue;
      if (targetReport) {
        if (targetReport.type === 'lost' && lost.id !== targetReport.id) continue;
        if (targetReport.type === 'found' && found.id !== targetReport.id) continue;
      }

      const key = `${lost.id}__${found.id}`;
      if (seenPairs.has(key)) continue;
      seenPairs.add(key);

      const evaluated = evaluatePair(lost, found);
      if (evaluated) {
        candidates.push(evaluated);
      }
    }
  }

  return candidates
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, targetReport ? 5 : 15);
}
