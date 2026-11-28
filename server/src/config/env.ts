import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env first, then monorepo root .env (without overwriting explicit process.env vars)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';
const PLACEHOLDER_API_KEYS = new Set(['your_gemini_api_key_here', 'changeme', 'replace_me']);

export function parsePositiveInt(
  raw: string | undefined,
  fallback: number,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  const floored = Math.floor(parsed);
  if (floored < min || floored > max) return fallback;
  return floored;
}

export function getGeminiApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key.length < 15 || PLACEHOLDER_API_KEYS.has(key.toLowerCase())) {
    return undefined;
  }
  return key;
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiApiKey());
}

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}

export function getRateLimitConfig() {
  return {
    windowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 60 * 1000, 1000, 3_600_000),
    generalMax: parsePositiveInt(process.env.RATE_LIMIT_MAX_REQUESTS, 60, 1, 10_000),
    aiMax: parsePositiveInt(process.env.AI_RATE_LIMIT_MAX_REQUESTS, 20, 1, 1_000),
  };
}

export function getPort(): number {
  return parsePositiveInt(process.env.PORT, 5000, 1, 65535);
}
