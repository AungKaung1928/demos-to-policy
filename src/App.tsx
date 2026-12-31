import { useEffect, useState } from 'react'
import { rows, source } from './data/valloss'
import { fair } from './data/chunk'
import { ChunkChapter } from './ChunkChapter'
import { CompoundChapter } from './CompoundChapter'
import { LanguageChapter } from './LanguageChapter'
import { SeedsChapter } from './SeedsChapter'
import { LangContext, initialLang, saveLang } from './i18n'
import type { Lang } from './i18n'
import { usePageKeys } from './pageKeys'
import { Words } from './Words'

type Metric = 'loss' | 'success'

const T = {
  en: {
    eyebrow: 'Chapter 3',
    title: 'Validation loss lies',
    intro:
      'Two policies learn to lift a cube from the same 200 demonstrations. One predicts the next action, the other a chunk of 20. Rank them by validation loss and the single-step policy wins by 3.6×. Rank them by what the arm actually does and it loses, 0.06 against 0.75.',
    rank: 'Rank by',
    loss: 'Validation loss (lower looks better)',
    success: 'Lift success (higher is better)',
    lossShort: 'Validation loss',
    successShort: 'Lift success',
    best: 'ranked first',
    table: 'Both numbers',
    cols: ['Policy', 'Output', 'Val L1', 'Lift success'],
    why: 'Validation loss scores one prediction at a time against the demonstrator. On the arm, small errors push the policy into states the demonstrations never showed, and the loss says nothing about those. Why the chunk policy lifts more is not separated here: it is a different network, it trains on 20 future steps, and it averages overlapping predictions. Lesson: rank policies by rollouts, not by loss.',
    caveat:
      `Simulated SO-100 arm, nominal physics, 100 episodes × 4 evaluation seeds, one training seed per policy. Corrected on 2026-12-23: a fifth evaluation seed reused the scenes of the demonstrations and is left out. Val L1 on normalised actions, final epoch. The two losses are not on the same footing: the chunk loss is a mean over 20 future steps, so the ratio means little. A fair comparison flips too: with the same network and the loss of the current action only, the one-action version has the lower loss for each of 3 training seeds (mean ${fair.loss1.toFixed(3)} against ${fair.loss20.toFixed(3)}) and lifts less (${fair.lift1.toFixed(2)} against ${fair.lift20.toFixed(2)}). Corrected on 2026-12-31: the text said that the chunk policy commits to 20 actions and so decides less often; it predicts again at every step.`,
    lang: 'Language',
    keys: 'Keys: ← → previous or next chapter · H top of the page · L Japanese · Esc leaves a slider',
    contents: 'Chapters',
    toc: [
      ['compound', 'Small mistakes compound'],
      ['chunk', 'Predict a chunk'],
      ['valloss', 'Validation loss lies'],
      ['seeds', 'One seed is an anecdote'],
      ['language', 'An ablation with no power'],
    ],
  },
  ja: {
    eyebrow: '第 3 章',
    title: '検証ロスはうそをつく',
    intro:
      '同じ 200 本のデモから、2 つの方策がキューブの持ち上げを学びます。一方は次の 1 アクションを、もう一方は 20 アクションのチャンクを予測します。検証ロスで並べると 1 ステップの方策が 3.6 倍良く見えます。アームが実際にどう動くかで並べると、0.06 対 0.75 で負けます。',
    rank: '並べ替えの基準',
    loss: '検証ロス (低いほど良く見える)',
    success: '持ち上げ成功率 (高いほど良い)',
    lossShort: '検証ロス',
    successShort: '持ち上げ成功率',
    best: '1 位',
    table: '両方の数値',
    cols: ['方策', '出力', '検証 L1', '持ち上げ成功率'],
    why: '検証ロスは、予測を 1 回ずつデモと比べて採点します。アーム上では小さな誤差が積み重なり、デモにない状態へ方策を押し出します。ロスはその状態について何も教えてくれません。チャンク方策のほうがよく持ち上げる理由は、ここでは切り分けていません。ネットワークが違い、20 ステップ先まで学習し、重なった予測を平均しているからです。教訓: 方策はロスではなくロールアウトで比べること。',
    caveat:
      `シミュレーションの SO-100 アーム、標準の物理、100 エピソード × 評価シード 4、方策ごとに学習シード 1。2026-12-23 に訂正: 5 つ目の評価シードはデモと同じ場面を使っていたため除きました。検証 L1 は正規化したアクションでの最終エポックの値です。2 つのロスは同じ土俵ではありません。チャンクのロスは 20 ステップ先までの平均なので、比にはあまり意味がありません。公平に比べても順位は逆転します。同じネットワークで現在のアクションだけのロスを見ると、3 つの学習シードすべてで 1 アクションのほうがロスは低く (平均 ${fair.loss1.toFixed(3)} 対 ${fair.loss20.toFixed(3)})、持ち上げ成功率も低くなります (${fair.lift1.toFixed(2)} 対 ${fair.lift20.toFixed(2)})。2026-12-31 に訂正: チャンク方策は 20 アクション先まで決めるので判断が減ると書いていましたが、実際には毎ステップ予測し直します。`,
    lang: '表示言語',
    keys: 'キー: ← → 前後の章 · H ページの先頭 · L 英語 · Esc スライダーから出る',
    contents: '章',
    toc: [
      ['compound', '小さなミスは積み重なる'],
      ['chunk', 'チャンクで予測する'],
      ['valloss', '検証ロスはうそをつく'],
      ['seeds', 'シード 1 つは逸話にすぎない'],
      ['language', '検出力のないアブレーション'],
    ],
  },
}

