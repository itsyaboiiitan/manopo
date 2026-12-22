import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  ALL_DENOMS_DESC,
  QUICK_AMOUNT_PRESETS,
  Recipient,
  RecipientBreakdown,
  RecipientGroup,
} from '../types';
import {
  formatBillSummary,
  formatDenomList,
  formatPeso,
} from '../utils/calculateBills';
import { BulkImportModal } from './BulkImportModal';

interface RecipientListProps {
  groups: RecipientGroup[];
  breakdowns: RecipientBreakdown[];
  availableDenoms: number[];
  onAddRecipient: (entry: Omit<Recipient, 'id'>) => void;
  onAddRecipientsBulk: (entries: Omit<Recipient, 'id'>[]) => void;
  onUpdateRecipient: (id: string, patch: Partial<Omit<Recipient, 'id'>>) => void;
  onDeleteRecipient: (id: string) => void;
  onDuplicateRecipient: (id: string) => void;
  onClearAll: () => void;
  onLoadSample: () => void;
}

const MIN_AMOUNT = 1;
const MAX_AMOUNT = 100000;
const PAGE_SIZE = 8;

export const RecipientList: React.FC<RecipientListProps> = ({
  groups,
  breakdowns,
  availableDenoms,
  onAddRecipient,
  onAddRecipientsBulk,
  onUpdateRecipient,
  onDeleteRecipient,
  onDuplicateRecipient,
  onClearAll,
  onLoadSample,
}) => {
  const [name, setName] = useState('');
  const [amountInput, setAmountInput] = useState('300');
  const [groupId, setGroupId] = useState(groups[0]?.id ?? '');
  const [note, setNote] = useState('');
  const [showAddDetails, setShowAddDetails] = useState(false);
  const [formError, setFormError] = useState('');
  const [editError, setEditError] = useState('');

  const [showFilters, setShowFilters] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [activeGroupFilter, setActiveGroupFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    amount: string;
    groupId: string;
    note: string;
  }>({ name: '', amount: '', groupId: '', note: '' });
  const [openLockId, setOpenLockId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const activeSet = useMemo(() => new Set(availableDenoms), [availableDenoms]);
  const effectiveDefaultGroupId = groups.some((g) => g.id === groupId)
    ? groupId
    : groups[0]?.id ?? '';
  const selectedGroup = groups.find((g) => g.id === effectiveDefaultGroupId);
  const hasActiveFilter =
    activeGroupFilter !== 'all' || searchQuery.trim().length > 0;

  const handleGroupChange = (nextGroupId: string) => {
    setGroupId(nextGroupId);
    const nextGroup = groups.find((g) => g.id === nextGroupId);
    if (nextGroup?.defaultAmount && nextGroup.defaultAmount > 0) {
      setAmountInput(String(nextGroup.defaultAmount));
      if (formError) setFormError('');
    }
  };

  const filteredBreakdowns = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return breakdowns.filter((item) => {
      if (
        activeGroupFilter !== 'all' &&
        item.recipient.groupId !== activeGroupFilter
      ) {
        return false;
      }
      if (!query) return true;
      return (
        item.recipient.name.toLowerCase().includes(query) ||
        item.groupName.toLowerCase().includes(query) ||
        (item.recipient.note ?? '').toLowerCase().includes(query)
      );
    });
  }, [breakdowns, activeGroupFilter, searchQuery]);

  const displayedBreakdowns = useMemo(
    () => filteredBreakdowns.slice(0, visibleCount),
    [filteredBreakdowns, visibleCount],
  );
  const remainingCount = Math.max(0, filteredBreakdowns.length - visibleCount);

  const validateAmount = (raw: string): { value?: number; error?: string } => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { error: `Enter an amount between ${formatPeso(MIN_AMOUNT)} and ${formatPeso(MAX_AMOUNT)}.` };
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      return { error: `Enter a valid number between ${formatPeso(MIN_AMOUNT)} and ${formatPeso(MAX_AMOUNT)}.` };
    }
    if (!Number.isInteger(parsed)) {
      return { error: 'Please enter a whole peso amount (no centavos).' };
    }
    if (parsed < MIN_AMOUNT || parsed > MAX_AMOUNT) {
      return { error: `Amount must be between ${formatPeso(MIN_AMOUNT)} and ${formatPeso(MAX_AMOUNT)}.` };
    }
    return { value: parsed };
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setFormError('Please enter a recipient name.');
      return;
    }
    const amountCheck = validateAmount(amountInput);
    if (amountCheck.error || amountCheck.value === undefined) {
      setFormError(amountCheck.error ?? 'Enter a valid peso amount.');
      return;
    }

    onAddRecipient({
      name: trimmedName,
      amount: amountCheck.value,
      groupId: effectiveDefaultGroupId,
      note: note.trim() || undefined,
      isPacked: false,
    });
    setName('');
    setNote('');
    setFormError('');
  };

  const startEdit = (recipient: Recipient) => {
    setEditingId(recipient.id);
    setEditError('');
    setOpenLockId(null);
    setEditDraft({
      name: recipient.name,
      amount: String(recipient.amount),
      groupId: recipient.groupId,
      note: recipient.note ?? '',
    });
  };

  const commitEdit = (id: string) => {
    const trimmedName = editDraft.name.trim();
    if (!trimmedName) {
      setEditError('Please enter a recipient name.');
      return;
    }
    const amountCheck = validateAmount(editDraft.amount);
    if (amountCheck.error || amountCheck.value === undefined) {
      setEditError(amountCheck.error ?? 'Enter a valid peso amount.');
      return;
    }
    onUpdateRecipient(id, {
      name: trimmedName,
      amount: amountCheck.value,
      groupId: editDraft.groupId,
      note: editDraft.note.trim() || undefined,
    });
    setEditError('');
    setEditingId(null);
  };

  const toggleRecipientLockDenom = (recipient: Recipient, denom: number) => {
    const current = recipient.preferredDenoms ?? [];
    const exists = current.includes(denom);
    const next = exists
      ? current.filter((d) => d !== denom)
      : [...current, denom].sort((a, b) => b - a);
    onUpdateRecipient(recipient.id, {
      preferredDenoms: next.length > 0 ? next : undefined,
    });
  };

  return (
    <section
      id="recipients-section"
      aria-labelledby="recipients-heading"
      className="scroll-mt-20 rounded-2xl border border-hairline bg-sheet"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-4 sm:px-6">
        <div>
          <h2
            id="recipients-heading"
            className="font-hero text-xl font-bold tracking-tight text-ink"
          >
            Add Recipients
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            <span className="tabular-nums">{breakdowns.length}</span>{' '}
            {breakdowns.length === 1 ? 'person' : 'people'} on your list
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-hairline bg-sheet px-3 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0 print-hidden"
          >
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            Bulk Import
          </button>

          {breakdowns.length > 0 && (
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters || hasActiveFilter}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showFilters || hasActiveFilter
                  ? 'border-accent-border bg-accent-soft text-accent'
                  : 'border-hairline bg-sheet text-ink-muted hover:border-hairline-strong hover:text-ink'
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Filter
            </button>
          )}

          {breakdowns.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-hairline bg-sheet px-3 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0"
            >
              Clear
            </button>
          )}
          {confirmClear && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                  setActiveGroupFilter('all');
                  setSearchQuery('');
                  setVisibleCount(PAGE_SIZE);
                }}
                className="inline-flex min-h-[38px] items-center rounded-full bg-cta px-3.5 text-xs font-semibold text-cta-ink hover:bg-cta-hover whitespace-nowrap shrink-0"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="inline-flex min-h-[38px] items-center rounded-lg px-2 text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Form — cleanly stacked rows so presets & button never overlap */}
      <form
        onSubmit={handleAdd}
        noValidate
        className="border-b border-hairline bg-paper/40 px-5 py-4 sm:px-6"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label
              htmlFor="recipient-name"
              className="mb-1 block text-xs font-medium text-ink-muted"
            >
              Name
            </label>
            <input
              id="recipient-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="e.g., Juan (inaanak)"
              className="min-h-[44px] w-full rounded-lg border border-hairline-strong bg-sheet px-3.5 text-sm text-ink placeholder:text-ink-subtle"
            />
          </div>

          <div className="sm:col-span-5">
            <div className="mb-1 flex flex-wrap items-baseline justify-between gap-1">
              <label
                htmlFor="recipient-amount"
                className="text-xs font-medium text-ink-muted"
              >
                Amount (₱)
              </label>
              <span className="text-[11px] text-ink-subtle tabular-nums whitespace-nowrap">
                Min: {formatPeso(MIN_AMOUNT)} · Max: {formatPeso(MAX_AMOUNT)}
              </span>
            </div>
            <input
              id="recipient-amount"
              type="number"
              inputMode="numeric"
              min={MIN_AMOUNT}
              max={MAX_AMOUNT}
              step={1}
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="300"
              className="min-h-[44px] w-full rounded-lg border border-hairline-strong bg-sheet px-3.5 font-mono text-sm text-ink tabular-nums"
            />
          </div>
        </div>

        {/* Dedicated Quick-Amount Preset Row */}
        <div className="mt-3">
          <span className="mb-1.5 block text-xs font-medium text-ink-muted">
            Quick amounts
          </span>
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNT_PRESETS.map((preset) => {
              const selected = Number(amountInput) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmountInput(String(preset));
                    if (formError) setFormError('');
                  }}
                  aria-pressed={selected}
                  className={`inline-flex min-h-[40px] min-w-[68px] flex-1 items-center justify-center rounded-lg border px-3 font-mono text-xs font-medium tabular-nums transition-colors whitespace-nowrap sm:flex-none ${
                    selected
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-hairline-strong bg-sheet text-ink hover:border-accent hover:text-accent'
                  }`}
                >
                  {formatPeso(preset)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Group & Note Disclosure */}
        {showAddDetails && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-hairline pt-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="recipient-group"
                className="mb-1 flex items-center justify-between gap-2 text-xs font-medium text-ink-muted"
              >
                <span>Group</span>
                {selectedGroup?.defaultAmount ? (
                  <span className="font-mono text-[11px] text-accent tabular-nums">
                    Default {formatPeso(selectedGroup.defaultAmount)}
                  </span>
                ) : null}
              </label>
              <select
                id="recipient-group"
                value={effectiveDefaultGroupId}
                onChange={(e) => handleGroupChange(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-hairline-strong bg-sheet px-3 text-sm text-ink"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                    {g.defaultAmount
                      ? ` (${formatPeso(g.defaultAmount)})`
                      : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="recipient-note"
                className="mb-1 block text-xs font-medium text-ink-muted"
              >
                Optional note
              </label>
              <input
                id="recipient-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Crisp bills, Ninang side"
                className="min-h-[42px] w-full rounded-lg border border-hairline-strong bg-sheet px-3.5 text-sm text-ink placeholder:text-ink-subtle"
              />
            </div>
          </div>
        )}

        {/* Dedicated Action Row — never crowds presets */}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => setShowAddDetails((v) => !v)}
            aria-expanded={showAddDetails}
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-ink-muted transition-colors hover:text-accent sm:justify-start whitespace-nowrap"
          >
            {showAddDetails ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {showAddDetails ? 'Hide group & note' : 'Add group or note (optional)'}
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-cta px-6 text-sm font-semibold text-cta-ink shadow-sm transition-colors hover:bg-cta-hover sm:w-auto whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Recipient
          </button>
        </div>

        {formError && (
          <p className="mt-2 text-xs font-medium text-warn-text" role="alert">
            {formError}
          </p>
        )}
      </form>

      {/* Collapsible Filters & Search */}
      {breakdowns.length > 0 && (showFilters || hasActiveFilter) && (
        <div className="flex flex-col gap-3 border-b border-hairline bg-paper/25 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => {
                setActiveGroupFilter('all');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`min-h-[36px] rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeGroupFilter === 'all'
                  ? 'bg-filter-bg text-filter-ink'
                  : 'text-ink-muted hover:bg-paper hover:text-ink'
              }`}
            >
              All ({breakdowns.length})
            </button>
            {groups.map((g) => {
              const count = breakdowns.filter(
                (b) => b.recipient.groupId === g.id,
              ).length;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setActiveGroupFilter(g.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeGroupFilter === g.id
                      ? 'bg-filter-bg text-filter-ink'
                      : 'text-ink-muted hover:bg-paper hover:text-ink'
                  }`}
                >
                  {g.name} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-52 shrink-0">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search name"
              aria-label="Search recipients"
              className="min-h-[38px] w-full rounded-lg border border-hairline bg-sheet pl-9 pr-3 text-xs text-ink placeholder:text-ink-subtle"
            />
          </div>
        </div>
      )}

      {/* Recipient Rows */}
      {breakdowns.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <h3 className="text-base font-semibold text-ink">
            No recipients yet
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">
            Type a name and peso amount above, or load a sample holiday list to
            try it out.
          </p>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-hairline-strong bg-sheet px-5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Load Sample List
            </button>
          </div>
        </div>
      ) : filteredBreakdowns.length === 0 ? (
        <div className="px-6 py-8 text-center">
          <p className="text-sm text-ink-muted">
            No recipients match your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveGroupFilter('all');
              setSearchQuery('');
            }}
            className="mt-2 text-xs font-medium text-accent underline underline-offset-2"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <>
        <ul className="divide-y divide-hairline">
          {displayedBreakdowns.map((item) => {
            const { recipient } = item;
            const isEditing = editingId === recipient.id;
            const isLockOpen = openLockId === recipient.id;
            const hasPersonalLock = Boolean(
              recipient.preferredDenoms && recipient.preferredDenoms.length > 0,
            );
            const hasWarning = item.remainder > 0;

            return (
              <li
                key={recipient.id}
                className={`px-5 py-3.5 transition-colors sm:px-6 ${
                  hasWarning ? 'bg-warn-soft/35' : 'hover:bg-paper/45'
                }`}
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitEdit(recipient.id);
                    }}
                    noValidate
                    className="space-y-3"
                  >
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                      <input
                        type="text"
                        value={editDraft.name}
                        onChange={(e) => {
                          setEditDraft((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }));
                          if (editError) setEditError('');
                        }}
                        aria-label="Edit recipient name"
                        className="min-h-[42px] rounded-lg border border-hairline-strong bg-sheet px-3 text-sm text-ink sm:col-span-5"
                      />
                      <input
                        type="number"
                        inputMode="numeric"
                        min={MIN_AMOUNT}
                        max={MAX_AMOUNT}
                        step={1}
                        value={editDraft.amount}
                        onChange={(e) => {
                          setEditDraft((prev) => ({
                            ...prev,
                            amount: e.target.value,
                          }));
                          if (editError) setEditError('');
                        }}
                        aria-label="Edit peso amount"
                        className="min-h-[42px] rounded-lg border border-hairline-strong bg-sheet px-3 font-mono text-sm text-ink tabular-nums sm:col-span-3"
                      />
                      <select
                        value={editDraft.groupId}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            groupId: e.target.value,
                          }))
                        }
                        aria-label="Edit recipient group"
                        className="min-h-[42px] rounded-lg border border-hairline-strong bg-sheet px-3 text-sm text-ink sm:col-span-4"
                      >
                        {groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {editError && (
                      <p className="text-xs font-medium text-warn-text" role="alert">
                        {editError}
                      </p>
                    )}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <input
                        type="text"
                        value={editDraft.note}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            note: e.target.value,
                          }))
                        }
                        placeholder="Optional note"
                        aria-label="Edit recipient note"
                        className="min-h-[40px] flex-1 rounded-lg border border-hairline bg-sheet px-3 text-xs text-ink placeholder:text-ink-subtle"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onDuplicateRecipient(recipient.id);
                            setEditError('');
                            setEditingId(null);
                          }}
                          className="min-h-[40px] rounded-full border border-hairline bg-sheet px-3 text-xs font-medium text-ink-muted hover:text-ink"
                        >
                          Duplicate
                        </button>
                        <button
                          type="submit"
                          className="min-h-[40px] rounded-full bg-cta px-4 text-xs font-semibold text-cta-ink hover:bg-cta-hover"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditError('');
                            setEditingId(null);
                          }}
                          className="min-h-[40px] rounded-full border border-hairline-strong bg-sheet px-3.5 text-xs font-medium text-ink-muted hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-ink">
                            {recipient.name}
                          </span>
                          <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                            {formatPeso(recipient.amount)}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-muted">
                          <span className="font-mono tabular-nums text-ink">
                            {formatBillSummary(item.bills)}
                          </span>
                          {item.ruleSource === 'person' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-accent">
                                Locked: {formatDenomList(recipient.preferredDenoms!)}
                              </span>
                            </>
                          )}
                          {item.ruleSource === 'group' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {item.groupName} ({formatDenomList(item.effectiveDenoms) || 'conflict'})
                              </span>
                            </>
                          )}
                          {recipient.note && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-ink-subtle">
                                {recipient.note}
                              </span>
                            </>
                          )}
                        </div>

                        {hasWarning && (
                          <div className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-warn-text">
                            <AlertTriangle
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              {formatPeso(item.remainder)} unallocated
                              {item.conflictReason
                                ? ` — ${item.conflictReason}`
                                : ` — adjust amount or allowed bills.`}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Streamlined row actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenLockId(isLockOpen ? null : recipient.id)
                          }
                          aria-expanded={isLockOpen}
                          aria-label={`Lock bills for ${recipient.name}`}
                          className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            hasPersonalLock || isLockOpen
                              ? 'border-accent-border bg-accent-soft text-accent'
                              : 'border-hairline bg-sheet text-ink-muted hover:border-hairline-strong hover:text-ink'
                          }`}
                        >
                          {hasPersonalLock ? (
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Lock
                        </button>

                        <button
                          type="button"
                          onClick={() => startEdit(recipient)}
                          aria-label={`Edit ${recipient.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-paper hover:text-ink"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteRecipient(recipient.id)}
                          aria-label={`Remove ${recipient.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-warn-soft hover:text-warn-text"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Per-recipient bill lock panel */}
                    {isLockOpen && (
                      <div className="mt-3 rounded-lg bg-paper px-3.5 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-ink">
                            Preferred bills only for {recipient.name}:
                          </span>
                          {hasPersonalLock && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateRecipient(recipient.id, {
                                  preferredDenoms: undefined,
                                })
                              }
                              className="text-xs font-medium text-ink-muted underline underline-offset-2 hover:text-accent"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {ALL_DENOMS_DESC.map((denom) => {
                            const selected = Boolean(
                              recipient.preferredDenoms?.includes(denom),
                            );
                            const globallyOn = activeSet.has(denom);
                            return (
                              <button
                                key={denom}
                                type="button"
                                onClick={() =>
                                  toggleRecipientLockDenom(recipient, denom)
                                }
                                aria-pressed={selected}
                                className={`inline-flex min-h-[38px] items-center rounded-md border px-2.5 font-mono text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                                  selected
                                    ? globallyOn
                                      ? 'border-accent bg-accent text-accent-ink'
                                      : 'border-warn-border bg-warn-soft text-warn-text'
                                    : globallyOn
                                      ? 'border-hairline-strong bg-sheet text-ink hover:border-accent'
                                      : 'border-hairline bg-sheet/50 text-ink-subtle hover:border-hairline-strong'
                                }`}
                              >
                                {formatPeso(denom)}
                                {!globallyOn && selected ? ' (off)' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
        {filteredBreakdowns.length > PAGE_SIZE && (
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

      <BulkImportModal
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        groups={groups}
        defaultGroupId={effectiveDefaultGroupId}
        onImportRecipients={onAddRecipientsBulk}
      />
    </section>
  );
};
