# CoinLab – Coin Change DP Visualizer

A browser-based educational tool that solves the **minimum coin change problem** with dynamic programming and animates the DP table step by step. Built for a Design and Analysis of Algorithms (DAA) project.

## Features
- Custom coins and target amount, with validation (duplicates removed, negatives/invalid input rejected, zero target and impossible amounts handled)
- Play, Pause, Next, Previous, Reset Animation, speed slider
- Highlighted DP table (current, compared, updated, completed, final solution cells)
- Step panel: current amount, coin, previous value, candidate, minimum, updated?
- Result panel with coin-shaped chips and a Copy Result button
- 4 presets, random example generator, responsive layout
- Learning section with pseudocode and complexity

## Algorithm
```
dp[0] = 0; dp[i] = INF for i > 0
for i = 1..target:
  for each coin c <= i:
    dp[i] = min(dp[i], dp[i-c] + 1)   (only if dp[i-c] is reachable)
```
Answer is `dp[target]`. A `from[i]` array stores the coin that gave the best value; walking back from the target rebuilds one optimal combination.

## Complexity
- Time: **O(T × n)** (T = target, n = number of distinct coins)
- Space: **O(T)**

## Technologies
HTML5, CSS3, vanilla JavaScript. No backend, database, or environment variables.

## Run locally
Open `index.html` in a browser, or run a static server:
```
python -m http.server 8000
```
then visit http://localhost:8000.

## Upload to GitHub
```
cd coin-change-app
git init
git add .
git commit -m "Add CoinLab coin change visualizer"
git branch -M main
git remote add origin https://github.com/<your-username>/coin-change-app.git
git push -u origin main
```
Then update the GitHub link in the header of `index.html`.

## Deploy on Vercel
1. Push the repo to GitHub.
2. On vercel.com choose **Add New → Project** and import the repo.
3. Framework preset: **Other**. Leave build command and output directory empty.
4. Click **Deploy**. No `vercel.json` is needed for a static site.

## Examples
| Coins | Amount | Output |
|---|---|---|
| [1, 2, 5] | 11 | 3 coins (5 + 5 + 1) |
| [1, 3, 4] | 6 | 2 coins (3 + 3) |
| [2, 5, 7] | 27 | 5 coins (7 + 5 + 5 + 5 + 5) |
| [2, 4] | 7 | No solution |
| [2, 3] | 0 | 0 coins |

Limits: target ≤ 500 and ≤ 15 distinct coins, to keep the animation smooth.
