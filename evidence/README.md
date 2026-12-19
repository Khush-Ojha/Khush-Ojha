# Engineering evidence

I ran these checks on 15 December 2026 against the commits in the [reproduction steps](#reproduce-the-checks). The Go tests live in this profile repository. Mini ORM uses its own Jest suite. The linked revisions differ from the tested commits only in their READMEs.

## DNS cache

I tested the [cache functions](https://github.com/Khush-Ojha/DNS-Resolver/blob/16fbad27fc5d9f6e404c36e60311fde1622a519e/main.go#L24-L44) in one process. An unknown name missed, a fresh entry returned its IPv4 address, and moving the expiry into the past produced another miss. The [resolver](https://github.com/Khush-Ojha/DNS-Resolver/blob/16fbad27fc5d9f6e404c36e60311fde1622a519e/main.go#L69-L125) exits after one lookup. Separate CLI runs start with an empty cache.

[Read the cache test](DNS-Resolver/profile_test.go)

## Backend selection

With one of three backends marked down, the [selector](https://github.com/Khush-Ojha/Load-Balancer/blob/5288fd32c062720b215b69292da36d99b8261aff/main.go#L72-L96) chose the two healthy backends 1,500 times each in 3,000 selections. After I restored the third, each received 1,000 selections in the next 3,000. When every backend was down, the HTTP handler returned 503.

Eight goroutines also completed 8,000 selections while a writer toggled one health flag. This checks availability under concurrent use. It does not establish race freedom.

The median of five single-threaded selector benchmarks was 20.26 ns/op with 0 allocations per operation. The runs measured 20.23, 20.17, 20.41, 20.35 and 20.26 ns/op on an Intel i5-12500H, Windows amd64, Go 1.25.5. The benchmark runs in memory with three healthy peers and excludes HTTP and network latency.

[Read the routing tests and benchmark](Load-Balancer/profile_test.go)

## Record validation

All three [Mini ORM Jest tests](https://github.com/Khush-Ojha/Mini-ORM/blob/646d2adc433a7a6d05720fa3db902ea10e9210ae/tests/MiniORM.test.ts) passed. One created and retrieved a valid record. The others rejected a string in a numeric field and a missing field. Jest measured 70.83% line coverage across the two loaded files, MiniORM.ts and validation.ts. The suite leaves update, delete and parts of date validation untested.

[See the schema types](https://github.com/Khush-Ojha/Mini-ORM/blob/646d2adc433a7a6d05720fa3db902ea10e9210ae/src/types.ts#L7-L21) · [See the validator](https://github.com/Khush-Ojha/Mini-ORM/blob/646d2adc433a7a6d05720fa3db902ea10e9210ae/src/validation.ts#L3-L25)

## Log replay

I generated a temporary log with 1,000 distinct permanent keys, one overwrite and one temporary key. [Replay](https://github.com/Khush-Ojha/Go-Key-Value/blob/092f40c9fe2b86e48f98a948120f41ea3ea5448a/main.go#L61-L93) restored all 1,000 final values, including the overwrite. The temporary key also returned, but its expiry was zero. This confirms that temporary keys become permanent on restart.

[Read the replay test](Go-Key-Value/profile_test.go)

## Reproduce the checks

Run these commands from the root of a clone of the profile repository in Bash with Git, Go 1.25, Node.js 22 and npm installed. The commands create temporary project copies and run the selected code locally.

```bash
set -eu
root="$PWD"
work="$(mktemp -d)"
checkout() {
  git clone -q "https://github.com/Khush-Ojha/$1.git" "$work/$1"
  git -C "$work/$1" checkout -q --detach "$2"
}
checkout DNS-Resolver 4ec55ce5ef533d0367ef6d4e6bc3d88d303185c8
checkout Load-Balancer 7ed1893770a2b18a73bcc4556dca15ea51652193
checkout Go-Key-Value e90404608a874d9aef6bba4ebf67f64a47b6e3aa
checkout Mini-ORM ef86532d789bc37e9445d1debbe56e18b857c872
for repo in DNS-Resolver Load-Balancer Go-Key-Value
do
  cp "$root/evidence/$repo/profile_test.go" "$work/$repo/"
  go -C "$work/$repo" test -v -count=1 main.go profile_test.go
done
go -C "$work/Load-Balancer" test -run '^$' -bench BenchmarkSelectPeer -benchtime=500ms -count=5 -benchmem main.go profile_test.go
cd "$work/Mini-ORM"
npm ci --ignore-scripts --no-audit --no-fund
node node_modules/jest/bin/jest.js --runInBand --coverage --coverageReporters=text
```

On a system with a supported compiler, run `go test -race -count=1 main.go profile_test.go` in the temporary Load-Balancer checkout for a separate race check.
