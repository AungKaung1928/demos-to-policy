import { useState } from 'react'
import { cells, expert, seeds16 } from './data/chunk'
import { bcBound } from './lib/bounds'
import { useLang } from './i18n'
import { Words } from './Words'

const KS = [1, 2, 5, 10, 20]
const EPISODE = 200 // steps, illustration only
const EPS = 0.001 // per-decision error, illustration only

const T = {
  en: {
    eyebrow: 'Chapter 2',
    title: 'Predict a chunk, decide less often',
    intro:
      'If the policy outputs the next k actions at once and executes them, it makes T / k decisions per episode instead of T. Fewer decisions means fewer chances to drift off the demonstrations: the ACT paper argues chunking shrinks the effective horizon k-fold.',
    illus: `Illustration, not measured: ${EPISODE}-step episode, error ${EPS} per decision, behaviour-cloning bound on the shortened horizon`,
    k: 'Chunk length k:',
    decisions: 'Decisions per episode',
    bound: 'Bound on extra mistakes, (T/k)²ε',
    measured: 'Measured: the chunk-of-20 policy under shifted physics, lift success',
    cells: { nominal: 'Nominal physics', heavy: 'Heavier cube', small: 'Smaller cube', laggy: 'Action latency', weak: 'Weaker motors' },
    note: `The policy measured here does not run its chunks as in the illustration. It predicts a new chunk at every step and averages the overlapping ones, so it still reacts at every step, and T / k does not describe it. With the same network and ${seeds16.n} training seeds each, a chunk of 20 lifts the cube ${seeds16.chunk20.toFixed(2)} of the time and one action ${seeds16.chunk1.toFixed(2)}. The bars show one run, one of the better ones. It loses most on the heavier and the smaller cube, 0.41 on both. The scripted expert drops there too, from ${expert.nominal.toFixed(2)} to ${expert.heavy.toFixed(2)} and ${expert.small.toFixed(2)}.`,
    caveat:
      'so-arm100-il ACTLite, 200 demonstrations, one training seed, 100 episodes × 4 evaluation seeds. Corrected on 2026-12-23: a fifth evaluation seed reused the scenes of the demonstrations and is left out. On latency and weaker motors the expert loses at most 0.01. Corrected on 2026-12-31: the smaller cube was measured again after a fault in the simulator setup (it was 0.39, the expert 0.73) and the heavier cube is added. The text also said that the policy does not react for 20 steps, which is not how it runs.',
    src: 'Zhao et al. 2023, ACT',
  },
  ja: {
    eyebrow: '第 2 章',
    title: 'チャンクで予測し、判断の回数を減らす',
    intro:
      '方策が次の k 個のアクションをまとめて出力して実行すると、1 エピソードの判断回数は T 回ではなく T / k 回になります。判断が減れば、デモから外れる機会も減ります。ACT の論文は、チャンク化で実効的なホライズンが k 分の 1 になると論じています。',
    illus: `説明用 (計測値ではありません): ${EPISODE} ステップのエピソード、判断 1 回あたりの誤り率 ${EPS}、短くなったホライズンでの行動クローニングの上界`,
    k: 'チャンク長 k:',
    decisions: 'エピソードあたりの判断回数',
    bound: '余分なミスの上界 (T/k)²ε',
    measured: '計測値: 20 アクションのチャンク方策を物理を変えて評価 (持ち上げ成功率)',
    cells: { nominal: '標準の物理', heavy: '重いキューブ', small: '小さいキューブ', laggy: 'アクションの遅延', weak: '弱いモーター' },
    note: `ここで計測した方策は、上の説明図のようにはチャンクを実行しません。毎ステップ新しいチャンクを予測し、重なった予測を平均します。そのため毎ステップ反応しており、T / k は当てはまりません。同じネットワークをそれぞれ学習シード ${seeds16.n} 個で比べると、持ち上げ成功率は 20 アクションのチャンクで ${seeds16.chunk20.toFixed(2)}、1 アクションで ${seeds16.chunk1.toFixed(2)} です。棒グラフは 1 回の学習の結果で、良いほうの 1 つです。低下が大きいのは重いキューブと小さいキューブで、どちらも 0.41 です。スクリプトのエキスパートもそこでは ${expert.nominal.toFixed(2)} から ${expert.heavy.toFixed(2)} と ${expert.small.toFixed(2)} に下がります。`,
    caveat:
      'so-arm100-il の ACTLite、デモ 200 本、学習シード 1、100 エピソード × 評価シード 4。2026-12-23 に訂正: 5 つ目の評価シードはデモと同じ場面を使っていたため除きました。遅延と弱いモーターでは、エキスパートの低下は最大 0.01 です。2026-12-31 に訂正: シミュレータの設定の誤りを直し、小さいキューブを計測し直しました (以前は 0.39、エキスパートは 0.73)。重いキューブも追加しました。また、方策が 20 ステップの間反応しないという説明は、実際の動きと違っていました。',
    src: 'Zhao et al. 2023, ACT',
  },
}

export function ChunkChapter() {
  const t = T[useLang()]
  const [ki, setKi] = useState(0)
  const k = KS[ki]
  const decisions = EPISODE / k
  const bound = bcBound(EPS, decisions)
  const max = bcBound(EPS, EPISODE)
  return (
    <>
      <section className="intro chapter-break" id="chunk">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <Words chapter="chunk" />
      </section>
      <section className="panel" aria-labelledby="chunk-h">
        <h2 id="chunk-h">{t.bound}</h2>
        <p className="muted">{t.illus}</p>
        <div className="controls">
          <label>
            <span>
              {t.k} <b className="num">{k}</b>
            </span>
            <input type="range" min={0} max={KS.length - 1} step={1} value={ki} onChange={(e) => setKi(Number(e.target.value))} />
          </label>
        </div>
        <ul className="bars">
          <li>
            <span className="bar-label">{t.decisions}</span>
            <span className="bar-track">
              <span className="bar win" style={{ width: `${(decisions / EPISODE) * 100}%` }} />
            </span>
            <span className="bar-value num">{decisions}</span>
          </li>
          <li>
            <span className="bar-label">{t.bound}</span>
            <span className="bar-track">
              <span className="bar" style={{ width: `${(bound / max) * 100}%` }} />
            </span>
            <span className="bar-value num">{bound.toFixed(3)}</span>
          </li>
        </ul>
        <p className="muted">
          <a href="https://arxiv.org/abs/2304.13705" lang="en">
            {t.src}
          </a>
        </p>
      </section>
      <section className="panel" aria-labelledby="cells-h">
        <h2 id="cells-h">{t.measured}</h2>
        <ul className="bars wide-value">
          {cells.map((c) => (
            <li key={c.id}>
              <span className="bar-label">{t.cells[c.id]}</span>
              <span className="bar-track">
                <span className={c.id === 'small' || c.id === 'heavy' ? 'bar' : 'bar win'} style={{ width: `${c.chunk[0] * 100}%` }} />
              </span>
              <span className="bar-value num">
                {c.chunk[0].toFixed(2)} ± {c.chunk[1].toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
        <p className="muted">{t.note}</p>
        <p className="muted">{t.caveat}</p>
        <p className="muted">
          <a href="https://github.com/AungKaung1928/so-arm100-il" lang="en">
            so-arm100-il README, results
          </a>
        </p>
      </section>
    </>
  )
}
