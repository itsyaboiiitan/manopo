import React, { useRef, useState } from 'react';
import { AlertTriangle, Download, Upload, X } from 'lucide-react';
import { PlannerState } from '../types';
import { formatPeso } from '../utils/calculateBills';
import {
  exportPlannerJson,
  getBackupFilename,
  validatePlannerState,
} from '../utils/storage';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentState: PlannerState;
  onImportState: (next: PlannerState) => void;
  onExportComplete: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  currentState,
  onImportState,
  onExportComplete,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState('');
  const [pendingState, setPendingState] = useState<PlannerState | null>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const json = exportPlannerJson(currentState);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = getBackupFilename();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onExportComplete();
  };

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
            'This file does not look like a valid Aguinaldo planner backup.',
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center print-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-title"
      onClick={resetModalAndClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-hairline bg-sheet p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="backup-title" className="font-hero text-xl font-bold text-ink">
              Backup &amp; Restore
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Your data never leaves this device. Save a JSON copy to move lists
              between your phone and laptop.
            </p>
          </div>
          <button
            type="button"
            onClick={resetModalAndClose}
            aria-label="Close backup dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Export */}
          <div className="rounded-lg border border-hairline bg-paper/50 p-4">
            <h4 className="text-sm font-semibold text-ink">Export JSON</h4>
            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
              Saves {currentState.recipients.length} recipients,{' '}
              {currentState.groups.length} groups, bill rules, group defaults,
              optional budget cap, and packed checkmarks.
            </p>
            <button
              type="button"
              onClick={handleExport}
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-cta px-5 text-sm font-semibold text-cta-ink shadow-sm transition-colors hover:bg-cta-hover"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Backup File
            </button>
          </div>

          {/* Import */}
          <div className="rounded-xl border border-hairline bg-paper/50 p-4">
            <h4 className="text-sm font-semibold text-ink">Restore from JSON</h4>
            <p className="mt-0.5 text-xs text-ink-muted">
              Choose a previously exported `.json` backup file to preview and
              restore.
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
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-hairline-strong bg-sheet px-5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Choose JSON File
            </button>

            {importError && (
              <p
                className="mt-3 flex items-start gap-1.5 text-xs font-medium text-warn-text" role="alert"
              >
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{importError}</span>
              </p>
            )}

            {pendingState && (
              <div className="mt-3 rounded-lg border border-hairline-strong bg-sheet p-3">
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
