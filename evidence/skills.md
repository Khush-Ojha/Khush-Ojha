# Skills in practice

Each example links to a specific revision of the code.

## Languages

- **Go** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/7ed1893770a2b18a73bcc4556dca15ea51652193/main.go#L72-L96) selects the next healthy server in round-robin order.
- **TypeScript** · [Mini ORM](https://github.com/Khush-Ojha/Mini-ORM/blob/ef86532d789bc37e9445d1debbe56e18b857c872/src/types.ts) maps schema fields to TypeScript types.
- **Python** · [Issue Triage](https://github.com/Khush-Ojha/GIT-intelligent-issue-triage/blob/f38cc7d7757b81c62c3382922e5a853714a8566a/predictor.py) predicts issue labels from text.

## Networking

- **HTTP** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/7ed1893770a2b18a73bcc4556dca15ea51652193/main.go#L46-L70) handles upstream failures and returns HTTP 503.
- **TCP** · [Go Key-Value](https://github.com/Khush-Ojha/Go-Key-Value/blob/e90404608a874d9aef6bba4ebf67f64a47b6e3aa/main.go#L41-L60) accepts client connections after loading the write log.
- **UDP and DNS** · [DNS Resolver](https://github.com/Khush-Ojha/DNS-Resolver/blob/4ec55ce5ef533d0367ef6d4e6bc3d88d303185c8/main.go#L69) follows referrals and sends DNS queries over UDP.

## Tooling

- **Git and GitHub Actions** · [Profile refresh](https://github.com/Khush-Ojha/Khush-Ojha/blob/12787306ca0b385d79222856935bc325d9dca7c4/.github/workflows/refresh-profile.yml) builds and tests the profile, then commits changed files.
- **Docker** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/7ed1893770a2b18a73bcc4556dca15ea51652193/dockerfile) uses a multi-stage build to copy the Go binary into an Alpine image.

## Testing

- **Go testing** · [Backend selection tests](https://github.com/Khush-Ojha/Khush-Ojha/blob/12787306ca0b385d79222856935bc325d9dca7c4/evidence/Load-Balancer/profile_test.go) check distribution and recovery when server availability changes.
- **Jest** · [Mini ORM tests](https://github.com/Khush-Ojha/Mini-ORM/blob/ef86532d789bc37e9445d1debbe56e18b857c872/tests/MiniORM.test.ts) cover valid records, missing fields and incorrect types.

[Reproduce the checks](https://github.com/Khush-Ojha/Khush-Ojha/blob/12787306ca0b385d79222856935bc325d9dca7c4/evidence/README.md#reproduce-the-checks)
