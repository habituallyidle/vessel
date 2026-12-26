# Fresh connections on the 101-route catalog

We tested the [alpha.18](https://www.npmjs.com/package/vessel-react/v/0.2.0-alpha.18) and [alpha.19](https://github.com/handotdev/vessel/commit/b8c2e544e0d43f6ebd4358806915884f260e1bf6) SDKs on one Apple M4 Pro running macOS. The pre-release build and alpha.19 generated identical application manifests. Only the three platform listeners changed between those two packages.

The [method and limits](README.md) explain the two experiments. Each cell below counts failed attempts / total attempts. The three builds ran in rotating order. The first experiment used 32 launches per build, the second 20. All clients used local HTTP/1.1 with identity encoding and no retries.

| Attempt group | alpha.18 | Pre-release build | alpha.19 |
| --- | ---: | ---: | ---: |
| First wave, all 256 together | 1,964 / 4,096 | 0 / 4,096 | 0 / 4,096 |
| First wave, eight groups of 32 | 0 / 4,096 | 0 / 4,096 | 0 / 4,096 |
| Seven later waves of 256 | 0 / 57,344 | 0 / 57,344 | 0 / 57,344 |
| Warmup at 32 | 0 / 40,960 | 0 / 40,960 | 0 / 40,960 |
| Timed at 32 | 0 / 409,600 | 0 / 409,600 | 0 / 409,600 |
| Warmup at 64 | 0 / 40,960 | 0 / 40,960 | 0 / 40,960 |
| Timed at 64 | 0 / 409,600 | 0 / 409,600 | 0 / 409,600 |
| Warmup at 128 | 0 / 40,960 | 0 / 40,960 | 0 / 40,960 |
| Timed at 128 | 0 / 409,600 | 0 / 409,600 | 0 / 409,600 |
| Warmup at 256 | 6,966 / 40,960 | 0 / 40,960 | 0 / 40,960 |
| Timed at 256 | 0 / 409,600 | 0 / 409,600 | 0 / 409,600 |
| 32 fresh clients after 256 | 0 / 40,960 | 0 / 40,960 | 0 / 40,960 |

| Build | Attempts | Failed | First waves with errors out of 16 | 256-client warmups with errors out of 20 |
| --- | ---: | ---: | ---: | ---: |
| alpha.18 | 1,908,736 | 8,930 | 16 | 20 |
| Pre-release build | 1,908,736 | 0 | 0 | 0 |
| alpha.19 | 1,908,736 | 0 | 0 | 0 |

All observed failures were HTTP 502 on fresh connections. Each success passed the catalog content and UUID checks. The host wall and monotonic clocks differed by 3 ms across the two experiments.

## Timed requests after warmup

These are medians of 20 blocks per configuration. Warmup failures are included above. Each cell shows completion p50 / p95 in ms / successful requests per second. A fast timed interval can follow an unsuccessful warmup.

| Clients | alpha.18 | Pre-release build | alpha.19 |
| --- | ---: | ---: | ---: |
| 32 | 0.869 / 1.957 / 28,613 | 0.743 / 1.566 / 35,358 | 0.720 / 1.542 / 36,179 |
| 64 | 1.846 / 3.557 / 29,436 | 1.558 / 3.066 / 35,918 | 1.529 / 2.953 / 36,621 |
| 128 | 4.052 / 6.503 / 28,580 | 3.452 / 5.965 / 34,448 | 3.484 / 5.878 / 34,255 |
| 256 | 8.759 / 13.558 / 27,173 | 7.362 / 11.069 / 32,946 | 7.239 / 10.148 / 33,716 |
