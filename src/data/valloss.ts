// so-arm100-il README and docs/DETAILS.md, measured 2026-09: 200 demos, 30 epochs,
// 4 threads; success = lift, nominal physics, 100 episodes x 4 evaluation seeds, one training seed.
// Val L1 is on normalised actions, final epoch.
export interface Row {
  policy: string
  valL1: number
  success: number
  successSd: number
}

export const rows: Row[] = [
  { policy: 'ImagePolicy', valL1: 0.0339, success: 0.06, successSd: 0.01 },
  { policy: 'ACTLite', valL1: 0.1229, success: 0.75, successSd: 0.03 },
]

export const source = { label: 'so-arm100-il README, results', ref: 'github.com/AungKaung1928/so-arm100-il' }
