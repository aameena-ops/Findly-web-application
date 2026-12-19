import { GoogleGenAI } from '@google/genai';
import type { AIMatchSuggestion, CampusReport } from '../src/types.ts';

export interface GeminiMatchCandidate {
  lostReportId: string;
  foundReportId: string;
  matchPercentage: number;
  confidenceLabel: AIMatchSuggestion['confidenceLabel'];
  reasoning: string;
  matchingFactors: string[];
  cautionaryNote: string;
}

export class GeminiServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
  }
}

function toPromptReport(r: CampusReport) {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    category: r.category,
    color: r.color,
    description: r.description,
    location: r.location,
    date: r.date,
    ...(r.holdingLocation ? { holdingLocation: r.holdingLocation } : {}),
  };
}

export async function analyzeLostAndFoundMatches(
  lostReports: CampusReport[],
  foundReports: CampusReport[],
  targetReport?: CampusReport,
): Promise<GeminiMatchCandidate[]> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError(
      'GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets.',
      503,
    );
  }

  if (lostReports.length === 0 || foundReports.length === 0) {
    return [];
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const compactLost = lostReports.map(toPromptReport);
  const compactFound = foundReports.map(toPromptReport);

  const systemInstruction = [
    'You are the analytical Lost & Found matching engine for FINDLY, a university campus system.',
    'Compare Lost item reports against Found item reports considering ALL provided fields: item name (title), category, colour, detailed description, campus location, and date.',
    'STRICT MATCHING RULES:',
    '1. NEVER match items based on colour alone. If two items share the same colour (e.g., both Navy Blue) but are clearly different object types or categories (e.g., a wallet vs. a backpack, or earbuds vs. a water bottle), their matchPercentage MUST be below 25 and they MUST NOT be returned as potential matches.',
    '2. NEVER invent, assume, or hallucinate missing information (such as unstated brands, models, stickers, contents, or serial numbers). Only cite facts explicitly written in the reports.',
    '3. Evaluate date plausibility: a found date earlier than the lost date by multiple days reduces likelihood; same day or shortly after increases plausibility.',
    '4. Assign matchPercentage as an integer from 0 to 100 reflecting overall multi-attribute similarity. Never claim certainty—reserve 85-96 for strong multi-attribute alignment (matching item type + distinct details + location/date), 60-84 for moderate similarity, and 35-59 for partial overlap worth reviewing. Omit pairs scoring below 35.',
    '5. Assign confidenceLabel strictly from: "Strong Similarity" (80-100), "Possible Match" (60-79), or "Worth Reviewing" (0-59).',
    '6. In reasoning, write 2-3 clear sentences explaining why the items might be a potential match and explicitly noting any differences or unverified details.',
    '7. In cautionaryNote, state one specific detail to verify in person before confirming ownership.',
    '8. Only output lostReportId and foundReportId values that appear verbatim in the input data. Return at most the top 5 highest-scoring potential matches' +
      (targetReport ? ` for target report ${targetReport.id}.` : ' overall.'),
  ].join(' ');

  const promptPayload = JSON.stringify(
    targetReport
      ? {
          newlySubmittedTarget: toPromptReport(targetReport),
          candidateOppositeReports:
            targetReport.type === 'lost' ? compactFound : compactLost,
        }
      : {
          lostReports: compactLost,
          foundReports: compactFound,
        },
    null,
    2,
  );

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: `Compare the provided campus Lost and Found reports from Firestore and identify the top potential matches with match scores (0-100) and clear reasoning:\n\n${promptPayload}`,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            matches: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  lostReportId: { type: 'string' },
                  foundReportId: { type: 'string' },
                  matchPercentage: { type: 'integer' },
                  confidenceLabel: {
                    type: 'string',
                    enum: ['Worth Reviewing', 'Possible Match', 'Strong Similarity'],
                  },
                  reasoning: { type: 'string' },
                  matchingFactors: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  cautionaryNote: { type: 'string' },
                },
                required: [
                  'lostReportId',
                  'foundReportId',
                  'matchPercentage',
                  'confidenceLabel',
                  'reasoning',
                  'matchingFactors',
                  'cautionaryNote',
                ],
              },
            },
          },
          required: ['matches'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new GeminiServiceError('Gemini AI returned an empty analysis response.', 502);
    }

    const parsed = JSON.parse(rawText) as { matches?: unknown[] };
    const validLostIds = new Set(lostReports.map((r) => r.id));
    const validFoundIds = new Set(foundReports.map((r) => r.id));

    const results: GeminiMatchCandidate[] = [];
    const seenPairs = new Set<string>();

    for (const item of parsed.matches ?? []) {
      if (!item || typeof item !== 'object') continue;
      const m = item as Record<string, unknown>;
      const lostId = typeof m.lostReportId === 'string' ? m.lostReportId.trim() : '';
      const foundId = typeof m.foundReportId === 'string' ? m.foundReportId.trim() : '';
      if (!validLostIds.has(lostId) || !validFoundIds.has(foundId)) continue;

      if (targetReport) {
        if (targetReport.type === 'lost' && lostId !== targetReport.id) continue;
        if (targetReport.type === 'found' && foundId !== targetReport.id) continue;
      }

      const pairKey = `${lostId}__${foundId}`;
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);

      const rawPct = typeof m.matchPercentage === 'number' ? Math.round(m.matchPercentage) : 0;
      const matchPercentage = Math.max(0, Math.min(100, rawPct));
      if (matchPercentage < 35) continue;

      let confidenceLabel: AIMatchSuggestion['confidenceLabel'] = 'Worth Reviewing';
      if (matchPercentage >= 80) confidenceLabel = 'Strong Similarity';
      else if (matchPercentage >= 60) confidenceLabel = 'Possible Match';

      const reasoning =
        typeof m.reasoning === 'string' && m.reasoning.trim()
          ? m.reasoning.trim().slice(0, 2000)
          : 'Multiple attributes across item name, description, and campus context align as a potential match.';

      const matchingFactors = Array.isArray(m.matchingFactors)
        ? m.matchingFactors
            .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
            .map((f) => f.trim().slice(0, 120))
            .slice(0, 5)
        : [];

      const cautionaryNote =
        typeof m.cautionaryNote === 'string' && m.cautionaryNote.trim()
          ? m.cautionaryNote.trim().slice(0, 500)
          : 'Please verify unique identifying details in person before confirming ownership.';

      results.push({
        lostReportId: lostId,
        foundReportId: foundId,
        matchPercentage,
        confidenceLabel,
        reasoning,
        matchingFactors,
        cautionaryNote,
      });
    }

    return results
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
      .slice(0, targetReport ? 5 : 15);
  } catch (err) {
    if (err instanceof GeminiServiceError) {
      throw err;
    }
    const message = err instanceof Error ? err.message : 'Unexpected Gemini API error';
    if (message.includes('free tier is not available') || message.includes('billing')) {
      throw new GeminiServiceError(
        'Gemini AI matching requires an active Gemini API billing tier for this project. Please enable billing or attach a billing-enabled GEMINI_API_KEY in Settings > Secrets.',
        403,
      );
    }
    if (message.includes('API_KEY_INVALID') || message.includes('403') || message.includes('PERMISSION_DENIED')) {
      throw new GeminiServiceError(
        'Gemini API authorization failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
        403,
      );
    }
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      throw new GeminiServiceError(
        'Gemini API rate limit reached. Please wait a moment and try running the match scan again.',
        429,
      );
    }
    throw new GeminiServiceError(`AI matching service error: ${message}`, 502);
  }
}
