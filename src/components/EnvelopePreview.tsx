import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, RotateCcw } from 'lucide-react';
import { RecipientBreakdown } from '../types';
import { formatBillSummary, formatPeso } from '../utils/calculateBills';

type PackingFilter = 'all' | 'unpacked' | 'packed' | 'warnings';

interface EnvelopePreviewProps {
  breakdowns: RecipientBreakdown[];
  packedCount: number;
  warningCount: number;
  onTogglePacked: (recipientId: string) => void;
  onResetPacked: () => void;
}

const PAGE_SIZE = 8;

export const EnvelopePreview: React.FC<EnvelopePreviewProps> = ({
  breakdowns,
  packedCount,
  warningCount,
  onTogglePacked,
  onResetPacked,
}) => {
  const [filter, setFilter] = useState<PackingFilter>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const totalCount = breakdowns.length;
  const unpackedCount = totalCount - packedCount;
  const progressPct =
    totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const visibleItems = useMemo(() => {
    switch (filter) {
      case 'unpacked':
        return breakdowns.filter((b) => !b.recipient.isPacked);
      case 'packed':
        return breakdowns.filter((b) => Boolean(b.recipient.isPacked));
      case 'warnings':
        return breakdowns.filter((b) => b.remainder > 0);
      default:
        return breakdowns;
    }
  }, [breakdowns, filter]);

  const displayedItems = useMemo(
    () => visibleItems.slice(0, visibleCount),
    [visibleItems, visibleCount],
  );
  const remainingCount = Math.max(0, visibleItems.length - visibleCount);

  return (
    <section
      id="envelopes-section"
      aria-labelledby="envelopes-heading"
      className="rounded-2xl border border-hairline bg-sheet"
    >
      <div className="px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="envelopes-heading"
            className="font-hero text-xl font-bold tracking-tight text-ink"
          >
            Pack Envelopes
          </h2>
          <p className="text-xs text-ink-muted tabular-nums">
            <span className="font-semibold text-ink">{packedCount}</span> of{' '}
            {totalCount} packed
            {warningCount > 0 && (
              <>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className="font-medium text-warn-text">
                  {warningCount} with remainder
                </span>
              </>
            )}
          </p>
        </div>
        <p className="mt-0.5 text-xs text-ink-muted">
          Check off each ampao as you slip in the exact bills.
        </p>

        {totalCount > 0 && (
          <div className="mt-3">
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-paper"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Envelope packing progress"
            >
              <div
                className={`h-full origin-left transition-transform duration-200 ${
                  progressPct === 100 ? 'bg-ok-text' : 'bg-accent'
                }`}
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
          </div>
        )}
      </div>

      {totalCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-hairline bg-paper/30 px-5 py-2.5 sm:px-6">
          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                { id: 'all', label: `All (${totalCount})` },
                { id: 'unpacked', label: `Unpacked (${unpackedCount})` },
                { id: 'packed', label: `Packed (${packedCount})` },
                ...(warningCount > 0
                  ? [{ id: 'warnings', label: `Warnings (${warningCount})` }]
                  : []),
              ] as { id: PackingFilter; label: string }[]
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? tab.id === 'warnings'
                        ? 'bg-warn-text text-warn-ink'
                        : 'bg-filter-bg text-filter-ink'
                      : 'text-ink-muted hover:bg-paper hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {packedCount > 0 && (
            <button
              type="button"
              onClick={onResetPacked}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-xs font-medium text-ink-muted hover:text-accent whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      )}

      {/* Checklist */}
      {totalCount === 0 ? (
        <div className="border-t border-hairline px-6 py-12 text-center">
          <p className="text-sm text-ink-muted">
            Add recipients in Step 1 to see each ampao bill breakdown and check
            them off as you pack.
          </p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm text-ink-muted">
            {filter === 'unpacked'
              ? 'All envelopes are packed.'
              : filter === 'packed'
                ? 'No envelopes checked off yet.'
                : 'No unallocated remainders to review.'}
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-2 text-xs font-medium text-accent underline underline-offset-2"
          >
            Show all envelopes
          </button>
        </div>
      ) : (
        <>
        <ul className="divide-y divide-hairline">
          {displayedItems.map((item) => {
            const { recipient } = item;
            const isPacked = Boolean(recipient.isPacked);
            const hasWarning = item.remainder > 0;
            return (
              <li
                key={recipient.id}
                className={`transition-colors ${
                  isPacked ? 'bg-ok-soft/35' : hasWarning ? 'bg-warn-soft/30' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onTogglePacked(recipient.id)}
                  aria-pressed={isPacked}
                  className="flex min-h-[64px] w-full items-start gap-3.5 px-5 py-3.5 text-left transition-colors hover:bg-paper/50 sm:px-6"
                >
                  <span
                    className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      isPacked
                        ? 'border-ok-text bg-ok-text text-ok-ink'
                        : 'border-hairline-strong bg-sheet text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span
                        className={`text-sm font-medium ${
                          isPacked
                            ? 'text-ink-muted line-through'
                            : 'text-ink'
                        }`}
                      >
                        {recipient.name}
                      </span>
                      <span className="font-mono text-sm font-semibold text-ink tabular-nums shrink-0">
                        {formatPeso(recipient.amount)}
                      </span>
                    </span>

                    <span className="mt-0.5 block font-mono text-xs text-ink-muted tabular-nums">
                      {formatBillSummary(item.bills)}
                    </span>

                    <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-subtle">
                      <span>{item.groupName}</span>
                      {isPacked && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-ok-text">Packed</span>
                        </>
                      )}
                      {hasWarning && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-medium text-warn-text">
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            {formatPeso(item.remainder)} unallocated
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {visibleItems.length > PAGE_SIZE && (
          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-hairline bg-paper/25 px-5 py-3.5 sm:px-6">
            {remainingCount > 0 && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-hairline-strong bg-sheet px-4 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent tabular-nums"
              >
                Load more ({remainingCount} remaining)
              </button>
            )}
            {visibleCount > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => setVisibleCount(PAGE_SIZE)}
                className="inline-flex min-h-[38px] items-center justify-center px-2 text-xs font-medium text-ink-muted underline underline-offset-4 transition-colors hover:text-accent"
              >
                Show less
              </button>
            )}
          </div>
        )}
        </>
      )}
    </section>
  );
};
