# Driver profile

## Role

Backend & Full-Stack Developer

## Availability

Open to internships & full-time roles

## Location

India

## Work preferences

Open to remote work

## Engine specifications

- Languages | Go, TypeScript, Python
- Networking | HTTP, TCP, UDP, DNS
- Tooling | Git, Docker, GitHub Actions
- Testing | Go testing, Jest

## Projects

### DNS-Resolver

- Title | DNS Resolver
- Technology | UDP
- Summary | Resolves IPv4 addresses via DNS referrals and aliases.
- Revision | 4ec55ce5ef533d0367ef6d4e6bc3d88d303185c8
- Source | main.go#L24-L44
- Question | When should a cached address expire?
- Problem | A cached IPv4 address can go stale.
- Implementation | I use the DNS time to live to set a deadline and treat expired entries as cache misses.
- Trade-off | The cache lives in memory, so each command starts empty.
- Next step | Support multiple lookups per process and test reuse across queries.
- Report | dns-cache
- Topic | Cache expiry
- Result | 3 states verified
- Detail | Checked misses, hits and expired entries.

### Load-Balancer

- Title | Load Balancer
- Technology | HTTP
- Summary | Routes requests to healthy servers in round-robin order.
- Revision | 7ed1893770a2b18a73bcc4556dca15ea51652193
- Source | main.go#L51-L124
- Question | What happens when a backend fails?
- Problem | A backend can fail during a request.
- Implementation | I return HTTP 503 for that request and mark the server down so later requests skip it.
- Trade-off | A successful TCP connection can hide an unhealthy application.
- Next step | Check an HTTP readiness endpoint before routing traffic back.
- Report | backend-selection
- Topic | Routing with one server down
- Result | 50/50 split
- Detail | Two healthy servers split 3,000 selections.

### Mini-ORM

- Title | Mini ORM
- Technology | Jest
- Summary | Infers types from schemas and checks records at runtime.
- Revision | ef86532d789bc37e9445d1debbe56e18b857c872
- Source | src/validation.ts#L3-L25
- Question | What can slip past TypeScript?
- Problem | Incoming records can violate the schema at runtime.
- Implementation | I check required fields, value types and date validity before writes.
- Trade-off | A valid date becomes a string when saved as JSON.
- Next step | Restore dates from the schema and test a full save and reload.
- Report | record-validation
- Topic | Input validation
- Result | 3/3 tests passed
- Detail | 3 Jest tests covered valid records, missing fields and incorrect types.

### Go-Key-Value

- Title | Go Key-Value Store
- Evidence title | Go Key-Value
- Technology | TCP
- Summary | Replays an append-only log to restore keys on restart.
- Revision | e90404608a874d9aef6bba4ebf67f64a47b6e3aa
- Source | main.go#L61-L93
- Question | Which values survive a restart?
- Problem | An in-memory map loses its contents on restart.
- Implementation | I replay the write log in order before accepting connections, so the last write wins.
- Trade-off | Temporary keys currently lose their expiry on restart.
- Next step | Store absolute expiry times and skip expired keys during replay.
- Report | log-replay
- Topic | Log recovery
- Result | 1,000 keys restored
- Detail | Replay restored the final value of each permanent key.

## Source examples

### Languages

- **Go** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/7ed1893770a2b18a73bcc4556dca15ea51652193/main.go#L72-L96) selects the next healthy server in round-robin order.
- **TypeScript** · [Mini ORM](https://github.com/Khush-Ojha/Mini-ORM/blob/ef86532d789bc37e9445d1debbe56e18b857c872/src/types.ts) maps schema fields to TypeScript types.
- **Python** · [Issue Triage](https://github.com/Khush-Ojha/GIT-intelligent-issue-triage/blob/f38cc7d7757b81c62c3382922e5a853714a8566a/predictor.py) predicts issue labels from text.

### Networking

- **HTTP** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/7ed1893770a2b18a73bcc4556dca15ea51652193/main.go#L46-L70) handles upstream failures and returns HTTP 503.
- **TCP** · [Go Key-Value](https://github.com/Khush-Ojha/Go-Key-Value/blob/e90404608a874d9aef6bba4ebf67f64a47b6e3aa/main.go#L41-L60) accepts client connections after loading the write log.
- **UDP and DNS** · [DNS Resolver](https://github.com/Khush-Ojha/DNS-Resolver/blob/4ec55ce5ef533d0367ef6d4e6bc3d88d303185c8/main.go#L110-L145) follows referrals and sends DNS queries over UDP.

### Tooling

- **Git and GitHub Actions** · [Profile refresh](https://github.com/Khush-Ojha/Khush-Ojha/blob/12787306ca0b385d79222856935bc325d9dca7c4/.github/workflows/refresh-profile.yml) builds and tests the profile, then commits changed files.
- **Docker** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/7ed1893770a2b18a73bcc4556dca15ea51652193/dockerfile) uses a multi-stage build to copy the Go binary into an Alpine image.

### Testing

- **Go testing** · [Backend selection tests](https://github.com/Khush-Ojha/Khush-Ojha/blob/12787306ca0b385d79222856935bc325d9dca7c4/evidence/Load-Balancer/profile_test.go) check distribution and recovery when server availability changes.
- **Jest** · [Mini ORM tests](https://github.com/Khush-Ojha/Mini-ORM/blob/ef86532d789bc37e9445d1debbe56e18b857c872/tests/MiniORM.test.ts) cover valid records, missing fields and incorrect types.