const OUTPUT = { en: ['1 action', 'chunk of 20 actions'], ja: ['1 アクション', '20 アクションのチャンク'] }

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [metric, setMetric] = useState<Metric>('loss')
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  const t = T[lang]
  const pick = (l: Lang) => {
    setLang(l)
    saveLang(l)
  }
  usePageKeys(t.toc.map(([id]) => id), () => pick(lang === 'en' ? 'ja' : 'en'))
  const value = (i: number) => (metric === 'loss' ? rows[i].valL1 : rows[i].success)
  const order = rows
    .map((_, i) => i)
    .sort((a, b) => (metric === 'loss' ? value(a) - value(b) : value(b) - value(a)))
  const max = Math.max(...rows.map((_, i) => value(i)))
  return (
    <LangContext.Provider value={lang}>
      <div className="page">
        <header className="top">
          <p className="brand">Demos to Policy</p>
          <div className="lang" role="group" aria-label={t.lang}>
            {(['en', 'ja'] as const).map((l) => (
              <button key={l} id={`lang-${l}`} type="button" aria-pressed={lang === l} onClick={() => pick(l)}>
                {l === 'en' ? 'EN' : '日本語'}
              </button>
            ))}
          </div>
        </header>
        <nav aria-label={t.contents}>
          <ol className="toc">
            {t.toc.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ol>
        </nav>
        <main>
          <CompoundChapter />
          <ChunkChapter />
          <section className="intro chapter-break" id="valloss">
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
            <Words chapter="valloss" />
          </section>

          <section className="panel" aria-labelledby="rank-h">
            <h2 id="rank-h">{metric === 'loss' ? t.loss : t.success}</h2>
            <div className="seg" role="group" aria-label={t.rank}>
              <button id="rank-loss" type="button" aria-pressed={metric === 'loss'} onClick={() => setMetric('loss')}>
                {t.lossShort}
              </button>
              <button
                id="rank-success"
                type="button"
                aria-pressed={metric === 'success'}
                onClick={() => setMetric('success')}
              >
                {t.successShort}
              </button>
            </div>
            <ul className="bars">
              {order.map((i, rank) => (
                <li key={rows[i].policy}>
                  <span className="bar-label">
                    {rows[i].policy}
                    {rank === 0 ? ` · ${t.best}` : ''}
                  </span>
                  <span className="bar-track">
                    <span className={rank === 0 ? 'bar win' : 'bar'} style={{ width: `${(value(i) / max) * 100}%` }} />
                  </span>
                  <span className="bar-value num">{metric === 'loss' ? value(i).toFixed(4) : value(i).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <p className="muted">{t.why}</p>
          </section>

          <section className="panel" aria-labelledby="table-h">
            <h2 id="table-h">{t.table}</h2>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {t.cols.map((c, i) => (
                      <th key={c} scope="col" className={i > 1 ? 'num' : undefined}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.policy}>
                      <th scope="row">{r.policy}</th>
                      <td>{OUTPUT[lang][i]}</td>
                      <td className="num">{r.valL1.toFixed(4)}</td>
                      <td className="num">
                        {r.success.toFixed(2)} ± {r.successSd.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted">{t.caveat}</p>
            <p className="muted">
              <a href={`https://${source.ref}`} lang="en">
                {source.label}
              </a>
            </p>
          </section>
          <SeedsChapter />
          <LanguageChapter />
        </main>
        <p className="muted page-keys">{t.keys}</p>
      </div>
    </LangContext.Provider>
  )
}
