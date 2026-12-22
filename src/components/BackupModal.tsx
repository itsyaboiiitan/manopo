import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Upload, X } from 'lucide-react';
import { PlannerState } from '../types';
import { formatPeso } from '../utils/calculateBills';
import { validatePlannerState } from '../utils/storage';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportState: (next: PlannerState) => void;
}

const CLOSE_ANIM_MS = 220;

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  onImportState,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const [importError, setImportError] = useState('');
  const [pendingState, setPendingState] = useState<PlannerState | null>(null);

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
        setImportError('');
        setPendingState(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rendered, closing, onClose]);

  if (!rendered) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    setPendingState(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        const validated = validatePlannerState(parsed);
        if (!validated) {
          setImportError(
            'This file does not look like a valid ManoPo backup.',
          );
          return;
        }
        setPendingState(validated);
      } catch {
        setImportError('Could not read JSON file. Please check the file format.');
      }
    };
    reader.onerror = () => {
      setImportError('Failed to open the selected file.');
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (!pendingState) return;
    onImportState(pendingState);
    setPendingState(null);
    setImportError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClose();
  };

  const resetModalAndClose = () => {
    setImportError('');
    setPendingState(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClose();
  };

  const pendingTotal = pendingState
    ? pendingState.recipients.reduce((sum, r) => sum + r.amount, 0)
    : 0;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 backdrop-blur-[2px] sm:items-center print-hidden ${
        closing ? 'animate-modal-backdrop-out' : 'animate-modal-backdrop-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-title"
      onClick={resetModalAndClose}
    >
      <div
        className={`w-full max-w-md rounded-2xl border border-hairline bg-sheet p-6 shadow-xl ${
          closing ? 'animate-modal-sheet-out' : 'animate-modal-sheet-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="backup-title" className="font-hero text-xl font-bold text-ink">
              Restore Backup
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Upload a saved ManoPo <code className="font-mono">.json</code>{' '}
              backup file to restore your recipients, groups, and bill settings
              on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={resetModalAndClose}
            aria-label="Close restore backup dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-paper hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <div className="rounded-xl border border-hairline bg-paper/50 p-4">
            <h4 className="text-sm font-semibold text-ink">
              Choose a backup file
            </h4>
            <p className="mt-0.5 text-xs text-ink-muted">
              To save a new JSON backup, open Step 4 (Bank Slip) and use{' '}
              <strong className="font-semibold text-ink">Download</strong>.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
              id="backup-file-input"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-cta px-5 text-sm font-semibold text-cta-ink shadow-sm transition-colors hover:bg-cta-hover"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Choose JSON File
            </button>

            {importError && (
              <p
                className="mt-3 flex items-start gap-1.5 text-xs font-medium text-warn-text"
                role="alert"
              >
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{importError}</span>
              </p>
            )}

            {pendingState && (
              <div className="mt-3.5 rounded-xl border border-hairline-strong bg-sheet p-3.5">
                <p className="text-xs font-semibold text-ink">
                  Ready to restore backup:
                </p>
                <p className="mt-1 text-xs text-ink-muted tabular-nums">
                  {pendingState.recipients.length} recipients ·{' '}
                  {pendingState.groups.length} groups · Target{' '}
                  <span className="font-mono font-semibold text-ink">
                    {formatPeso(pendingTotal)}
                  </span>
                  {pendingState.budgetCap ? (
                    <>
                      {' '}
                      · Cap{' '}
                      <span className="font-mono font-semibold text-ink">
                        {formatPeso(pendingState.budgetCap)}
                      </span>
                    </>
                  ) : null}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={confirmImport}
                    className="min-h-[40px] flex-1 rounded-full bg-cta px-4 text-xs font-semibold text-cta-ink hover:bg-cta-hover"
                  >
                    Replace Current Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingState(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="min-h-[40px] rounded-full border border-hairline-strong px-4 text-xs font-medium text-ink-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
