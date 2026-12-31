// The terms of the chapters in plain words, for a reader who meets them for the first time.
type Entry = { en: [term: string, meaning: string]; ja: [term: string, meaning: string] }

export const WORDS = {
  policy: {
    en: ['Policy', 'the trained network that decides what the robot does next, from what it senses now.'],
    ja: ['方策', '今のセンサー情報から、ロボットの次の動きを決める学習済みのネットワーク。'],
  },
  expert: {
    en: ['Scripted expert', 'a hand-written program that lifts the cube using its exact position. It recorded the demonstrations.'],
    ja: ['スクリプトのエキスパート', 'キューブの正確な位置を使って持ち上げる、手書きのプログラム。デモはこれで記録しました。'],
  },
  cloning: {
    en: ['Behaviour cloning', 'training a policy to copy the action of the expert in each recorded state.'],
    ja: ['行動クローニング', '記録した各状態で、エキスパートの行動をまねるように方策を学習すること。'],
  },
  dagger: {
    en: ['DAgger', 'the policy drives, the expert says what it would have done in those states, and the policy is trained again with them.'],
    ja: ['DAgger', '方策に動かさせ、たどり着いた状態でエキスパートの行動を記録し、それを加えて学習し直す方法。'],
  },
  episode: {
    en: ['Episode, step', 'an episode is one attempt at the task. It is cut into short time steps, with one command per step.'],
    ja: ['エピソード、ステップ', 'エピソードは課題への 1 回の挑戦です。短い時間のステップに分かれ、ステップごとに指令を 1 つ出します。'],
  },
  bound: {
    en: ['Upper bound', 'the theory says that it cannot be worse than this. The real value can be far lower.'],
    ja: ['上界', '理論上、これより悪くはならないという値。実際の値はずっと小さいことがあります。'],
  },
  proprio: {
    en: ['Proprioception', 'what the robot measures in itself, such as its joint angles. No camera.'],
    ja: ['固有受容', '関節の角度など、ロボットが自分自身について測る値。カメラは含みません。'],
  },
  nominal: {
    en: ['Nominal physics', 'the simulator settings used for the demonstrations: normal cube, normal motors, no added delay.'],
    ja: ['標準の物理', 'デモと同じシミュレータの設定。普通のキューブとモーターで、遅延は加えません。'],
  },
  seed: {
    en: ['Seed', 'the number that starts the random draws. A training seed changes how a network is trained; an evaluation seed changes the test scenes.'],
    ja: ['シード', '乱数の出発点になる数。学習シードは学習のしかたを、評価シードはテストの場面を変えます。'],
  },
  epoch: {
    en: ['Epoch', 'one pass of the training through all the demonstrations.'],
    ja: ['エポック', 'すべてのデモを 1 回ずつ学習に使うこと。'],
  },
  rollout: {
    en: ['Rollout', 'letting the policy drive the robot from start to end, here in simulation.'],
    ja: ['ロールアウト', '方策にロボットを最初から最後まで動かさせること。ここではシミュレーションです。'],
  },
  chunk: {
    en: ['Action chunk', 'several future commands predicted at once, here 20 steps.'],
    ja: ['アクションのチャンク', 'まとめて予測した、この先の複数の指令。ここでは 20 ステップ分です。'],
  },
  horizon: {
    en: ['Horizon', 'how many decisions follow each other in one episode.'],
    ja: ['ホライズン', '1 つのエピソードで続けて行う判断の数。'],
  },
  act: {
    en: ['ACT, ACTLite', 'ACT is a published method that predicts action chunks. ACTLite is the small version of it used here.'],
    ja: ['ACT、ACTLite', 'ACT はアクションのチャンクを予測する、論文で発表された方法。ACTLite はここで使う小さな版です。'],
  },
  latency: {
    en: ['Action latency', 'the delay between a command and the moment the motor receives it.'],
    ja: ['アクションの遅延', '指令を出してからモーターに届くまでの遅れ。'],
  },
  valloss: {
    en: ['Validation loss', 'the prediction error on demonstrations that were kept out of the training.'],
    ja: ['検証ロス', '学習に使わず取っておいたデモでの、予測の誤差。'],
  },
  l1: {
    en: ['L1', 'the average size of the error, without its sign. Here in normalised units: each command is scaled to a similar range first.'],
    ja: ['L1', '符号を除いた誤差の平均。ここでは、各指令を同じくらいの範囲にそろえた (正規化した) 単位です。'],
  },
  imagepolicy: {
    en: ['ImagePolicy', 'the policy here that sees the camera image and the joints and predicts one command.'],
    ja: ['ImagePolicy', 'カメラ画像と関節の値を見て、指令を 1 つ予測する方策。'],
  },
  sd: {
    en: ['± (standard deviation)', 'how far the runs typically lie from their average.'],
    ja: ['± (標準偏差)', '各回の値が平均からどのくらい離れているかの目安。'],
  },
  ablation: {
    en: ['Ablation', 'the same training with one part changed or removed, to see what that part does.'],
    ja: ['アブレーション', '部品を 1 つ変えるか外して同じ学習をし、その部品の働きを調べること。'],
  },
  power: {
    en: ['Power', 'the chance that a test finds a difference that is really there. With few successes and few seeds it is low.'],
    ja: ['検出力', '本当にある差を実験で見つけられる確率。成功やシードが少ないと低くなります。'],
  },
  encoder: {
    en: ['Text encoder', 'the part that turns the instruction into numbers. MiniLM is a ready-made language model; the hashed bag of words only counts words and pairs of neighbouring words, without their meaning.'],
    ja: ['テキストエンコーダ', '指示文を数値に変える部分。MiniLM は既製の言語モデルで、hashed bag of words は単語と隣り合う 2 語の組を数えるだけで、意味は見ません。'],
  },
  film: {
    en: ['FiLM', 'a way to let the instruction scale and shift the image features inside the network.'],
    ja: ['FiLM', '指示文によって、ネットワーク内部の画像の特徴を拡大・縮小し、ずらす方法。'],
  },
  split: {
    en: ['Split, held-out', 'a split is a group of test instructions. Held-out means that the training never used them.'],
    ja: ['分割、未使用', '分割はテスト用の指示文のグループ。未使用とは、学習で使っていないという意味です。'],
  },
} satisfies Record<string, Entry>

type Word = keyof typeof WORDS
export type Chapter = 'compound' | 'chunk' | 'valloss' | 'seeds' | 'language'

export const WORDS_OF: Record<Chapter, Word[]> = {
  compound: ['policy', 'expert', 'cloning', 'dagger', 'episode', 'bound', 'proprio', 'nominal', 'seed', 'epoch', 'rollout'],
  chunk: ['chunk', 'horizon', 'bound', 'act', 'nominal', 'latency', 'seed'],
  valloss: ['valloss', 'l1', 'imagepolicy', 'act', 'rollout', 'nominal', 'seed'],
  seeds: ['seed', 'epoch', 'sd', 'act'],
  language: ['ablation', 'power', 'encoder', 'film', 'split', 'sd', 'seed'],
}
