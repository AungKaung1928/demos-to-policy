/// <reference types="node" />
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { sd } from './seeds'
import { rows } from './valloss'

describe('chapter 3 data: validation loss vs rollout success', () => {
  it('has the two measured policies', () => {
    expect(rows.map((r) => r.policy)).toEqual(['ImagePolicy', 'ACTLite'])
  })

  it('the lower-loss policy is the less successful one (the chapter claim)', () => {
    const [img, act] = rows
    expect(img.valL1).toBeLessThan(act.valL1)
    expect(img.success).toBeLessThan(act.success)
    expect(act.valL1 / img.valL1).toBeGreaterThan(3)
  })

  it('success values are rates', () => {
    for (const r of rows) {
      expect(r.success).toBeGreaterThanOrEqual(0)
      expect(r.success).toBeLessThanOrEqual(1)
    }
  })
})

// Sibling source repo on the author's machine; CI has no copy, so the cross-check skips there.
const IL = join(import.meta.dirname, '../../../ml/so-arm100-il')
describe('measured success rates match the run files, evaluation seeds 1-4', () => {
  it.skipIf(!existsSync(IL))('single-step and chunk policy on nominal physics', () => {
    const files = { ImagePolicy: 'runs/eval_bc_image_lift.json', ACTLite: 'runs/eval_bc_act_lift.json' } as Record<string, string>
    for (const row of rows) {
      const src = execFileSync('git', ['-C', IL, 'show', `b99f24b:${files[row.policy]}`], { encoding: 'utf8' })
      const cell = JSON.parse(src).results.nominal as { seeds: number[]; per_seed: number[] }
      const x = cell.per_seed.filter((_, i) => cell.seeds[i] > 0)
      expect(x).toHaveLength(4)
      const m = x.reduce((a, b) => a + b, 0) / x.length
      expect(Math.abs(row.success - m), row.policy).toBeLessThanOrEqual(0.0051)
      expect(row.successSd).toBe(Number(sd(x).toFixed(2)))
    }
  })
})
