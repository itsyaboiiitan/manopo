import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Home,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { BrandMark } from './components/BrandMark';
import { DenomRules } from './components/DenomRules';
import { EnvelopePreview } from './components/EnvelopePreview';
import { HomeHero } from './components/HomeHero';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RecipientList } from './components/RecipientList';
import { SplashIntro } from './components/SplashIntro';
import { TellerSlip } from './components/TellerSlip';
import {
  createEmptyPlannerState,
  createSamplePlannerState,
} from './data/sampleData';
import { useTheme } from './hooks/useTheme';
import { PlannerState, Recipient } from './types';
import { calculateBills, formatPeso } from './utils/calculateBills';
import {
  exportPlannerJson,
  getBackupFilename,
  hasSavedPlannerData,
  loadPlannerState,
  savePlannerState,
} from './utils/storage';

type WizardStep = 1 | 2 | 3 | 4;
type AppView = 'home' | WizardStep;

interface ToastState {
  message: string;
  tone: 'neutral' | 'error' | 'success';
  undoAction?: () => void;
}

const WIZARD_STEPS: { id: WizardStep; label: string; shortLabel: string }[] = [
  { id: 1, label: 'Recipients', shortLabel: 'Recipients' },
  { id: 2, label: 'Group Rules', shortLabel: 'Groups' },
  { id: 3, label: 'Pack Envelopes', shortLabel: 'Pack' },
  { id: 4, label: 'Bank Slip', shortLabel: 'Slip' },
];

