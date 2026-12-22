import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  ALL_DENOMS_DESC,
  DENOMINATION_SPECS,
  RecipientGroup,
} from '../types';
import { formatDenomList, formatPeso } from '../utils/calculateBills';

interface DenomRulesProps {
  availableDenoms: number[];
  onToggleDenom: (denom: number) => void;
  groups: RecipientGroup[];
  recipientCountsByGroup: Record<string, number>;
  onAddGroup: (name: string) => void;
  onRenameGroup: (groupId: string, name: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onUpdateGroupLock: (groupId: string, preferredDenoms?: number[]) => void;
  onUpdateGroupDefaultAmount: (groupId: string, defaultAmount?: number) => void;
  onApplyGroupAmountToAll: (groupId: string, amount: number) => void;
}

export const DenomRules: React.FC<DenomRulesProps> = ({
  availableDenoms,
  onToggleDenom,
  groups,
  recipientCountsByGroup,
  onAddGroup,
  onRenameGroup,
  onDeleteGroup,
  onUpdateGroupLock,
  onUpdateGroupDefaultAmount,
  onApplyGroupAmountToAll,
}) => {
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [groupError, setGroupError] = useState('');
  const [expandedInfo, setExpandedInfo] = useState<number | null>(null);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState('');
  const [openLockGroupId, setOpenLockGroupId] = useState<string | null>(null);

  const activeSet = new Set(availableDenoms);
  const standardSpecs = DENOMINATION_SPECS.filter((d) => d.defaultEnabled);
  const optionalSpecs = DENOMINATION_SPECS.filter((d) => !d.defaultEnabled);

  const enabledStandardCount = standardSpecs.filter((s) =>
    activeSet.has(s.value),
  ).length;
  const enabledOptionalLabels = optionalSpecs
    .filter((s) => activeSet.has(s.value))
    .map((s) => s.label);
  const lockedGroupCount = groups.filter(
    (g) => g.preferredDenoms && g.preferredDenoms.length > 0,
  ).length;

  const billSummaryLabel =
    availableDenoms.length === 0
      ? 'No bills active'
      : enabledOptionalLabels.length > 0
        ? `${enabledStandardCount} standard · ${enabledOptionalLabels.join(', ')} on`
        : `${enabledStandardCount} standard bills active`;

  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) {
      setGroupError('Enter a group name first.');
      return;
    }
    if (groups.some((g) => g.name.toLowerCase() === trimmed.toLowerCase())) {
      setGroupError('That group name already exists.');
      return;
    }
    onAddGroup(trimmed);
    setNewGroupName('');
    setGroupError('');
  };

  const toggleBillInGroup = (group: RecipientGroup, denom: number) => {
    const current = group.preferredDenoms ?? [];
    const exists = current.includes(denom);
    const next = exists
      ? current.filter((d) => d !== denom)
      : [...current, denom].sort((a, b) => b - a);
    onUpdateGroupLock(group.id, next.length > 0 ? next : undefined);
  };

  const saveGroupRename = (groupId: string) => {
    const trimmed = editingGroupName.trim();
    if (trimmed) {
      onRenameGroup(groupId, trimmed);
    }
    setEditingGroupId(null);
    setEditingGroupName('');
  };

  return (
    <section
      id="rules-section"
      aria-labelledby="rules-heading"
      className="rounded-2xl border border-hairline bg-sheet"
    >
      {/* Header */}
      <div className="border-b border-hairline px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="rules-heading"
            className="font-hero text-xl font-bold tracking-tight text-ink"
          >
            Group Rules
          </h2>
          <span className="text-xs text-ink-muted tabular-nums">
            {groups.length} {groups.length === 1 ? 'group' : 'groups'}
            {lockedGroupCount > 0
              ? ` · ${lockedGroupCount} locked`
              : ''}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-ink-muted">
          Set default peso amounts or lock specific bills per group. Individual
          locks always take priority.
        </p>
      </div>

      {/* Primary Content: Recipient Groups, Default Amounts & Bulk Bill Locks */}
      <div className="px-5 py-4 sm:px-6">
        <div className="divide-y divide-hairline border-y border-hairline bg-sheet">
          {groups.map((group) => {
            const count = recipientCountsByGroup[group.id] ?? 0;
            const hasLock =
              Array.isArray(group.preferredDenoms) &&
              group.preferredDenoms.length > 0;
            const isEditing = editingGroupId === group.id;
            const isLockOpen = openLockGroupId === group.id;
            const canDelete = groups.length > 1;

            return (
              <div key={group.id} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          saveGroupRename(group.id);
                        }}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="text"
                          value={editingGroupName}
                          onChange={(e) => setEditingGroupName(e.target.value)}
                          autoFocus
                          aria-label="Rename group"
                          className="min-h-[40px] w-full max-w-[220px] rounded-lg border border-hairline-strong bg-sheet px-3 text-sm text-ink"
                        />
                        <button
                          type="submit"
                          className="min-h-[40px] rounded-full bg-cta px-4 text-xs font-semibold text-cta-ink hover:bg-cta-hover whitespace-nowrap shrink-0"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingGroupId(null)}
                          className="min-h-[40px] rounded-full px-3 text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap shrink-0"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGroupId(group.id);
                            setEditingGroupName(group.name);
                          }}
                          title="Click to rename group"
                          className="text-left text-sm font-semibold text-ink hover:text-accent"
                        >
                          {group.name}
                        </button>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-muted">
                          <span className="tabular-nums">
                            {count} {count === 1 ? 'person' : 'people'}
                          </span>
                          {group.defaultAmount ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-ink">
                                Default {formatPeso(group.defaultAmount)}
                              </span>
                            </>
                          ) : null}
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              hasLock ? 'font-medium text-accent' : ''
                            }
                          >
                            {hasLock
                              ? `Locked: ${formatDenomList(group.preferredDenoms!)}`
                              : 'Uses available bills'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenLockGroupId(isLockOpen ? null : group.id)
                        }
                        aria-expanded={isLockOpen}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          hasLock || group.defaultAmount || isLockOpen
                            ? 'border-accent-border bg-accent-soft text-accent'
                            : 'border-hairline-strong bg-sheet text-ink-muted hover:border-accent hover:text-accent'
                        }`}
                      >
                        {hasLock ? (
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Unlock
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        )}
                        {isLockOpen
                          ? 'Done'
                          : hasLock || group.defaultAmount
                            ? 'Edit Rules'
                            : 'Set Rules'}
                      </button>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteGroup(group.id)}
                          aria-label={`Delete group ${group.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-warn-soft hover:text-warn-text"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {isLockOpen && (
                  <div className="mt-3 space-y-3 rounded-lg bg-paper px-3.5 py-3.5">
                    {/* Default amount preset for this group */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-hairline pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={`group-default-${group.id}`}
                          className="text-xs font-medium text-ink"
                        >
                          Default amount (₱)
                        </label>
                        <input
                          id={`group-default-${group.id}`}
                          type="number"
                          inputMode="numeric"
                          min={1}
                          step={1}
                          value={group.defaultAmount ?? ''}
                          onChange={(e) => {
                            const val = e.target.value.trim();
                            if (!val) {
                              onUpdateGroupDefaultAmount(group.id, undefined);
                              return;
                            }
                            const num = Number(val);
                            if (Number.isFinite(num) && num > 0) {
                              onUpdateGroupDefaultAmount(
                                group.id,
                                Math.round(num),
                              );
                            }
                          }}
                          placeholder="Optional"
                          className="min-h-[38px] w-28 rounded-lg border border-hairline-strong bg-sheet px-2.5 font-mono text-xs text-ink tabular-nums placeholder:text-ink-subtle"
                        />
                      </div>

                      {group.defaultAmount && count > 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            onApplyGroupAmountToAll(
                              group.id,
                              group.defaultAmount!,
                            )
                          }
                          className="min-h-[38px] rounded-lg border border-hairline-strong bg-sheet px-3 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0"
                        >
                          Apply {formatPeso(group.defaultAmount)} to all (
                          {count})
                        </button>
                      ) : null}
                    </div>

                    {/* Group bill lock buttons */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-ink">
                          Allow only these bills for {group.name}:
                        </span>
                        {hasLock && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateGroupLock(group.id, undefined)
                            }
                            className="text-xs font-medium text-ink-muted underline underline-offset-2 hover:text-accent"
                          >
                            Use available bills
                          </button>
                        )}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {ALL_DENOMS_DESC.map((denom) => {
                          const selected = Boolean(
                            group.preferredDenoms?.includes(denom),
                          );
                          const globallyOn = activeSet.has(denom);
                          return (
                            <button
                              key={denom}
                              type="button"
                              onClick={() => toggleBillInGroup(group, denom)}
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
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Group Form */}
        <form
          onSubmit={handleAddGroup}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <div className="flex-1">
            <label htmlFor="new-group-input" className="sr-only">
              New group name
            </label>
            <input
              id="new-group-input"
              type="text"
              value={newGroupName}
              onChange={(e) => {
                setNewGroupName(e.target.value);
                if (groupError) setGroupError('');
              }}
              placeholder="Add group (e.g., Office Staff)"
              className="min-h-[44px] w-full rounded-lg border border-hairline-strong bg-sheet px-3.5 text-sm text-ink placeholder:text-ink-subtle"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-hairline-strong bg-sheet px-5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Group
          </button>
        </form>
        {groupError && (
          <p className="mt-1.5 text-xs text-warn-text" role="alert">
            {groupError}
          </p>
        )}

        {/* Collapsible More Options: Global Available Denominations */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3.5">
          <button
            type="button"
            onClick={() => setShowMoreOptions((v) => !v)}
            aria-expanded={showMoreOptions}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-accent"
          >
            {showMoreOptions ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {showMoreOptions
                ? 'Hide available bills'
                : 'More Options (choose available bills)'}
            </span>
          </button>

          {!showMoreOptions && (
            <span
              className={`text-xs tabular-nums ${
                availableDenoms.length === 0
                  ? 'font-medium text-warn-text'
                  : 'text-ink-subtle'
              }`}
            >
              {billSummaryLabel}
            </span>
          )}
        </div>
      </div>

      {/* Expandable Available Bills Panel */}
      {showMoreOptions && (
        <div className="space-y-5 border-t border-hairline bg-paper/35 px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xs font-semibold text-ink">
                Choose Available Bills
              </h3>
              {availableDenoms.length === 0 ? (
                <span className="text-xs font-medium text-warn-text">
                  Pick at least one bill
                </span>
              ) : (
                <span className="text-xs text-ink-muted tabular-nums">
                  {availableDenoms.length} selected
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              Toggle the peso notes available at your bank branch.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {standardSpecs.map((spec) => {
                const isActive = activeSet.has(spec.value);
                return (
                  <button
                    key={spec.value}
                    type="button"
                    onClick={() => onToggleDenom(spec.value)}
                    aria-pressed={isActive}
                    className={`flex min-h-[50px] items-center justify-center gap-2 rounded-lg border px-3 py-2 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-hairline-strong bg-sheet text-ink-muted hover:text-ink'
                    }`}
                  >
                    <span
                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        isActive
                          ? 'border-accent bg-accent text-accent-ink'
                          : 'border-hairline-strong bg-sheet text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3" strokeWidth={2.5} />
                    </span>
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {spec.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-hairline pt-4">
            <h3 className="text-xs font-semibold text-ink">
              Optional Notes (limited circulation)
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Turn on only if your bank branch specifically offers them.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {optionalSpecs.map((spec) => {
                const isActive = activeSet.has(spec.value);
                const showNote = expandedInfo === spec.value;
                return (
                  <div
                    key={spec.value}
                    className={`rounded-lg border transition-colors ${
                      isActive
                        ? 'border-accent-border bg-accent-soft/45'
                        : 'border-hairline bg-sheet'
                    }`}
                  >
                    <div className="flex min-h-[50px] items-center justify-between gap-2 px-3 py-2">
                      <button
                        type="button"
                        onClick={() => onToggleDenom(spec.value)}
                        aria-pressed={isActive}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            isActive
                              ? 'border-accent bg-accent text-accent-ink'
                              : 'border-hairline-strong bg-sheet text-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-mono text-sm font-semibold text-ink tabular-nums">
                            {spec.label}
                          </span>
                          <span className="block truncate text-[11px] text-ink-muted">
                            {spec.seriesLabel}
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedInfo(showNote ? null : spec.value)
                        }
                        aria-expanded={showNote}
                        aria-label={`About the ${spec.label} bill`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-ink"
                      >
                        <Info className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {showNote && (
                      <p className="border-t border-hairline px-3 py-2 text-xs leading-relaxed text-ink-muted">
                        {spec.circulationNote}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
