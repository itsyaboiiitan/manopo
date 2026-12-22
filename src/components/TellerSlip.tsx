import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCopy,
  Download,
  FileCode2,
  FileJson,
  Info,
  Printer,
  X,
} from 'lucide-react';
import { CalculationResult } from '../types';
import {
  buildTellerSlipText,
  formatBillSummary,
  formatPeso,
} from '../utils/calculateBills';

interface TellerSlipProps {
  result: CalculationResult;
  budgetCap?: number;
  onBudgetCapChange: (cap?: number) => void;
  slipNote: string;
  onSlipNoteChange: (note: string) => void;
  includePackingInPrint: boolean;
  onIncludePackingInPrintChange: (checked: boolean) => void;
  onCopySuccess: () => void;
  onCopyError: () => void;
  onExportJson: () => void;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPrintableSlipHtml(
  result: CalculationResult,
  slipNote: string,
  includePackingInPrint: boolean,
  todayFormatted: string,
): string {
  const denomRows = result.totalsByDenom
    .map(
      (row) => `
      <tr>
        <td class="bold">${escapeHtml(formatPeso(row.denom))}</td>
        <td class="right mono">${row.count} pcs</td>
        <td class="right mono">${escapeHtml(formatPeso(row.subtotal))}</td>
      </tr>`,
    )
    .join('');

  const unallocatedBlock =
    result.totalUnallocated > 0
      ? `<p class="notice"><strong>Note:</strong> ${escapeHtml(
          formatPeso(result.totalUnallocated),
        )} remains unallocated across ${result.warningCount} ${
          result.warningCount === 1 ? 'recipient' : 'recipients'
        }. Target budget: ${escapeHtml(formatPeso(result.targetTotal))}.</p>`
      : '';

  const tellerNoteBlock = slipNote.trim()
    ? `<p class="note"><strong>Teller Request:</strong> ${escapeHtml(
        slipNote.trim(),
      )}</p>`
    : '';

  const packingRows = result.items
    .map(
      (item) => `
      <tr>
        <td class="mono">${item.recipient.isPacked ? '[✓]' : '[ ]'}</td>
        <td class="bold">${escapeHtml(item.recipient.name)}</td>
        <td>${escapeHtml(item.groupName)}</td>
        <td class="mono">${escapeHtml(formatBillSummary(item.bills))}${
          item.remainder > 0
            ? ` (${escapeHtml(formatPeso(item.remainder))} unallocated)`
            : ''
        }</td>
        <td class="right mono">${escapeHtml(formatPeso(item.recipient.amount))}</td>
      </tr>`,
    )
    .join('');

  const packingBlock =
    includePackingInPrint && result.items.length > 0
      ? `
      <section class="packing">
        <h2>Envelope Packing Checklist (${result.items.length})</h2>
        <table class="small-table">
          <thead>
            <tr>
              <th style="width: 44px;">Done</th>
              <th>Recipient</th>
              <th>Group</th>
              <th>Bills</th>
              <th class="right">Amount</th>
            </tr>
          </thead>
          <tbody>${packingRows}</tbody>
        </table>
      </section>`
      : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ManoPo Bank Withdrawal Slip</title>
  <style>
    @page { size: portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #000;
      background: #fff;
      line-height: 1.45;
    }
    .sheet {
      max-width: 720px;
      margin: 0 auto;
      border: 1.5px solid #000;
      padding: 24px;
    }
    .toolbar {
      max-width: 720px;
      margin: 0 auto 14px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .toolbar button {
      border: 1px solid #000;
      background: #000;
      color: #fff;
      padding: 8px 16px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    header {
      border-bottom: 2px solid #000;
      padding-bottom: 12px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      flex-wrap: wrap;
    }
    h1 { margin: 0; font-size: 20px; letter-spacing: -0.01em; }
    .date { font-size: 12px; }
    .meta { margin: 6px 0 0; font-size: 12px; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
      font-size: 14px;
    }
    th {
      text-align: left;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 8px 0;
      border-bottom: 1px solid #000;
    }
    td {
      padding: 9px 0;
      border-bottom: 1px solid #ccc;
    }
    tfoot td {
      border-bottom: none;
      border-top: 2px solid #000;
      padding-top: 12px;
      font-weight: 700;
    }
    .right { text-align: right; }
    .bold { font-weight: 600; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    .grand { font-size: 18px; }
    .notice {
      margin-top: 16px;
      border: 1px solid #000;
      padding: 10px 12px;
      font-size: 12px;
    }
    .note { margin-top: 14px; font-size: 12px; }
    .packing {
      margin-top: 28px;
      border-top: 1px solid #000;
      padding-top: 14px;
    }
    .packing h2 {
      margin: 0 0 8px;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .small-table { font-size: 12px; margin-top: 8px; }
    .small-table td, .small-table th { padding: 6px 4px; }
    @media print {
      body { padding: 0; }
      .toolbar { display: none !important; }
      .sheet { border: 1px solid #000; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button type="button" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <header>
      <div>
        <h1>ManoPo Bank Withdrawal Breakdown</h1>
        <p class="meta">Total Envelopes: ${result.items.length} &middot; Total Bills: ${result.totalBillCount} pcs</p>
      </div>
      <span class="date">${escapeHtml(todayFormatted)}</span>
    </header>
    <table>
      <thead>
        <tr>
          <th>Denomination</th>
          <th class="right">Quantity</th>
          <th class="right">Subtotal</th>
        </tr>
      </thead>
      <tbody>${denomRows}</tbody>
      <tfoot>
        <tr>
          <td>TOTAL TO WITHDRAW</td>
          <td class="right mono">${result.totalBillCount} pcs</td>
          <td class="right mono grand">${escapeHtml(formatPeso(result.grandTotal))}</td>
        </tr>
      </tfoot>
    </table>
    ${unallocatedBlock}
    ${tellerNoteBlock}
    ${packingBlock}
  </div>
</body>
</html>`;
}

export const TellerSlip: React.FC<TellerSlipProps> = ({
  result,
  budgetCap,
  onBudgetCapChange,
  slipNote,
  onSlipNoteChange,
  includePackingInPrint,
  onIncludePackingInPrintChange,
  onCopySuccess,
  onCopyError,
  onExportJson,
}) => {
  const [copied, setCopied] = useState(false);
  const [printBlocked, setPrintBlocked] = useState(false);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [dropdownRendered, setDropdownRendered] = useState(false);
  const [dropdownClosing, setDropdownClosing] = useState(false);
  const dropdownTimerRef = useRef<number | null>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const printTimerRef = useRef<number | null>(null);
  const beforePrintCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (isDownloadOpen) {
      if (dropdownTimerRef.current !== null) {
        window.clearTimeout(dropdownTimerRef.current);
        dropdownTimerRef.current = null;
      }
      setDropdownClosing(false);
      setDropdownRendered(true);
    } else if (dropdownRendered) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setDropdownRendered(false);
        setDropdownClosing(false);
      } else {
        setDropdownClosing(true);
        dropdownTimerRef.current = window.setTimeout(() => {
          setDropdownRendered(false);
          setDropdownClosing(false);
          dropdownTimerRef.current = null;
        }, 200);
      }
    }
  }, [isDownloadOpen, dropdownRendered]);

  useEffect(() => {
    return () => {
      if (dropdownTimerRef.current !== null) {
        window.clearTimeout(dropdownTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isDownloadOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(e.target as Node)
      ) {
        setIsDownloadOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDownloadOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDownloadOpen]);

  useEffect(() => {
    return () => {
      if (printTimerRef.current !== null) {
        window.clearTimeout(printTimerRef.current);
      }
      if (beforePrintCleanupRef.current) {
        beforePrintCleanupRef.current();
      }
    };
  }, []);

  const hasBudgetCap = typeof budgetCap === 'number' && budgetCap > 0;
  const budgetDiff = hasBudgetCap ? budgetCap - result.targetTotal : 0;
  const isOverBudget = hasBudgetCap && budgetDiff < 0;
  const budgetPct = hasBudgetCap
    ? Math.min(100, Math.round((result.targetTotal / budgetCap) * 100))
    : 0;
  const isNearBudget = hasBudgetCap && !isOverBudget && budgetPct >= 85;

  const todayFormatted = new Date().toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleBudgetInputChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, '');
    if (!cleaned) {
      onBudgetCapChange(undefined);
      return;
    }
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed) && parsed > 0) {
      onBudgetCapChange(Math.round(parsed));
    } else {
      onBudgetCapChange(undefined);
    }
  };

  const handleCopy = async () => {
    const text = buildTellerSlipText(result, slipNote);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopySuccess();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', 'true');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
        onCopySuccess();
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        onCopyError();
      }
    }
  };

  const handlePrint = () => {
    if (result.items.length === 0) return;

    if (printTimerRef.current !== null) {
      window.clearTimeout(printTimerRef.current);
      printTimerRef.current = null;
    }
    if (beforePrintCleanupRef.current) {
      beforePrintCleanupRef.current();
      beforePrintCleanupRef.current = null;
    }

    setPrintBlocked(false);
    let didTriggerPrint = false;

    const handleBeforePrint = () => {
      didTriggerPrint = true;
      setPrintBlocked(false);
      if (printTimerRef.current !== null) {
        window.clearTimeout(printTimerRef.current);
        printTimerRef.current = null;
      }
      window.removeEventListener('beforeprint', handleBeforePrint);
      beforePrintCleanupRef.current = null;
    };

    window.addEventListener('beforeprint', handleBeforePrint, { once: true });
    beforePrintCleanupRef.current = () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
    };

    // Detect silent blocking inside sandboxed preview iframes without throwing.
    printTimerRef.current = window.setTimeout(() => {
      if (!didTriggerPrint) {
        setPrintBlocked(true);
      }
      window.removeEventListener('beforeprint', handleBeforePrint);
      beforePrintCleanupRef.current = null;
      printTimerRef.current = null;
    }, 650);

    try {
      window.print();
    } catch {
      didTriggerPrint = false;
      setPrintBlocked(true);
      if (printTimerRef.current !== null) {
        window.clearTimeout(printTimerRef.current);
        printTimerRef.current = null;
      }
      window.removeEventListener('beforeprint', handleBeforePrint);
      beforePrintCleanupRef.current = null;
    }
  };

  const handleDownloadHtml = () => {
    if (result.items.length === 0) return;
    const html = buildPrintableSlipHtml(
      result,
      slipNote,
      includePackingInPrint,
      todayFormatted,
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'manopo-withdrawal-slip.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <section
        id="slip-section"
        aria-labelledby="slip-heading"
        className="scroll-mt-20 rounded-2xl border border-hairline bg-sheet print-hidden"
      >
        <div className="border-b border-hairline px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="slip-heading"
              className="font-hero text-xl font-bold tracking-tight text-ink"
            >
              Bank Withdrawal Slip
            </h2>
            <span className="text-xs text-ink-muted">{todayFormatted}</span>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            Ready to copy, print, or download as a clean black-and-white slip.
          </p>
        </div>

        {/* Unallocated Remainder Banner */}
        {result.totalUnallocated > 0 && (
          <div className="border-b border-warn-border bg-warn-soft px-5 py-3 sm:px-6">
            <div className="flex items-start gap-2.5 text-xs text-warn-text">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                <strong className="font-semibold font-mono tabular-nums">
                  {formatPeso(result.totalUnallocated)}
                </strong>{' '}
                could not be allocated across{' '}
                <strong className="font-semibold tabular-nums">
                  {result.warningCount}
                </strong>{' '}
                {result.warningCount === 1 ? 'recipient' : 'recipients'}. Adjust
                bill rules or gift amounts to match your target budget of{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {formatPeso(result.targetTotal)}
                </span>
                .
              </p>
            </div>
          </div>
        )}

        {/* Denomination Table */}
        <div className="px-5 py-4 sm:px-6">
          {result.totalsByDenom.length === 0 ? (
            <div className="py-6 text-center text-sm text-ink-muted">
              Add recipients and enable at least one bill denomination to build
              your withdrawal slip.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-hairline text-left text-xs font-medium text-ink-muted">
                    <th className="pb-2.5 font-medium">Denomination</th>
                    <th className="pb-2.5 text-right font-medium">Pieces</th>
                    <th className="pb-2.5 text-right font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline font-mono tabular-nums">
                  {result.totalsByDenom.map((row) => (
                    <tr key={row.denom}>
                      <td className="py-3 font-semibold text-ink">
                        {formatPeso(row.denom)}
                      </td>
                      <td className="py-3 text-right text-ink-muted">
                        × {row.count}
                      </td>
                      <td className="py-3 text-right font-medium text-ink">
                        {formatPeso(row.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-hairline-strong">
                    <td className="pt-3.5 text-xs font-medium text-ink-muted">
                      Total Bills
                    </td>
                    <td className="pt-3.5 text-right font-mono text-sm font-semibold text-ink tabular-nums">
                      {result.totalBillCount}
                    </td>
                    <td className="pt-3.5 text-right font-mono text-xs text-ink-muted">
                      pcs
                    </td>
                  </tr>
                  <tr>
                    <td
                      colSpan={2}
                      className="pt-2 text-sm font-semibold text-ink"
                    >
                      Cash to Withdraw
                    </td>
                    <td className="pt-2 text-right font-mono text-xl font-bold text-accent tabular-nums">
                      {formatPeso(result.grandTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          {result.totalUnallocated === 0 && result.items.length > 0 && (
            <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-ok-text">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Exact match with target gift budget.</span>
            </div>
          )}

          {/* Optional Target Budget Cap Bar (interactive, screen-only) */}
          <div className="mt-4 border-t border-hairline pt-4">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="budget-cap-input"
                className="text-xs font-medium text-ink-muted whitespace-nowrap shrink-0"
              >
                Target budget (optional)
              </label>
              <div className="relative flex w-36 items-center">
                <span
                  className="pointer-events-none absolute left-2.5 font-mono text-xs text-ink-subtle"
                  aria-hidden="true"
                >
                  ₱
                </span>
                <input
                  id="budget-cap-input"
                  type="text"
                  inputMode="numeric"
                  value={hasBudgetCap ? String(budgetCap) : ''}
                  onChange={(e) => handleBudgetInputChange(e.target.value)}
                  placeholder="e.g. 10000"
                  className={`min-h-[38px] w-full rounded-lg border border-hairline-strong bg-paper/60 pl-6 font-mono text-xs text-ink tabular-nums placeholder:text-ink-subtle focus:bg-sheet ${
                    hasBudgetCap ? 'pr-7' : 'pr-2.5'
                  }`}
                />
                {hasBudgetCap && (
                  <button
                    type="button"
                    onClick={() => onBudgetCapChange(undefined)}
                    aria-label="Clear target budget"
                    className="absolute right-1 inline-flex h-6 w-6 items-center justify-center rounded text-ink-subtle hover:bg-sheet hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {hasBudgetCap && (
              <div className="mt-2.5">
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-paper"
                  role="progressbar"
                  aria-valuenow={budgetPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Requested cash versus target budget"
                >
                  <div
                    className={`h-full origin-left transition-transform duration-200 ${
                      isOverBudget
                        ? 'bg-warn-text'
                        : isNearBudget
                          ? 'bg-accent'
                          : 'bg-ok-text'
                    }`}
                    style={{ transform: `scaleX(${budgetPct / 100})` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      isOverBudget
                        ? 'text-warn-text'
                        : isNearBudget
                          ? 'text-accent'
                          : 'text-ok-text'
                    }`}
                  >
                    {isOverBudget && (
                      <AlertTriangle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="tabular-nums">
                      {isOverBudget
                        ? `${formatPeso(Math.abs(budgetDiff))} over budget`
                        : budgetDiff === 0
                          ? 'Right on budget'
                          : `${formatPeso(budgetDiff)} left under budget`}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-ink-subtle tabular-nums whitespace-nowrap shrink-0">
                    {formatPeso(result.targetTotal)} / {formatPeso(budgetCap)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Teller note input */}
          <div className="mt-4 border-t border-hairline pt-4">
            <label
              htmlFor="teller-note"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Optional teller request note
            </label>
            <textarea
              id="teller-note"
              rows={2}
              value={slipNote}
              onChange={(e) => onSlipNoteChange(e.target.value)}
              placeholder="e.g., Request crisp/new bills if available."
              className="w-full resize-none rounded-lg border border-hairline-strong bg-paper/60 px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:bg-sheet"
            />
          </div>

          {/* Print checkbox */}
          <label className="mt-3 flex min-h-[40px] items-center gap-2.5 text-xs text-ink-muted select-none">
            <input
              type="checkbox"
              checked={includePackingInPrint}
              onChange={(e) => onIncludePackingInPrintChange(e.target.checked)}
              className="h-4 w-4 rounded border-hairline-strong accent-accent"
            />
            <span>Include envelope packing checklist when printing</span>
          </label>

          {/* Actions: Copy, Download (.html fallback), and primary Crimson Print Slip */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={handleCopy}
              disabled={result.items.length === 0}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-hairline-strong bg-sheet px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-ok-text" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
                  Copy Text
                </>
              )}
            </button>

            <div ref={downloadMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsDownloadOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={isDownloadOpen}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-hairline-strong bg-sheet px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    isDownloadOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {dropdownRendered && (
                <div
                  role="menu"
                  aria-label="Download options"
                  className={`absolute bottom-full left-0 right-0 z-30 mb-2 overflow-hidden rounded-xl border border-hairline-strong bg-sheet p-1.5 shadow-xl sm:left-1/2 sm:right-auto sm:w-64 sm:-translate-x-1/2 print-hidden ${
                    dropdownClosing
                      ? 'animate-dropdown-out pointer-events-none'
                      : 'animate-dropdown-in'
                  }`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    disabled={result.items.length === 0}
                    onClick={() => {
                      handleDownloadHtml();
                      setIsDownloadOpen(false);
                    }}
                    className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <FileCode2
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-ink">
                        Download as .html
                      </span>
                      <span className="block text-[11px] text-ink-muted">
                        Printable black-and-white slip
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onExportJson();
                      setIsDownloadOpen(false);
                    }}
                    className="mt-0.5 flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-paper"
                  >
                    <FileJson
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-ink">
                        Download as .json
                      </span>
                      <span className="block text-[11px] text-ink-muted">
                        Full ManoPo backup plan
                      </span>
                    </span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handlePrint}
              disabled={result.items.length === 0}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-cta px-5 text-sm font-semibold text-cta-ink shadow-sm transition-colors hover:bg-cta-hover disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Slip
            </button>
          </div>

          {/* Calm inline notice if sandboxed iframe blocks window.print() */}
          {printBlocked && (
            <div
              role="status"
              className="mt-3 flex items-start justify-between gap-2.5 rounded-xl border border-accent-border bg-accent-soft px-3.5 py-2.5 text-xs text-ink"
            >
              <div className="flex items-start gap-2">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  Direct printing may be blocked in this preview window. Tap{' '}
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="font-semibold text-accent underline underline-offset-2"
                  >
                    Download (.html)
                  </button>{' '}
                  and open the file in a browser tab to print or save as PDF.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPrintBlocked(false)}
                aria-label="Dismiss print notice"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-ink-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Dedicated clean printable withdrawal slip */}
      <div className="print-only print-slip">
        <div className="p-6 text-black">
          <div className="border-b-2 border-black pb-3">
            <div className="flex items-baseline justify-between">
              <h1 className="text-xl font-bold tracking-tight">
                ManoPo Bank Withdrawal Breakdown
              </h1>
              <span className="text-xs">{todayFormatted}</span>
            </div>
            <p className="mt-1 text-xs">
              Total Envelopes: {result.items.length} · Total Bills:{' '}
              {result.totalBillCount} pcs
            </p>
          </div>

          <table className="mt-4 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-black text-left text-xs font-semibold uppercase tracking-wide">
                <th className="py-2">Denomination</th>
                <th className="py-2 text-right">Quantity</th>
                <th className="py-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {result.totalsByDenom.map((row) => (
                <tr key={row.denom} className="border-b border-neutral-300">
                  <td className="py-2.5 font-semibold">
                    {formatPeso(row.denom)}
                  </td>
                  <td className="py-2.5 text-right">{row.count} pcs</td>
                  <td className="py-2.5 text-right">
                    {formatPeso(row.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-black">
                <td className="pt-3 font-semibold">TOTAL TO WITHDRAW</td>
                <td className="pt-3 text-right font-mono font-semibold tabular-nums">
                  {result.totalBillCount} pcs
                </td>
                <td className="pt-3 text-right font-mono text-lg font-bold tabular-nums">
                  {formatPeso(result.grandTotal)}
                </td>
              </tr>
            </tfoot>
          </table>

          {result.totalUnallocated > 0 && (
            <p className="mt-4 border border-black p-2.5 text-xs font-medium">
              Note: {formatPeso(result.totalUnallocated)} remains unallocated
              across {result.warningCount} recipient(s). Target budget:{' '}
              {formatPeso(result.targetTotal)}.
            </p>
          )}

          {slipNote.trim() && (
            <p className="mt-4 text-xs">
              <strong>Teller Request:</strong> {slipNote.trim()}
            </p>
          )}

          {includePackingInPrint && result.items.length > 0 && (
            <div className="mt-8 border-t border-black pt-4">
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Envelope Packing Checklist ({result.items.length})
              </h2>
              <table className="mt-2.5 w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-neutral-400 text-left">
                    <th className="w-8 py-1.5">Done</th>
                    <th className="py-1.5">Recipient</th>
                    <th className="py-1.5">Group</th>
                    <th className="py-1.5">Bills</th>
                    <th className="py-1.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((item) => (
                    <tr
                      key={item.recipient.id}
                      className="border-b border-neutral-200"
                    >
                      <td className="py-1.5 font-mono">
                        {item.recipient.isPacked ? '[✓]' : '[ ]'}
                      </td>
                      <td className="py-1.5 font-medium">
                        {item.recipient.name}
                      </td>
                      <td className="py-1.5">{item.groupName}</td>
                      <td className="py-1.5 font-mono tabular-nums">
                        {formatBillSummary(item.bills)}
                        {item.remainder > 0
                          ? ` (${formatPeso(item.remainder)} unallocated)`
                          : ''}
                      </td>
                      <td className="py-1.5 text-right font-mono tabular-nums">
                        {formatPeso(item.recipient.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
