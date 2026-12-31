import { useState } from 'react'
import { encoders, rangesOverlap, source, splits } from './data/language'
import type { Split } from './data/language'
import { useLang } from './i18n'
import { Words } from './Words'

const MAX = 0.25 // axis top, success rate

const T = {
  en: {
    eyebrow: 'Chapter 5',
    title: 'An ablation with no power',
    intro:
      'A small language-conditioned policy, trained three ways: two text encoders with FiLM conditioning, and one without FiLM. Which one is best? At a base success of 3–13%, the data cannot say.',
    split: 'Instructions',
    names: {
      seen: 'Seen (training templates)',
      paraphrase: 'Paraphrase (held-out templates)',
      combo: 'Combo (held-out task + colour)',
    } as Record<Split, string>,
    chart: 'Success, mean ± sd over 3 or 4 evaluation seeds',
    inside: 'The ± sd ranges of all three encoders overlap here, and each has one training seed: this ranking could be noise.',
    outside: 'The ± sd ranges do not all overlap here.',
    note: 'Held-out combinations of task and colour score lowest for every encoder (0.03–0.04). But that split has no reach task, the easiest one. Without reach, the seen split also drops to 0.01–0.04, so most of the fall comes from the mix of tasks, not from the new pairs. The comparison between encoders only becomes a test once the base policy works; a fix to the data comes before an ablation.',
    caveat:
      'Simulated SO-100 arm, 4 tasks pooled, 20 episodes × 3 or 4 evaluation seeds per (task, colour) cell, one training seed per encoder, 162 training episodes. Corrected on 2026-12-23: evaluation seeds that reuse a scene from the training demonstrations are left out. The axis stops at 0.25.',
  },
  ja: {
    eyebrow: '第 5 章',
    title: '検出力のないアブレーション',
    intro:
      '言語で条件づけた小さな方策を 3 通りに学習します。FiLM 条件づけ付きの 2 種類のテキストエンコーダと、FiLM なしの 1 種類です。どれが一番良いか。基本の成功率が 3–13% では、データからは言えません。',
    split: '指示文',
    names: {
      seen: '既知 (学習時のテンプレート)',
      paraphrase: '言い換え (未使用のテンプレート)',
      combo: '組み合わせ (未使用のタスク × 色)',
    } as Record<Split, string>,
    chart: '成功率 (評価シード 3〜4 つの平均 ± 標準偏差)',
    inside: 'ここでは 3 つのエンコーダの ± 標準偏差の範囲が重なり、学習シードも 1 つずつです。順位はノイズかもしれません。',
    outside: 'ここでは ± 標準偏差の範囲がすべては重なりません。',
    note: '未使用のタスクと色の組み合わせは、どのエンコーダでも一番低い成功率です (0.03–0.04)。ただし、この分割には一番易しい reach がありません。reach を除くと既知の指示でも 0.01–0.04 まで下がるので、低下の大部分は新しい組み合わせではなくタスクの構成によるものです。エンコーダの比較は、基本の方策が動くようになって初めて検定になります。アブレーションの前にデータを直すべきです。',
    caveat:
      'シミュレーションの SO-100 アーム、4 タスクをまとめて集計、(タスク, 色) ごとに 20 エピソード × 評価シード 3〜4、エンコーダごとに学習シード 1、学習エピソード 162。2026-12-23 に訂正: 学習デモと同じ場面を使う評価シードは除きました。軸の上限は 0.25 です。',
  },
}

export function LanguageChapter() {
  const t = T[useLang()]
  const [split, setSplit] = useState<Split>('seen')
  const pct = (v: number) => `${(Math.min(Math.max(v, 0), MAX) / MAX) * 100}%`
  return (
    <>
      <section className="intro chapter-break" id="language">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <Words chapter="language" />
      </section>
      <section className="panel" aria-labelledby="lang-h">
        <h2 id="lang-h">{t.chart}</h2>
        <div className="seg seg-wrap" role="group" aria-label={t.split}>
          {splits.map((s) => (
            <button key={s} id={`split-${s}`} type="button" aria-pressed={split === s} onClick={() => setSplit(s)}>
              {t.names[s]}
            </button>
          ))}
        </div>
        <ul className="bars wide-value">
          {encoders.map((e) => {
            const [m, sd] = e.score[split]
            return (
              <li key={e.id}>
                <span className="bar-label" lang="en">
                  {e.label}
                </span>
                <span className="bar-track">
                  <span className="bar win" style={{ width: pct(m) }} />
                  <span className="bar-sd" style={{ left: pct(m - sd), width: `calc(${pct(m + sd)} - ${pct(m - sd)})` }} />
                </span>
                <span className="bar-value num">
                  {m.toFixed(3)} ± {sd.toFixed(3)}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="readout">{rangesOverlap(split) ? t.inside : t.outside}</p>
        <p className="muted">{t.note}</p>
        <p className="muted">{t.caveat}</p>
        <p className="muted">
          <a href={`https://${source.ref}`} lang="en">
            {source.label}
          </a>
        </p>
      </section>
    </>
  )
}
