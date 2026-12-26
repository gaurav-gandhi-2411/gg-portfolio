# Can you tell whether your Claude Code change worked? I tried to measure it, twice

Developers change their coding-agent setup all the time: a new rule in CLAUDE.md, an extra MCP server, a different model, the latest Claude Code release. Then they look at the next week's usage and decide whether it helped.

I build [tracegauge](https://github.com/gaurav-gandhi-2411/tracegauge), a local tool that scores Claude Code sessions. The feature I wanted to add next was the obvious one: you change something, and tracegauge tells you from your own sessions whether it worked, with no staged benchmark runs. Before building it, I tested whether that is possible. I wrote the pass/fail bars and the analysis plan down first, in a private, timestamped file, and did not change a threshold afterwards. The code departed from the plan in a few places. They are listed with the scripts, and none changes a conclusion.

Both designs failed. The reasons are more useful than the feature would have been.

## Test 1: compare your own sessions before and after a change

The idea: split one developer's sessions at the date of a change and compare the two halves.

**Changes rarely come alone.** In SWE-chat v2, a public dataset of Claude Code sessions from volunteer developers, the median developer's Claude Code version changed about once a week (0.87 a week, 267 developers). In my own sessions it changed about 6 times a week. I counted every detected difference between consecutive sessions: the version, the model, and which MCP servers or skills a session used. 95% of those differences had another one within three days. Almost nothing changes on its own, so almost nothing can be credited on its own.

**A verdict takes months.** To see a 20% change in a single metric with a before/after comparison, the median developer would need about 77 days of normal use (95% interval 55–107 days). That was the best of five metrics; the other four needed between 110 and 1,200 days. By then several more versions would have shipped.

**The comparison lies, even when nothing changed.** I inserted fake change dates where no change had happened. A standard before/after test still called the difference "significant" 36% of the time. That figure comes from 230 trials across 5 developers: only 5 had change-free stretches long enough, and I had pre-registered at least 500 trials. With a real 20% effect planted, the 95% interval contained the true value only 61% of the time, not about 95%.

**Why: sessions drift.** In an exploratory follow-up with more developers, shuffling the order of the same sessions cut the false-positive rate from about 20% to about 7.5%. That is the median of 30 random shuffles; individual shuffles gave between 4.5% and 13%. Most of the problem is drift over time: consecutive sessions resemble each other, and a before/after split mistakes that drift for an effect.

## Test 2: pool many developers around the same release

If one developer has too little data, pool many. Developers upgrade Claude Code on different days, so the ones who haven't upgraded yet act as a control group for the ones who have. I tested this on version upgrades, because they can be read reliably from the first record of a session: 97% precision on 2,978 detected changes. The model detector did not pass its bar, so model switches were left out.

**There are too many versions and too few developers on each.** SWE-chat v2 contains sessions on 210 different Claude Code versions over about 8 months. Only 6 of those versions were upgraded into by 30 or more of the dataset's 496 identifiable developers. After requiring enough sessions on both sides of the upgrade, none had 30.

**Upgrades overlap.** For the best-covered versions, about 9 in 10 developers changed version again within a week of upgrading. There is no quiet window in which one release could be measured alone.

**At today's data size, the method can't see a 20% change.** In an exploratory run with about 13 developers per version, a planted 20% change was detected between 3% and 35% of the time depending on the metric, and 15% on average. A study needs about 80%.

## What this means if you tune your setup

- **Comparing last week with this week can't tell you whether a change worked.** Other things changed too, your sessions drift, and the effect would have to be large to stand out in time.
- **If you need an answer, control the comparison.** Run the same tasks with and without the change, repeat them, and change one thing at a time. That costs tokens, which is the price of a real answer.
- **Read "I cut usage by X% with one change" posts with this in mind.** A comparison of two periods carries every problem above.

## Limits

- The one-developer figures are mine, from 333 sessions between September and December 2026. They are an anecdote, not a benchmark.
- SWE-chat is a volunteer dataset, not all Claude Code users.
- I measured what is *detectable* in transcripts. A "change" here is a detected difference between consecutive sessions, not a configuration file you can see.
- The 77-day figure includes my own sessions. On the public data alone it is 77.7 days.
- Nothing here is a causal effect of any Claude Code version or model.

## Reproduce it

The analysis plans, the scripts and the aggregate results for the public-data part are in the repo: https://github.com/gaurav-gandhi-2411/tracegauge/tree/master/research/did-it-work. Each number from SWE-chat has the command that reproduces it. The figures from my own sessions are private and are labelled that way.

## What happens to tracegauge

tracegauge stays what it is: a local scorer for Claude Code sessions. It reports where the tokens went, cache re-writes, subagent spend and deterministic waste, with nothing leaving your machine. The "did it work?" feature won't ship, because the measurements above say it would give answers that aren't reliable.

`pipx install tracegauge && tracegauge quickstart`. Apache-2.0. https://github.com/gaurav-gandhi-2411/tracegauge

---

*Contains information from [SALT-NLP/SWE-chat](https://huggingface.co/datasets/SALT-NLP/SWE-chat), which is made available under the [ODC Attribution License 1.0](https://opendatacommons.org/licenses/by/1-0/). Baumann et al., 2026, arXiv:2604.20779.*

---

