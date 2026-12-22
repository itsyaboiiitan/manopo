import {
  DEFAULT_AVAILABLE_DENOMS,
  PlannerState,
  Recipient,
  RecipientGroup,
} from '../types';

export const SAMPLE_GROUPS: RecipientGroup[] = [
  {
    id: 'grp-inaanak',
    name: 'Inaanak',
    defaultAmount: 300,
    preferredDenoms: [100],
  },
  {
    id: 'grp-cousins',
    name: 'Cousins & Niblings',
  },
  {
    id: 'grp-elders',
    name: 'Lolo, Lola & Elders',
    defaultAmount: 1000,
    preferredDenoms: [1000, 500],
  },
  {
    id: 'grp-helpers',
    name: 'Household Helpers',
  },
];

export const SAMPLE_RECIPIENTS: Recipient[] = [
  {
    id: 'rec-1',
    name: 'Juan Miguel',
    amount: 300,
    groupId: 'grp-inaanak',
    note: 'Crisp ampao',
    isPacked: true,
  },
  {
    id: 'rec-2',
    name: 'Sofia Cruz',
    amount: 300,
    groupId: 'grp-inaanak',
    isPacked: true,
  },
  {
    id: 'rec-3',
    name: 'Mateo Reyes',
    amount: 250,
    groupId: 'grp-inaanak',
    note: 'Check remainder demo',
    isPacked: false,
  },
  {
    id: 'rec-4',
    name: 'Chloe Santos',
    amount: 500,
    groupId: 'grp-inaanak',
    isPacked: false,
  },
  {
    id: 'rec-5',
    name: 'Bea Villanueva',
    amount: 300,
    groupId: 'grp-cousins',
    preferredDenoms: [100],
    note: 'Likes smaller bills',
    isPacked: true,
  },
  {
    id: 'rec-6',
    name: 'Marco Dizon',
    amount: 200,
    groupId: 'grp-cousins',
    isPacked: false,
  },
  {
    id: 'rec-7',
    name: 'Tita Elena',
    amount: 1000,
    groupId: 'grp-elders',
    isPacked: false,
  },
  {
    id: 'rec-8',
    name: 'Lolo Ramon',
    amount: 2000,
    groupId: 'grp-elders',
    isPacked: false,
  },
  {
    id: 'rec-9',
    name: 'Ate Maricris',
    amount: 1500,
    groupId: 'grp-helpers',
    isPacked: true,
  },
  {
    id: 'rec-10',
    name: 'Kuya Jun (Driver)',
    amount: 1500,
    groupId: 'grp-helpers',
    isPacked: false,
  },
];

export function createSamplePlannerState(): PlannerState {
  return {
    schemaVersion: 1,
    availableDenoms: [...DEFAULT_AVAILABLE_DENOMS],
    groups: SAMPLE_GROUPS.map((g) => ({
      ...g,
      preferredDenoms: g.preferredDenoms ? [...g.preferredDenoms] : undefined,
    })),
    recipients: SAMPLE_RECIPIENTS.map((r) => ({
      ...r,
      preferredDenoms: r.preferredDenoms ? [...r.preferredDenoms] : undefined,
    })),
    slipNote: 'Request crisp/new bills if available (mix of polymer or clean paper notes).',
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyPlannerState(
  existingGroups?: RecipientGroup[],
  availableDenoms?: number[],
): PlannerState {
  return {
    schemaVersion: 1,
    availableDenoms: availableDenoms?.length
      ? [...availableDenoms]
      : [...DEFAULT_AVAILABLE_DENOMS],
    groups: existingGroups?.length
      ? existingGroups.map((g) => ({ ...g }))
      : [
          { id: 'grp-inaanak', name: 'Inaanak' },
          { id: 'grp-cousins', name: 'Cousins & Niblings' },
          { id: 'grp-elders', name: 'Elders' },
          { id: 'grp-helpers', name: 'Household Helpers' },
        ],
    recipients: [],
    slipNote: 'Request crisp/new bills if available.',
    updatedAt: new Date().toISOString(),
  };
}
