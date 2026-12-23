/// <reference types="node" />
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { encoders, rangesOverlap, splits } from './language'

// Sibling source repo on the author's machine; CI has no copy, so the cross-check skips there.
const VLA = join(import.meta.dirname, '../../../ml/so-arm100-vla')
type Rate = { success_rate: number; success_std_mean: number; by_task: Record<string, number> }

describe('chapter 5 data: language splits and the encoder ablation', () => {
  it.skipIf(!existsSync(VLA))('matches runs/scene_overlap.json at the recorded commit', () => {
    const src = execFileSync('git', ['-C', VLA, 'show', '0a9317f:runs/scene_overlap.json'], { encoding: 'utf8' })
    const clean = JSON.parse(src).clean as Record<string, Record<string, Rate>>
    const id: Record<string, string> = { 'minilm-film': 'minilm', hashed: 'hash', 'minilm-nofilm': 'minilm_nofilm' }
    for (const e of encoders) for (const s of splits) {
      const c = clean[id[e.id]][s]
      expect(e.score[s], `${e.id} ${s}`).toEqual([Number(c.success_rate.toFixed(3)), Number(c.success_std_mean.toFixed(3))])
    }
    // "Without reach, the seen split also drops to 0.01-0.04": push, lift and pick_place have 2 pairs each on seen
    const noReach = encoders.map((e) => { const t = clean[id[e.id]].seen.by_task; return (t.push + t.lift + t.pick_place) / 3 })
    expect([Math.min(...noReach), Math.max(...noReach)].map((x) => x.toFixed(2))).toEqual(['0.01', '0.04'])
  })

  it('README claim: the mean ± sd ranges of all rows overlap, on every split', () => {
    for (const s of splits) expect(rangesOverlap(s), s).toBe(true)
  })

  it('held-out pairs (combo) score lowest for every encoder', () => {
    for (const e of encoders) {
      expect(e.score.combo[0]).toBeLessThan(e.score.paraphrase[0])
      expect(e.score.paraphrase[0]).toBeLessThanOrEqual(e.score.seen[0])
    }
  })

  it('the text: 3-13 % base success, combo 0.03-0.04', () => {
    const all = encoders.flatMap((e) => splits.map((s) => e.score[s][0]))
    expect([Math.min(...all), Math.max(...all)].map((x) => Math.round(x * 100))).toEqual([3, 13])
    const combo = encoders.map((e) => e.score.combo[0])
    expect([Math.min(...combo), Math.max(...combo)].map((x) => x.toFixed(2))).toEqual(['0.03', '0.04'])
  })
})