const ALL_STEPS: WizardStep[] = [1, 2, 3, 4];

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [hasSavedList, setHasSavedList] = useState<boolean>(() =>
    hasSavedPlannerData(),
  );
  const [state, setState] = useState<PlannerState>(() => loadPlannerState());
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [visitedSteps, setVisitedSteps] = useState<Set<WizardStep>>(
    () => new Set<WizardStep>([1]),
  );
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isExitingHome, setIsExitingHome] = useState(false);
  const [isExitingWizard, setIsExitingWizard] = useState(false);
  const [isExitingStep, setIsExitingStep] = useState(false);
  const [confirmStartFresh, setConfirmStartFresh] = useState(false);
  const [startFreshClosing, setStartFreshClosing] = useState(false);
  const [includePackingInPrint, setIncludePackingInPrint] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const startFreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    savePlannerState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (startFreshTimerRef.current !== null) {
        window.clearTimeout(startFreshTimerRef.current);
      }
    };
  }, []);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const showToast = (
    message: string,
    tone: ToastState['tone'] = 'neutral',
    undoAction?: () => void,
    durationMs = 3400,
  ) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, tone, undoAction });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, durationMs);
  };

  const closeStartFreshModal = (afterClose?: () => void) => {
    if (startFreshTimerRef.current !== null) {
      window.clearTimeout(startFreshTimerRef.current);
      startFreshTimerRef.current = null;
    }
    if (prefersReducedMotion()) {
      setConfirmStartFresh(false);
      setStartFreshClosing(false);
      afterClose?.();
      return;
    }
    setStartFreshClosing(true);
    startFreshTimerRef.current = window.setTimeout(() => {
      setConfirmStartFresh(false);
      setStartFreshClosing(false);
      startFreshTimerRef.current = null;
      afterClose?.();
    }, 220);
  };

  useEffect(() => {
    if (!confirmStartFresh || startFreshClosing) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeStartFreshModal();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [confirmStartFresh, startFreshClosing]);

  const commitViewChange = (target: AppView, unlockAll = false) => {
    setCurrentView(target);
    if (unlockAll) {
      setVisitedSteps(new Set<WizardStep>(ALL_STEPS));
    } else if (target !== 'home') {
      setVisitedSteps((prev) => {
        if (prev.has(target)) return prev;
        const next = new Set(prev);
        next.add(target);
        return next;
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToView = (target: AppView, unlockAll = false) => {
    if (target === currentView) return;
    if (transitionTimerRef.current !== null) return;

    if (prefersReducedMotion()) {
      commitViewChange(target, unlockAll);
      return;
    }

    // Home -> Wizard swipe-up outro
    if (currentView === 'home' && target !== 'home') {
      setIsExitingHome(true);
      transitionTimerRef.current = window.setTimeout(() => {
        setIsExitingHome(false);
        transitionTimerRef.current = null;
        commitViewChange(target, unlockAll);
      }, 240);
      return;
    }

    // Wizard -> Home gentle exit
    if (currentView !== 'home' && target === 'home') {
      setIsExitingWizard(true);
      transitionTimerRef.current = window.setTimeout(() => {
        setIsExitingWizard(false);
        transitionTimerRef.current = null;
        commitViewChange(target, unlockAll);
      }, 220);
      return;
    }

    // Step -> Step swipe outro
    setIsExitingStep(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsExitingStep(false);
      transitionTimerRef.current = null;
      commitViewChange(target, unlockAll);
    }, 200);
  };

  const handleStartFresh = () => {
    const startAction = () => {
      setState(createEmptyPlannerState());
      setHasSavedList(false);
      setVisitedSteps(new Set<WizardStep>([1]));
      goToView(1);
    };
    if (confirmStartFresh) {
      closeStartFreshModal(startAction);
    } else {
      startAction();
    }
  };

  const handleStartPlanningClick = () => {
    if (state.recipients.length > 0) {
      setStartFreshClosing(false);
      setConfirmStartFresh(true);
      return;
    }
    handleStartFresh();
  };

  const handleExportJson = () => {
    const json = exportPlannerJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = getBackupFilename();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('JSON backup downloaded to your device.', 'success');
  };

  const result = useMemo(
    () => calculateBills(state.recipients, state.availableDenoms, state.groups),
    [state.recipients, state.availableDenoms, state.groups],
  );

  const recipientCountsByGroup = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of state.recipients) {
      counts[r.groupId] = (counts[r.groupId] ?? 0) + 1;
    }
    return counts;
  }, [state.recipients]);

  const handleToggleDenom = (denom: number) => {
    setState((prev) => {
      const exists = prev.availableDenoms.includes(denom);
      const next = exists
        ? prev.availableDenoms.filter((d) => d !== denom)
        : [...prev.availableDenoms, denom].sort((a, b) => b - a);
      return {
        ...prev,
        availableDenoms: next,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleAddGroup = (name: string) => {
    setState((prev) => ({
      ...prev,
      groups: [...prev.groups, { id: makeId('grp'), name }],
      updatedAt: new Date().toISOString(),
    }));
    showToast(`Added group "${name}".`, 'success');
  };

  const handleRenameGroup = (groupId: string, name: string) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => (g.id === groupId ? { ...g, name } : g)),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleDeleteGroup = (groupId: string) => {
    setState((prev) => {
      if (prev.groups.length <= 1) return prev;
      const remaining = prev.groups.filter((g) => g.id !== groupId);
      const fallbackId = remaining[0].id;
      return {
        ...prev,
        groups: remaining,
        recipients: prev.recipients.map((r) =>
          r.groupId === groupId ? { ...r, groupId: fallbackId } : r,
        ),
        updatedAt: new Date().toISOString(),
      };
    });
    showToast('Group removed. Recipients were reassigned.', 'neutral');
  };

  const handleUpdateGroupLock = (
    groupId: string,
    preferredDenoms?: number[],
  ) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId ? { ...g, preferredDenoms } : g,
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateGroupDefaultAmount = (
    groupId: string,
    defaultAmount?: number,
  ) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId ? { ...g, defaultAmount } : g,
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleApplyGroupAmountToAll = (groupId: string, amount: number) => {
    const previousRecipients = state.recipients;
    const targetGroup = state.groups.find((g) => g.id === groupId);
    const affectedCount = previousRecipients.filter(
      (r) => r.groupId === groupId,
    ).length;
    if (affectedCount === 0) return;

    setState((prev) => ({
      ...prev,
      recipients: prev.recipients.map((r) =>
        r.groupId === groupId ? { ...r, amount } : r,
      ),
      updatedAt: new Date().toISOString(),
    }));

    showToast(
      `Set ${formatPeso(amount)} for ${affectedCount} ${
        affectedCount === 1 ? 'person' : 'people'
      } in ${targetGroup?.name ?? 'group'}.`,
      'success',
      () => {
        setState((prev) => ({
          ...prev,
          recipients: previousRecipients,
          updatedAt: new Date().toISOString(),
        }));
        setToast(null);
      },
      5000,
    );
  };

  const handleBudgetCapChange = (budgetCap?: number) => {
    setState((prev) => ({
      ...prev,
      budgetCap,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleAddRecipient = (entry: Omit<Recipient, 'id'>) => {
    setState((prev) => ({
      ...prev,
      recipients: [{ ...entry, id: makeId('rec') }, ...prev.recipients],
      updatedAt: new Date().toISOString(),
    }));
    setHasSavedList(true);
  };

  const handleAddRecipientsBulk = (entries: Omit<Recipient, 'id'>[]) => {
    if (entries.length === 0) return;
    const newItems: Recipient[] = entries.map((entry) => ({
      ...entry,
      id: makeId('rec'),
    }));
    setState((prev) => ({
      ...prev,
      recipients: [...newItems, ...prev.recipients],
      updatedAt: new Date().toISOString(),
    }));
    setHasSavedList(true);
    showToast(
      `Added ${newItems.length} ${
        newItems.length === 1 ? 'recipient' : 'recipients'
      }.`,
      'success',
    );
  };

  const handleUpdateRecipient = (
    id: string,
    patch: Partial<Omit<Recipient, 'id'>>,
  ) => {
    setState((prev) => ({
      ...prev,
      recipients: prev.recipients.map((r) =>
        r.id === id ? { ...r, ...patch } : r,
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleDeleteRecipient = (id: string) => {
    const previousRecipients = state.recipients;
    const removed = previousRecipients.find((r) => r.id === id);
    const remaining = previousRecipients.filter((r) => r.id !== id);
    setState((prev) => ({
      ...prev,
      recipients: prev.recipients.filter((r) => r.id !== id),
      updatedAt: new Date().toISOString(),
    }));
    if (remaining.length === 0) {
      setHasSavedList(false);
    }
    if (removed) {
      showToast(
        `Removed ${removed.name}.`,
        'neutral',
        () => {
          setState((prev) => ({
            ...prev,
            recipients: previousRecipients,
            updatedAt: new Date().toISOString(),
          }));
          setHasSavedList(previousRecipients.length > 0);
          setToast(null);
        },
        5000,
      );
    }
  };

  const handleDuplicateRecipient = (id: string) => {
    const original = state.recipients.find((r) => r.id === id);
    if (!original) return;
    const copy: Recipient = {
      ...original,
      id: makeId('rec'),
      name: `${original.name} (Copy)`,
      preferredDenoms: original.preferredDenoms
        ? [...original.preferredDenoms]
        : undefined,
      isPacked: false,
    };
    setState((prev) => {
      const idx = prev.recipients.findIndex((r) => r.id === id);
      const next = [...prev.recipients];
      next.splice(idx + 1, 0, copy);
      return {
        ...prev,
        recipients: next,
        updatedAt: new Date().toISOString(),
      };
    });
    setHasSavedList(true);
  };

  const handleClearAll = () => {
    const snapshot = state;
    setState((prev) =>
      createEmptyPlannerState(prev.groups, prev.availableDenoms),
    );
    setHasSavedList(false);
    showToast(
      'List cleared.',
      'neutral',
      () => {
        setState(snapshot);
        setHasSavedList(snapshot.recipients.length > 0);
        setToast(null);
      },
      6000,
    );
  };

  const handleLoadSample = (navigateToWizard = false) => {
    setState(createSamplePlannerState());
    setHasSavedList(true);
    if (navigateToWizard) {
      goToView(1, true);
    }
    showToast('Loaded sample holiday list.', 'success');
  };

  const handleTogglePacked = (recipientId: string) => {
    setState((prev) => ({
      ...prev,
      recipients: prev.recipients.map((r) =>
        r.id === recipientId ? { ...r, isPacked: !r.isPacked } : r,
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleResetPacked = () => {
    setState((prev) => ({
      ...prev,
      recipients: prev.recipients.map((r) => ({ ...r, isPacked: false })),
      updatedAt: new Date().toISOString(),
    }));
    showToast('All envelope checkmarks reset.', 'neutral');
  };

  const handleSlipNoteChange = (slipNote: string) => {
    setState((prev) => ({
      ...prev,
      slipNote,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleImportState = (next: PlannerState) => {
    setState(next);
    setHasSavedList(next.recipients.length > 0);
    if (currentView === 'home') {
      goToView(1, true);
    }
    showToast(
      `Restored ${next.recipients.length} recipients.`,
      'success',
    );
  };

  const handleBackClick = () => {
    if (currentView === 'home') return;
    if (currentView === 1) {
      goToView('home');
    } else {
      goToView((currentView - 1) as WizardStep);
    }
  };

  const handleNextClick = () => {
    if (currentView === 'home') return;
    if (currentView === 4) {
      goToView('home');
    } else {
      goToView((currentView + 1) as WizardStep);
    }
  };

  const nextLabel: Record<WizardStep, string> = {
    1: 'Next: Group Rules',
    2: 'Next: Pack Envelopes',
    3: 'Next: Bank Slip',
    4: 'Back to Home',
  };

  return (
    <div className="print-root flex min-h-screen flex-col bg-paper text-ink">
      <SplashIntro />
      {currentView === 'home' ? (
        <HomeHero
          theme={theme}
          onToggleTheme={toggleTheme}
          hasSavedList={hasSavedList}
          isExiting={isExitingHome}
          onStartPlanning={handleStartPlanningClick}
          onOpenPlanner={() => goToView(1, state.recipients.length > 0)}
          onContinueSaved={() => goToView(1, true)}
          onTrySample={() => handleLoadSample(true)}
          onOpenBackup={() => setIsBackupOpen(true)}
        />
      ) : (
        <div
          className={`flex flex-1 flex-col ${
            isExitingWizard
              ? 'animate-view-exit pointer-events-none'
              : 'animate-view-enter'
          }`}
        >
          {/* Compact Wizard Header */}
          <header className="sticky top-0 z-30 border-b border-hairline bg-sheet/95 backdrop-blur-sm print-hidden">
            <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
              <button
                type="button"
                onClick={() => goToView('home')}
                className="flex items-center gap-2 text-ink transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                aria-label="Back to ManoPo homepage"
              >
                <BrandMark className="h-7 w-7" />
                <span className="font-hero text-lg font-bold tracking-tight">
                  ManoPo
                </span>
              </button>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <PWAInstallButton />

                <button
                  type="button"
                  onClick={() => setIsBackupOpen(true)}
                  aria-label="Backup or restore JSON"
                  title="Backup / Restore JSON"
                  className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-hairline-strong bg-sheet px-3 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent sm:px-3.5 shrink-0"
                >
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Backup</span>
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={
                    theme === 'dark'
                      ? 'Switch to light mode'
                      : 'Switch to dark mode'
                  }
                  title={
                    theme === 'dark'
                      ? 'Switch to light mode'
                      : 'Switch to dark mode'
                  }
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-hairline-strong bg-sheet text-ink-muted transition-colors hover:border-accent hover:text-accent shrink-0"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Subtle Clickable Step Indicator */}
            <nav
              aria-label="Planner steps"
              className="border-t border-hairline bg-sheet/80"
            >
              <ol className="mx-auto grid max-w-3xl grid-cols-4 px-2 sm:px-6">
                {WIZARD_STEPS.map((step) => {
                  const isActive = currentView === step.id;
                  const isAccessible = visitedSteps.has(step.id);
                  return (
                    <li key={step.id} className="min-w-0">
                      <button
                        type="button"
                        disabled={!isAccessible}
                        onClick={() => isAccessible && goToView(step.id)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`flex min-h-[44px] w-full flex-col items-center justify-center border-b-2 px-1 py-2 text-center text-xs transition-colors sm:flex-row sm:gap-1.5 sm:text-[13px] ${
                          isActive
                            ? 'border-accent font-semibold text-accent'
                            : isAccessible
                              ? 'border-transparent font-medium text-ink-muted hover:text-ink cursor-pointer'
                              : 'border-transparent font-medium text-ink-subtle cursor-not-allowed'
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isActive ? 'text-accent' : ''
                          }`}
                        >
                          {step.id}.
                        </span>
                        <span className="truncate hidden sm:inline">
                          {step.label}
                        </span>
                        <span className="truncate sm:hidden">
                          {step.shortLabel}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </header>

          {/* Focused Single-Step Main Canvas */}
          <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-10 pt-6 sm:px-6 sm:pt-8">
            {/* Compact Step Context Summary */}
            <div className="mb-4 flex items-baseline justify-between gap-3 print-hidden">
              <p className="text-xs font-medium text-ink-muted tabular-nums">
                Step {currentView} of 4 · {result.items.length}{' '}
                {result.items.length === 1 ? 'envelope' : 'envelopes'}
              </p>
              <span className="font-mono text-sm font-semibold text-accent tabular-nums">
                {formatPeso(result.grandTotal)}
              </span>
            </div>

            <div
              key={currentView}
              className={
                isExitingStep
                  ? 'animate-step-exit pointer-events-none'
                  : 'animate-step-enter'
              }
            >
              {currentView === 1 && (
                <RecipientList
                  groups={state.groups}
                  breakdowns={result.items}
                  availableDenoms={state.availableDenoms}
                  onAddRecipient={handleAddRecipient}
                  onAddRecipientsBulk={handleAddRecipientsBulk}
                  onUpdateRecipient={handleUpdateRecipient}
                  onDeleteRecipient={handleDeleteRecipient}
                  onDuplicateRecipient={handleDuplicateRecipient}
                  onClearAll={handleClearAll}
                  onLoadSample={() => handleLoadSample(false)}
                />
              )}

              {currentView === 2 && (
                <DenomRules
                  availableDenoms={state.availableDenoms}
                  onToggleDenom={handleToggleDenom}
                  groups={state.groups}
                  recipientCountsByGroup={recipientCountsByGroup}
                  onAddGroup={handleAddGroup}
                  onRenameGroup={handleRenameGroup}
                  onDeleteGroup={handleDeleteGroup}
                  onUpdateGroupLock={handleUpdateGroupLock}
                  onUpdateGroupDefaultAmount={handleUpdateGroupDefaultAmount}
                  onApplyGroupAmountToAll={handleApplyGroupAmountToAll}
                />
              )}

              {currentView === 3 && (
                <EnvelopePreview
                  breakdowns={result.items}
                  packedCount={result.packedCount}
                  warningCount={result.warningCount}
                  onTogglePacked={handleTogglePacked}
                  onResetPacked={handleResetPacked}
                />
              )}

              {currentView === 4 && (
                <TellerSlip
                  result={result}
                  budgetCap={state.budgetCap}
                  onBudgetCapChange={handleBudgetCapChange}
                  slipNote={state.slipNote}
                  onSlipNoteChange={handleSlipNoteChange}
                  includePackingInPrint={includePackingInPrint}
                  onIncludePackingInPrintChange={setIncludePackingInPrint}
                  onCopySuccess={() =>
                    showToast('Withdrawal slip copied to clipboard.', 'success')
                  }
                  onCopyError={() =>
                    showToast(
                      'Could not copy automatically. Try printing instead.',
                      'error',
                    )
                  }
                  onExportJson={handleExportJson}
                />
              )}
            </div>

            {/* Consistent Bottom Back / Next Wizard Navigation */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-hairline pt-5 print-hidden">
              <button
                type="button"
                onClick={handleBackClick}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-hairline-strong bg-sheet px-5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {currentView === 1 ? 'Back to Home' : 'Back'}
              </button>

              <button
                type="button"
                onClick={handleNextClick}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-cta px-6 text-sm font-semibold text-cta-ink shadow-sm transition-colors hover:bg-cta-hover whitespace-nowrap shrink-0"
              >
                {currentView === 4 && (
                  <Home className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{nextLabel[currentView]}</span>
                {currentView !== 4 && (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </main>

          {/* Quiet Footer */}
          <footer className="border-t border-hairline bg-sheet/60 print-hidden">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-ink-subtle sm:px-6">
              <span>Saved privately in your browser · Works offline</span>
              <span>BSP 2026 peso notes reference</span>
            </div>
          </footer>
        </div>
      )}

      {/* In-App Confirmation Modal when Starting Fresh Over a Saved List */}
      {confirmStartFresh && (
        <div
          className={`fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 backdrop-blur-[2px] sm:items-center print-hidden ${
            startFreshClosing
              ? 'animate-modal-backdrop-out'
              : 'animate-modal-backdrop-in'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="start-fresh-title"
          onClick={() => closeStartFreshModal()}
        >
          <div
            className={`w-full max-w-md rounded-2xl border border-hairline bg-sheet p-6 shadow-xl ${
              startFreshClosing
                ? 'animate-modal-sheet-out'
                : 'animate-modal-sheet-in'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="start-fresh-title"
                  className="font-hero text-xl font-bold text-ink"
                >
                  Start a clean list?
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted tabular-nums">
                  You already have {state.recipients.length}{' '}
                  {state.recipients.length === 1 ? 'recipient' : 'recipients'}{' '}
                  saved on this device. Starting fresh will clear that list.
                </p>
              </div>
              <button
                type="button"
                onClick={() => closeStartFreshModal()}
                aria-label="Close confirmation dialog"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-paper hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => closeStartFreshModal(() => goToView(1, true))}
                className="min-h-[42px] rounded-full border border-hairline-strong bg-sheet px-5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
              >
                Continue Saved List
              </button>
              <button
                type="button"
                onClick={handleStartFresh}
                className="min-h-[42px] rounded-full bg-cta px-5 text-sm font-semibold text-cta-ink shadow-sm transition-colors hover:bg-cta-hover"
              >
                Start Fresh
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals & Overlays (shared across Home & Steps 1–4) */}
      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        onImportState={handleImportState}
      />

      <OfflineIndicator />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm shadow-md lg:bottom-6 lg:left-auto lg:right-6 lg:mx-0 print-hidden ${
            toast.tone === 'error'
              ? 'border-warn-border bg-warn-soft text-warn-text'
              : toast.tone === 'success'
                ? 'border-ok-border bg-ok-soft text-ok-text'
                : 'border-filter-bg bg-filter-bg text-filter-ink'
          }`}
        >
          <span className="text-xs font-medium">{toast.message}</span>
          <div className="flex items-center gap-2 shrink-0">
            {toast.undoAction && (
              <button
                type="button"
                onClick={toast.undoAction}
                className="text-xs font-semibold underline underline-offset-2 hover:opacity-80"
              >
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="inline-flex h-6 w-6 items-center justify-center rounded opacity-80 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
