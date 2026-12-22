import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, X } from 'lucide-react';
import { Recipient, RecipientGroup } from '../types';
import { formatPeso } from '../utils/calculateBills';
import { parseBulkRecipients } from '../utils/parseBulkRecipients';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: RecipientGroup[];
  defaultGroupId: string;
  onImportRecipients: (entries: Omit<Recipient, 'id'>[]) => void;
}

const EXAMPLE_TEXT = `Juan 500
Maria, 300
Tito Boy - ₱1,000
Ate Ana: 500`;

const CLOSE_ANIM_MS = 220;

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
  groups,
  defaultGroupId,
  onImportRecipients,
}) => {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const [rawText, setRawText] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState(defaultGroupId);

  const effectiveGroupId = groups.some((g) => g.id === selectedGroupId)
    ? selectedGroupId
    : groups[0]?.id ?? '';

  const parsed = useMemo(() => parseBulkRecipients(rawText), [rawText]);

  useEffect(() => {
    if (isOpen) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setClosing(false);
      setRendered(true);
    } else if (rendered) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setRendered(false);
        setClosing(false);
      } else {
        setClosing(true);
        closeTimerRef.current = window.setTimeout(() => {
          setRendered(false);
          setClosing(false);
          closeTimerRef.current = null;
        }, CLOSE_ANIM_MS);
      }
    }
  }, [isOpen, rendered]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!rendered || closing) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRawText('');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rendered, closing, onClose]);

  if (!rendered) return null;

  const handleClose = () => {
    setRawText('');
    onClose();
  };

  const handleConfirm = () => {
    if (parsed.valid.length === 0) return;
    onImportRecipients(
      parsed.valid.map((entry) => ({
        name: entry.name,
        amount: entry.amount,
        groupId: effectiveGroupId,
        isPacked: false,
      })),
    );
    setRawText('');
    onClose();
  };

  const selectedGroupName =
    groups.find((g) => g.id === effectiveGroupId)?.name ?? 'General';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 backdrop-blur-[2px] sm:items-center print-hidden ${
        closing ? 'animate-modal-backdrop-out' : 'animate-modal-backdrop-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-import-title"
      onClick={handleClose}
    >
      <div
        className={`flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border border-hairline bg-sheet shadow-xl ${
          closing ? 'animate-modal-sheet-out' : 'animate-modal-sheet-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6">
          <div>
            <h3
              id="bulk-import-title"
              className="font-hero text-xl font-bold text-ink"
            >
              Bulk Import Recipients
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Paste one person and peso amount per line. Accepts spaces, commas,
              dashes, colons, and ₱ signs.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bulk import modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-paper hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
          <div>
            <label
              htmlFor="bulk-group-select"
              className="mb-1 block text-xs font-medium text-ink-muted"
            >
              Add batch to group
            </label>
            <select
              id="bulk-group-select"
              value={effectiveGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-hairline-strong bg-sheet px-3 text-sm text-ink"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                  {g.defaultAmount
                    ? ` (default ${formatPeso(g.defaultAmount)})`
                    : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label
                htmlFor="bulk-textarea"
                className="text-xs font-medium text-ink-muted"
              >
                Paste list
              </label>
              {!rawText.trim() && (
                <button
                  type="button"
                  onClick={() => setRawText(EXAMPLE_TEXT)}
                  className="text-xs font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
                >
                  Try example
                </button>
              )}
            </div>
            <textarea
              id="bulk-textarea"
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={EXAMPLE_TEXT}
              className="w-full rounded-lg border border-hairline-strong bg-paper/60 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-ink placeholder:text-ink-subtle focus:bg-sheet"
            />
          </div>

          {/* Live Preview */}
          {(parsed.valid.length > 0 || parsed.invalid.length > 0) && (
            <div className="space-y-3 border-t border-hairline pt-3">
              {parsed.valid.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-ok-text">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">
                      {parsed.valid.length} ready for {selectedGroupName} ·{' '}
                      {formatPeso(parsed.totalAmount)}
                    </span>
                  </p>
                  <ul className="mt-2 max-h-36 divide-y divide-hairline overflow-y-auto rounded-lg border border-hairline bg-paper/40 px-3 text-xs">
                    {parsed.valid.map((entry) => (
                      <li
                        key={`${entry.lineNumber}-${entry.name}`}
                        className="flex items-center justify-between gap-2 py-1.5"
                      >
                        <span className="truncate font-medium text-ink">
                          {entry.name}
                        </span>
                        <span className="font-mono text-ink tabular-nums shrink-0">
                          {formatPeso(entry.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {parsed.invalid.length > 0 && (
                <div className="rounded-lg border border-warn-border bg-warn-soft p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-warn-text">
                    <AlertTriangle
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">
                      {parsed.invalid.length}{' '}
                      {parsed.invalid.length === 1
                        ? 'line skipped'
                        : 'lines skipped'}
                    </span>
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-warn-text">
                    {parsed.invalid.map((bad) => (
                      <li key={`${bad.lineNumber}-${bad.raw}`}>
                        <span className="font-mono font-semibold">
                          Line {bad.lineNumber}:
                        </span>{' '}
                        <span className="underline decoration-dotted">
                          {bad.raw}
                        </span>{' '}
                        — {bad.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-hairline px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[42px] rounded-full border border-hairline-strong bg-sheet px-4 text-sm font-medium text-ink-muted hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={parsed.valid.length === 0}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-cta px-5 text-sm font-semibold text-cta-ink shadow-sm transition-colors hover:bg-cta-hover disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add {parsed.valid.length > 0 ? parsed.valid.length : ''} All
          </button>
        </div>
      </div>
    </div>
  );
};
