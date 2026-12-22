export interface DenominationSpec {
  value: number;
  label: string;
  defaultEnabled: boolean;
  seriesLabel: string;
  circulationNote: string;
}

export const DENOMINATION_SPECS: DenominationSpec[] = [
  {
    value: 1000,
    label: '₱1,000',
    defaultEnabled: true,
    seriesLabel: 'Paper & Polymer',
    circulationNote: 'Active BSP circulation across paper and First Philippine Polymer notes.',
  },
  {
    value: 500,
    label: '₱500',
    defaultEnabled: true,
    seriesLabel: 'Paper & Polymer',
    circulationNote: 'Active BSP circulation across paper and First Philippine Polymer notes.',
  },
  {
    value: 200,
    label: '₱200',
    defaultEnabled: false,
    seriesLabel: 'Optional · Limited',
    circulationNote:
      'Production discontinued in 2021 due to low demand and excluded from the polymer series. Existing paper notes remain legal tender until withdrawn by attrition.',
  },
  {
    value: 100,
    label: '₱100',
    defaultEnabled: true,
    seriesLabel: 'Paper & Polymer',
    circulationNote: 'Active BSP circulation across paper and First Philippine Polymer notes.',
  },
  {
    value: 50,
    label: '₱50',
    defaultEnabled: true,
    seriesLabel: 'Paper & Polymer',
    circulationNote: 'Active BSP circulation across paper and First Philippine Polymer notes.',
  },
  {
    value: 20,
    label: '₱20',
    defaultEnabled: false,
    seriesLabel: 'Optional · Phasing out',
    circulationNote:
      'Paper banknote production stopped in favor of the longer-lasting ₱20 coin and excluded from the polymer series. Existing paper bills remain legal tender.',
  },
];

export const DEFAULT_AVAILABLE_DENOMS: number[] = DENOMINATION_SPECS.filter(
  (d) => d.defaultEnabled,
).map((d) => d.value);

export const ALL_DENOMS_DESC: number[] = DENOMINATION_SPECS.map((d) => d.value).sort(
  (a, b) => b - a,
);

export const QUICK_AMOUNT_PRESETS: number[] = [100, 200, 300, 500, 1000];

export interface RecipientGroup {
  id: string;
  name: string;
  /** Optional default gift amount (in whole pesos) pre-filled when adding to this group. */
  defaultAmount?: number;
  /** Optional preferred bill denominations inherited by members without an individual override. */
  preferredDenoms?: number[];
}

export interface Recipient {
  id: string;
  name: string;
  amount: number;
  groupId: string;
  /** Optional per-recipient bill lock override. */
  preferredDenoms?: number[];
  note?: string;
  isPacked?: boolean;
}

export interface PlannerState {
  schemaVersion: number;
  availableDenoms: number[];
  groups: RecipientGroup[];
  recipients: Recipient[];
  /** Optional total target budget cap (in whole pesos) compared against requested cash. */
  budgetCap?: number;
  slipNote: string;
  updatedAt: string;
}

export type RuleSource = 'person' | 'group' | 'global';

export interface RecipientBreakdown {
  recipient: Recipient;
  groupName: string;
  /** Map of denomination value -> number of bills assigned. */
  bills: Record<number, number>;
  /** Effective denominations after applying lock priority and intersecting with availableDenoms. */
  effectiveDenoms: number[];
  /** Which rule level determined the bill constraint. */
  ruleSource: RuleSource;
  /** Total pesos actually assigned in bills. */
  allocatedTotal: number;
  /** Total pesos that could not be allocated with allowed bills. */
  remainder: number;
  /** Total number of physical bills inside this envelope. */
  billCount: number;
  /** Optional explanation when a lock rule conflicts with globally disabled bills. */
  conflictReason?: string;
}

export interface DenomTotal {
  denom: number;
  count: number;
  subtotal: number;
}

export interface CalculationResult {
  items: RecipientBreakdown[];
  totalsByDenom: DenomTotal[];
  /** Total pesos allocated across all envelopes. */
  grandTotal: number;
  /** Total pesos originally budgeted across all recipients. */
  targetTotal: number;
  /** Sum of all unallocated remainders. */
  totalUnallocated: number;
  /** Total physical pieces of paper/polymer bills to withdraw. */
  totalBillCount: number;
  /** Count of recipients with any unallocated remainder > 0. */
  warningCount: number;
  /** Count of recipients marked as packed. */
  packedCount: number;
}
