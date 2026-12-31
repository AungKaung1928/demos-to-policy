/// <reference types="node" />
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { cells, expert, fair, seeds16 } from './chunk'
import { mean, sd } from './seeds'

// Sibling source repo on the author's machine; CI has no copy, so the cross-check skips there.
const IL = join(import.meta.dirname, '../../../ml/so-arm100-il')
const run = (f: string) =>
  JSON.parse(execFileSync('git', ['-C', IL, 'show', `6085a52:runs/${f}.json`], { encoding: 'utf8', maxBuffer: 1 << 26 }))
const near = (shown: number, x: number, half = 0.0051) => expect(Math.abs(shown - x)).toBeLessThanOrEqual(half)

describe.skipIf(!existsSync(IL))('chunk numbers match the so-arm100-il run files', () => {
  it('the policy and the expert on shifted physics, evaluation seeds 1-4', () => {
    const r = run('eval_bc_act_lift').results as Record<string, { seeds: number[]; per_seed: number[] }>
    for (const c of cells) {
      const x = r[c.id].per_seed.filter((_, i) => r[c.id].seeds[i] > 0)
      expect(x).toHaveLength(4)
      near(c.chunk[0], mean(x))
      near(c.chunk[1], sd(x))
    }
    const e = run('expert_lift_bench').cells as Record<string, { success_rate: number }>
    for (const [id, v] of Object.entries(expert)) near(v, e[id].success_rate)
  })

  it('16 training seeds per chunk length, counted from the single runs', () => {
    const [one, twenty] = (run('multiseed_table').arms as { chunk: number; per_seed: number[] }[]).map((a) => a.per_seed)
    expect([one.length, twenty.length]).toEqual([seeds16.n, seeds16.n])
    near(seeds16.chunk1, mean(one))
    near(seeds16.chunk20, mean(twenty))
    near(seeds16.min, Math.min(...twenty))
    near(seeds16.max, Math.max(...twenty))
    expect(twenty.filter((v, i) => v > one[i])).toHaveLength(seeds16.wins)
  })

  it('same network, current action only: chunk 1 has the lower loss for every seed and lifts less', () => {
    type R = { chunk: number; val_l1_first_step: number; success: number }
    const rows = run('chunk_ablation').rows as R[]
    const [one, twenty] = [1, 20].map((k) => rows.filter((r) => r.chunk === k))
    expect([one.length, twenty.length]).toEqual([3, 3])
    one.forEach((r, i) => {
      expect(r.val_l1_first_step).toBeLessThan(twenty[i].val_l1_first_step)
      expect(r.success).toBeLessThan(twenty[i].success)
    })
    near(fair.loss1, mean(one.map((r) => r.val_l1_first_step)), 0.00051)
    near(fair.loss20, mean(twenty.map((r) => r.val_l1_first_step)), 0.00051)
    near(fair.lift1, mean(one.map((r) => r.success)))
    near(fair.lift20, mean(twenty.map((r) => r.success)))
  })
})
