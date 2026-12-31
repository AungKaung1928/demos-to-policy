// so-arm100-il at 6085a52. Lift success, 200 demonstrations, 30 epochs.
// cells: ACTLite (chunk of 20), one training seed, 100 episodes x evaluation seeds 1-4, mean and sd over the seeds.
// heavy and small were measured again on 2026-12-28: before, the bench left MuJoCo's contact fields at the nominal cube.
export const cells = [
  { id: 'nominal', chunk: [0.75, 0.03] },
  { id: 'heavy', chunk: [0.41, 0.04] },
  { id: 'small', chunk: [0.41, 0.03] },
  { id: 'laggy', chunk: [0.64, 0.02] },
  { id: 'weak', chunk: [0.7, 0.04] },
] as const

// Scripted expert on the same cells, 100 episodes x 5 evaluation seeds.
export const expert = { nominal: 0.93, heavy: 0.61, small: 0.7 }

// runs/multiseed_table.json: the same network with a chunk of 20 or 1, 16 training seeds each, 100 new scenes per run.
export const seeds16 = { chunk20: 0.48, chunk1: 0.1, min: 0.06, max: 0.87, wins: 14, n: 16 }

// runs/chunk_ablation.json, mean of 3 training seeds: L1 of the current action only, and lift success.
export const fair = { loss1: 0.028, loss20: 0.046, lift1: 0.08, lift20: 0.58 }
