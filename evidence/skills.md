# Skills in practice

Each example links to a specific revision of the code.

## Languages

- **Go** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/5288fd32c062720b215b69292da36d99b8261aff/main.go#L72-L96) selects the next healthy server in round-robin order.
- **TypeScript** · [Mini ORM](https://github.com/Khush-Ojha/Mini-ORM/blob/646d2adc433a7a6d05720fa3db902ea10e9210ae/src/types.ts) maps schema fields to TypeScript types.
- **Python** · [Issue Triage](https://github.com/Khush-Ojha/GIT-intelligent-issue-triage/blob/f38cc7d7757b81c62c3382922e5a853714a8566a/predictor.py) predicts issue labels from text.

## Networking

- **HTTP** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/5288fd32c062720b215b69292da36d99b8261aff/main.go#L46-L70) handles upstream failures and returns HTTP 503.
- **TCP** · [Go Key-Value](https://github.com/Khush-Ojha/Go-Key-Value/blob/092f40c9fe2b86e48f98a948120f41ea3ea5448a/main.go#L41-L60) accepts client connections after loading the write log.
- **UDP and DNS** · [DNS Resolver](https://github.com/Khush-Ojha/DNS-Resolver/blob/16fbad27fc5d9f6e404c36e60311fde1622a519e/main.go#L110-L145) follows referrals and sends DNS queries over UDP.

## Tooling

- **Git and GitHub Actions** · [Profile refresh](https://github.com/Khush-Ojha/Khush-Ojha/blob/12787306ca0b385d79222856935bc325d9dca7c4/.github/workflows/refresh-profile.yml) builds and tests the profile, then commits changed files.
- **Docker** · [Load Balancer](https://github.com/Khush-Ojha/Load-Balancer/blob/5288fd32c062720b215b69292da36d99b8261aff/dockerfile) uses a multi-stage build to copy the Go binary into an Alpine image.

## Testing

- **Go testing** · [Backend selection tests](https://github.com/Khush-Ojha/Khush-Ojha/blob/12787306ca0b385d79222856935bc325d9dca7c4/evidence/Load-Balancer/profile_test.go) check distribution and recovery when server availability changes.
- **Jest** · [Mini ORM tests](https://github.com/Khush-Ojha/Mini-ORM/blob/646d2adc433a7a6d05720fa3db902ea10e9210ae/tests/MiniORM.test.ts) cover valid records, missing fields and incorrect types.

[Reproduce the checks](README.md#reproduce-the-checks)
