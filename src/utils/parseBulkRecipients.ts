export interface ParsedBulkEntry {
  lineNumber: number;
  raw: string;
  name: string;
  amount: number;
}

export interface InvalidBulkLine {
  lineNumber: number;
  raw: string;
  reason: string;
}

export interface BulkParseResult {
  valid: ParsedBulkEntry[];
  invalid: InvalidBulkLine[];
  totalAmount: number;
}

// Supports formats like:
// - Juan 500
// - Maria, 300
// - Tito Boy - ₱1,000
// - Ate Ana: 500
// - Kuya Ben — P1,500
// - Ninong Leo = PHP 2,000
const BULK_LINE_PATTERN =
  /^(?<name>.+?)(?:\s*[,:\-–—=]\s*|\s+)(?:(?:₱|PHP|P)\s*)?(?<amount>\d[\d,]*(?:\.\d+)?)\s*$/i;

export function parseBulkRecipients(input: string): BulkParseResult {
  const valid: ParsedBulkEntry[] = [];
  const invalid: InvalidBulkLine[] = [];
  let totalAmount = 0;

  const lines = input.split(/\r?\n/);

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    const lineNumber = index + 1;
    const match = trimmed.match(BULK_LINE_PATTERN);

    if (!match || !match.groups) {
      invalid.push({
        lineNumber,
        raw: trimmed,
        reason: 'Expected "Name Amount" (e.g., Juan 500 or Maria, 300).',
      });
      return;
    }

    const name = match.groups.name
      .replace(/[,:\-–—=\s]+$/g, '')
      .trim();
    const cleanedAmountStr = match.groups.amount.replace(/[₱,\s]/g, '');
    const amount = Number(cleanedAmountStr);

    if (!name) {
      invalid.push({
        lineNumber,
        raw: trimmed,
        reason: 'Missing recipient name.',
      });
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      invalid.push({
        lineNumber,
        raw: trimmed,
        reason: 'Amount must be greater than ₱0.',
      });
      return;
    }

    if (!Number.isInteger(amount)) {
      invalid.push({
        lineNumber,
        raw: trimmed,
        reason: 'Use whole peso amounts without centavos.',
      });
      return;
    }

    valid.push({
      lineNumber,
      raw: trimmed,
      name,
      amount,
    });
    totalAmount += amount;
  });

  return { valid, invalid, totalAmount };
}
