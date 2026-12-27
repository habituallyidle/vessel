import study from "../public/benchmarks-stress-18.json" with { type: "json" }

type Failures = Record<string, number | undefined>
const format = (n: number) => n.toLocaleString("en-US")
const failures = (codes: Failures) => Object.values(codes).reduce<number>((n, count) => n + (count ?? 0), 0)
const { blocks } = study.servers.vessel
const peak = blocks["256"]
const affected = peak.filter(row => failures(row.warmupFailures) > 0).length
const status502 = (codes: Failures) => codes["502"] ?? 0
const warm502 = peak.reduce((n, row) => n + status502(row.warmupFailures), 0)
const totalWarmups = study.warmup * study.rounds
const opening = study.openingPattern
const firstFailures = (size: number) => opening.launches
  .filter(run => run.groupSize === size).reduce((n, run) => n + run.first502, 0)
const laterFailures = opening.launches.reduce((n, run) => n + run.later502.reduce((a, b) => a + b, 0), 0)
const firstRequests = opening.rounds * opening.clients
const recovery = peak.reduce((n, row) => n + failures(row.recoveryFailures), 0)

const rows = study.levels.map(level => {
  const rounds = blocks[String(level) as keyof typeof blocks]
  const warm = rounds.reduce((n, r) => n + failures(r.warmupFailures), 0)
  const timed = rounds.reduce((n, r) => n + failures(r.timedFailures), 0)
  const values = rounds.map(r => r.p95Ms).sort((a, b) => a - b)
  const middle = values.length / 2
  const p95 = (values[middle - 1] + values[middle]) / 2
  return [String(level), format(warm), format(timed), p95.toFixed(2)]
})

// The release repeat used a new alpha.18 control. The earlier study below
// has its own results. The delivery report test replays the release data.
export const connectionSection = {
  id: "connections-19",
  title: "Alpha.19 · From 8,930 errors to zero",
  collapsed: true,
  text: [
    "We sent 1,908,736 requests per version to a live React page in a 101-route catalog. " +
      "Alpha.18 returned 8,930 HTTP 502 responses on new connections. Alpha.19 completed every request. " +
      "The clients never retried a request.",
    "When 256 clients connected at once, alpha.18 failed 1,964 of 4,096 first requests (48%). " +
      "All 16 launches had errors on alpha.18 and none did on alpha.19. The other 6,966 errors came during warmup at 256 clients. " +
      "Both versions completed every timed request after warmup.",
    "Blood now waits for space in the renderer’s connection queue before returning a 502. " +
      "The speed figures below compare the full releases. They do not isolate the effect of this fix.",
    "With 32 clients, throughput rose 26% and p95 response time fell 21%. " +
      "Alpha.19 served more requests per second in all 80 paired comparisons across the four client counts.",
    "Each row shows the median throughput and median p95 across 20 timed rounds. " +
      "The clients and server shared one Apple M4 Pro running macOS over HTTP/1.1 loopback without TLS. " +
      "React rendered a fresh page for every successful request.",
  ],
  comparison: {
    label: "Live React responses after warmup on macOS",
    headings: ["Clients", "Alpha.18 req/s", "Alpha.19 req/s", "Alpha.18 p95", "Alpha.19 p95"],
    short: ["Alpha.18\nreq/s", "Alpha.19\nreq/s", "Alpha.18\np95", "Alpha.19\np95"],
    rows: [
      ["32", "28,613", "36,179", "1.957 ms", "1.542 ms"],
      ["64", "29,436", "36,621", "3.557 ms", "2.953 ms"],
      ["128", "28,580", "34,255", "6.503 ms", "5.878 ms"],
      ["256", "27,173", "33,716", "13.558 ms", "10.148 ms"],
    ],
  },
  after: "[All attempts by phase](https://github.com/handotdev/vessel/blob/main/native/experiments/phase1/burst/RELEASE.md) · " +
    "[Replay the measurements](https://github.com/handotdev/vessel/blob/main/native/experiments/phase1/burst/README.md#replay)",
}

export const stressSection = {
  id: "stress-18",
  title: "When 256 clients connect at once",
  text: [
    "In a separate macOS test, " + affected + " of " + study.rounds + " launches had warmup failures at 256 clients. " +
      "Vessel alpha.18 returned " + format(warm502) + " HTTP 502 responses in " + format(totalWarmups) +
      " warmup attempts (" + (100 * warm502 / totalWarmups).toFixed(1) + "%). All of them came on new connections. " +
      "The seven other framework configurations completed the same test without errors.",
    "We opened fresh connections at each client count. Each row covers " +
      format(totalWarmups) + " warmup attempts and " + format(study.timed * study.rounds) +
      " timed attempts, with no retries. The last column shows the median p95 across launches for successful timed requests.",
    "After each 256-client test we opened 32 fresh connections to check recovery. We counted " + format(recovery) +
      " failures in " + format(study.recovery * study.rounds) + " attempts. The load generator and server shared one Apple M4 Pro. " +
      "The [homepage comparison](#latest-results) used 32 clients in a Linux virtual machine.",
    "In a [separate repeat with alpha.19](#connections-19), " +
      "alpha.19 completed all 1,908,736 requests. Alpha.18 returned 8,930 HTTP 502 responses. " +
      "Both completed every timed request after warmup. The table below shows the original alpha.18 study.",
  ],
  comparison: {
    label: "Vessel alpha.18 on macOS by client count",
    headings: ["Clients", "Warmup failures", "Timed failures", "p95 (ms)"],
    rows,
  },
  after: "We repeated the connection check in " + opening.rounds + " pairs of fresh Vessel launches on the same Mac. " +
    "Opening all 256 connections at once produced " + format(firstFailures(256)) + " failures in " + format(firstRequests) +
    " first requests. Opening them in groups of 32 produced " + format(firstFailures(32)) + " failures in the same number of requests. " +
    "Both groups then sent seven waves of 256 concurrent requests, with " + format(laterFailures) + " failures in " +
    format(firstRequests * 2 * (opening.waves - 1)) + " attempts. This test does not establish a production connection limit.",
  download: { path: "/benchmarks-stress-18.json", label: "Download results for all 10 configurations (JSON)" },
}
