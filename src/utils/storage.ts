import {
  ALL_DENOMS_DESC,
  DEFAULT_AVAILABLE_DENOMS,
  PlannerState,
  Recipient,
  RecipientGroup,
} from '../types';
import { createSamplePlannerState } from '../data/sampleData';

export const STORAGE_KEY = 'aguinaldo-planner-v1';
const VALID_DENOM_SET = new Set(ALL_DENOMS_DESC);

function sanitizeDenomArray(input: unknown): number[] | undefined {
  if (!Array.isArray(input)) return undefined;
  const cleaned = Array.from(
    new Set(
      input
        .map((n) => Number(n))
        .filter((n) => Number.isFinite(n) && VALID_DENOM_SET.has(n)),
    ),
  ).sort((a, b) => b - a);
  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizePositiveWholePeso(input: unknown): number | undefined {
  if (input === null || input === undefined || input === '') return undefined;
  const num = Number(input);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  return Math.round(num);
}

export function validatePlannerState(raw: unknown): PlannerState | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;

  if (!Array.isArray(data.recipients)) return null;

  const availableDenomsRaw = sanitizeDenomArray(data.availableDenoms);
  const availableDenoms = Array.isArray(data.availableDenoms)
    ? data.availableDenoms.length === 0
      ? []
      : availableDenomsRaw ?? [...DEFAULT_AVAILABLE_DENOMS]
    : [...DEFAULT_AVAILABLE_DENOMS];

  const groups: RecipientGroup[] = [];
  const seenGroupIds = new Set<string>();
  if (Array.isArray(data.groups)) {
    for (const item of data.groups) {
      if (!item || typeof item !== 'object') continue;
      const g = item as Record<string, unknown>;
      const id = typeof g.id === 'string' && g.id.trim() ? g.id.trim() : null;
      const name = typeof g.name === 'string' && g.name.trim() ? g.name.trim() : null;
      if (!id || !name || seenGroupIds.has(id)) continue;
      seenGroupIds.add(id);
      groups.push({
        id,
        name,
        defaultAmount: sanitizePositiveWholePeso(g.defaultAmount),
        preferredDenoms: sanitizeDenomArray(g.preferredDenoms),
      });
    }
  }

  if (groups.length === 0) {
    groups.push({ id: 'grp-general', name: 'General' });
    seenGroupIds.add('grp-general');
  }

  const fallbackGroupId = groups[0].id;
  const recipients: Recipient[] = [];
  const seenRecipientIds = new Set<string>();

  for (const item of data.recipients) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const name = typeof r.name === 'string' && r.name.trim() ? r.name.trim() : null;
    const amountNum = Number(r.amount);
    if (!name || !Number.isFinite(amountNum) || amountNum < 0) continue;

    const rawId =
      typeof r.id === 'string' && r.id.trim()
        ? r.id.trim()
        : `rec-${recipients.length + 1}-${Date.now()}`;
    const id = seenRecipientIds.has(rawId) ? `${rawId}-${recipients.length}` : rawId;
    seenRecipientIds.add(id);

    const rawGroupId = typeof r.groupId === 'string' ? r.groupId.trim() : '';
    const groupId = seenGroupIds.has(rawGroupId) ? rawGroupId : fallbackGroupId;

    recipients.push({
      id,
      name,
      amount: Math.round(amountNum),
      groupId,
      preferredDenoms: sanitizeDenomArray(r.preferredDenoms),
      note: typeof r.note === 'string' && r.note.trim() ? r.note.trim() : undefined,
      isPacked: Boolean(r.isPacked),
    });
  }

  return {
    schemaVersion: 1,
    availableDenoms,
    groups,
    recipients,
    budgetCap: sanitizePositiveWholePeso(data.budgetCap),
    slipNote:
      typeof data.slipNote === 'string'
        ? data.slipNote
        : 'Request crisp/new bills if available.',
    updatedAt:
      typeof data.updatedAt === 'string' && data.updatedAt
        ? data.updatedAt
        : new Date().toISOString(),
  };
}

export function hasSavedPlannerData(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const validated = validatePlannerState(parsed);
    return Boolean(validated && validated.recipients.length > 0);
  } catch {
    return false;
  }
}

export function loadPlannerState(): PlannerState {
  if (typeof window === 'undefined') {
    return createSamplePlannerState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSamplePlannerState();
    }
    const parsed = JSON.parse(raw);
    const validated = validatePlannerState(parsed);
    return validated ?? createSamplePlannerState();
  } catch {
    return createSamplePlannerState();
  }
}

export function savePlannerState(state: PlannerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...state,
        updatedAt: new Date().toISOString(),
      }),
    );
  } catch {
    // Storage quota full or blocked in private browsing; fail silently without crashing UI.
  }
}

export function exportPlannerJson(state: PlannerState): string {
  return JSON.stringify(
    {
      ...state,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
    },
    null,
    2,
  );
}

export function getBackupFilename(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `aguinaldo-plan-${yyyy}-${mm}-${dd}.json`;
}
