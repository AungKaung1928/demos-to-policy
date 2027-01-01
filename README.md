# Demos to Policy

Five questions about the numbers of imitation-learned robot policies, each answered with a measured result you can play with. **https://demos-to-policy.vercel.app**

<img src=".github/media/overview.webp" width="720" alt="Chapter 1, Small mistakes compound: sliders for per-step error and episode length, bars for the behaviour-cloning and DAgger bounds">

- **Do small mistakes compound?** The behaviour-cloning vs DAgger bounds as an illustration, then the measured 0.06 vs 0.12.
- **Why predict a chunk of actions?** The shorter-horizon argument, then the measurement: 0.48 for 20-action chunks (overlapping predictions averaged) against 0.10 for one action, with the same network and 16 training seeds each, and one chunk policy under shifted physics.
- **Can validation loss lie?** A single-step policy with 3.6x lower loss lifts the cube 0.06 of the time; a 20-action chunk policy, 0.75 in one of its better training runs.
- **Is one seed enough?** Six training runs of one recipe land anywhere from 0.08 to 0.60 on scenes outside the demonstrations.
- **Can an ablation prove nothing?** Three language policies have overlapping spreads at 3-13% success.

Measured in [so-arm100-il](https://github.com/AungKaung1928/so-arm100-il) and [so-arm100-vla](https://github.com/AungKaung1928/so-arm100-vla), a simulated SO-100 arm (no real arm). Bound formulas: Ross & Bagnell 2010; Ross, Gordon & Bagnell 2011 (arXiv 1011.0686). English and Japanese. MIT licence.
