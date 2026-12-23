// so-arm100-il runs/scaling_act_fresh.json: ACTLite, 200 demonstrations, 20 epochs, training
// seeds 0 to 5 in order, lift success over 50 evaluation episodes each on scenes that are not in the
// demonstrations. The same networks scored 0.12 to 0.92 on demonstration scenes.
export const seeds = [0.58, 0.32, 0.6, 0.08, 0.58, 0.14]

export function mean(x: number[]): number {
  return x.reduce((a, b) => a + b, 0) / x.length
}

/** Sample standard deviation (n - 1), as in the 0.38 ± 0.24 of docs/DETAILS.md. */
export function sd(x: number[]): number {
  const m = mean(x)
  return Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (x.length - 1))
}

export const source = { label: 'so-arm100-il README, scaling curve', ref: 'github.com/AungKaung1928/so-arm100-il' }
