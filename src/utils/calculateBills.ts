import {
  CalculationResult,
  DenomTotal,
  Recipient,
  RecipientBreakdown,
  RecipientGroup,
  RuleSource,
} from '../types';

export function formatPeso(amount: number): string {
  return `₱${Math.round(amount).toLocaleString('en-PH')}`;
}

export function formatBillSummary(bills: Record<number, number>): string {
  const entries = Object.entries(bills)
    .map(([d, count]) => ({ denom: Number(d), count }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.denom - a.denom);

  if (entries.length === 0) return 'No bills assigned';
  return entries.map((e) => `${e.count}× ${formatPeso(e.denom)}`).join(' + ');
}

export function formatDenomList(denoms: number[]): string {
  return [...denoms]
    .sort((a, b) => b - a)
    .map((d) => formatPeso(d))
    .join(', ');
}

/**
 * Pure, constraint-aware greedy banknote splitter.
 * Rule resolution precedence: recipient override -> group lock -> global available denominations.
 * Always intersects locked preferences with globally enabled denominations so disabled bills
 * are never silently assigned.
 */
export function calculateBills(
  recipients: Recipient[],
  availableDenoms: number[],
  groups: RecipientGroup[] = [],
): CalculationResult {
  const cleanAvailable = Array.from(
    new Set(availableDenoms.filter((d) => Number.isFinite(d) && d > 0)),
  ).sort((a, b) => b - a);
  const availableSet = new Set(cleanAvailable);

  const groupMap = new Map<string, RecipientGroup>();
  for (const group of groups) {
    groupMap.set(group.id, group);
  }

  const globalBillCounts: Record<number, number> = {};
  const items: RecipientBreakdown[] = [];

  let grandTotal = 0;
  let targetTotal = 0;
  let totalUnallocated = 0;
  let totalBillCount = 0;
  let warningCount = 0;
  let packedCount = 0;

  for (const recipient of recipients) {
    const safeAmount = Math.max(0, Math.round(recipient.amount || 0));
    targetTotal += safeAmount;
    if (recipient.isPacked) {
      packedCount += 1;
    }

    const group = groupMap.get(recipient.groupId);
    const groupName = group?.name ?? 'Ungrouped';

    let ruleSource: RuleSource = 'global';
    let requestedLock: number[] | undefined;

    if (recipient.preferredDenoms && recipient.preferredDenoms.length > 0) {
      ruleSource = 'person';
      requestedLock = recipient.preferredDenoms;
    } else if (group?.preferredDenoms && group.preferredDenoms.length > 0) {
      ruleSource = 'group';
      requestedLock = group.preferredDenoms;
    }

    const effectiveDenoms = requestedLock
      ? Array.from(new Set(requestedLock.filter((d) => availableSet.has(d)))).sort(
          (a, b) => b - a,
        )
      : cleanAvailable;

    let conflictReason: string | undefined;
    if (safeAmount > 0 && effectiveDenoms.length === 0) {
      if (cleanAvailable.length === 0) {
        conflictReason = 'No bill denominations are currently enabled.';
      } else if (requestedLock && requestedLock.length > 0) {
        const label = ruleSource === 'person' ? 'Personal lock' : `Group "${groupName}" lock`;
        conflictReason = `${label} (${formatDenomList(requestedLock)}) is turned off in Bill Rules.`;
      }
    }

    const bills: Record<number, number> = {};
    let remaining = safeAmount;
    let billCount = 0;

    for (const denom of effectiveDenoms) {
      if (remaining < denom) continue;
      const count = Math.floor(remaining / denom);
      if (count > 0) {
        bills[denom] = count;
        remaining -= count * denom;
        billCount += count;
        globalBillCounts[denom] = (globalBillCounts[denom] ?? 0) + count;
      }
    }

    const allocatedTotal = safeAmount - remaining;
    grandTotal += allocatedTotal;
    totalUnallocated += remaining;
    totalBillCount += billCount;
    if (remaining > 0) {
      warningCount += 1;
    }

    items.push({
      recipient,
      groupName,
      bills,
      effectiveDenoms,
      ruleSource,
      allocatedTotal,
      remainder: remaining,
      billCount,
      conflictReason,
    });
  }

  const totalsByDenom: DenomTotal[] = Object.entries(globalBillCounts)
    .map(([d, count]) => {
      const denom = Number(d);
      return {
        denom,
        count,
        subtotal: denom * count,
      };
    })
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.denom - a.denom);

  return {
    items,
    totalsByDenom,
    grandTotal,
    targetTotal,
    totalUnallocated,
    totalBillCount,
    warningCount,
    packedCount,
  };
}

export function buildTellerSlipText(
  result: CalculationResult,
  slipNote: string,
): string {
  const dateStr = new Date().toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const lines: string[] = [
    'AGUINALDO BANK WITHDRAWAL SLIP',
    `Date: ${dateStr}`,
    `Envelopes: ${result.items.length} (${result.packedCount} packed)`,
    '--------------------------------',
  ];

  if (result.totalsByDenom.length === 0) {
    lines.push('No bills allocated yet.');
  } else {
    for (const row of result.totalsByDenom) {
      lines.push(
        `${String(row.count).padStart(3, ' ')} × ${formatPeso(row.denom).padEnd(6, ' ')} = ${formatPeso(row.subtotal)}`,
      );
    }
  }

  lines.push('--------------------------------');
  lines.push(`Total Pieces : ${result.totalBillCount} bills`);
  lines.push(`Cash to Draw : ${formatPeso(result.grandTotal)}`);

  if (result.totalUnallocated > 0) {
    lines.push(
      `⚠ Unallocated: ${formatPeso(result.totalUnallocated)} across ${result.warningCount} recipient(s)`,
    );
  }

  const trimmedNote = slipNote.trim();
  if (trimmedNote) {
    lines.push('');
    lines.push(`Teller Note: ${trimmedNote}`);
  }

  return lines.join('\n');
}
