---
name: product-planning-medical-evidence
description: Define product requirements and analyze competitors/prior cases for medical evidence products. Use when planning a healthcare information service, validating MVP scope, comparing market alternatives, and documenting differentiation, risks, and rollout criteria.
---

# Product Planning Skill (Medical Evidence Services)

Execute this workflow in order.

## 1) Frame the problem

- Write one problem statement.
- Define target users (primary, secondary).
- Define one high-stakes failure the product must prevent.

## 2) Define success

- Set business goal (12 months).
- Set user outcome goal (time saved, trust gained, error reduction).
- Set safety goal (misleading output rate, uncertainty disclosure rate).

## 3) Requirements definition

- Use `references/requirements-template.md`.
- Define:
  - MVP in-scope
  - explicit out-of-scope
  - acceptance criteria per feature
  - risk controls and human-review gates

## 4) Competitive analysis

- Use `references/competitive-analysis-template.md`.
- Analyze three buckets:
  - direct competitors (same primary use case)
  - adjacent tools (partial overlap)
  - substitutes (manual workflows and incumbent products)
- Evaluate each with the same rubric:
  - evidence transparency
  - recency/update handling
  - limitation disclosure
  - clinical applicability
  - citation traceability
  - workflow friction

## 5) Prior-case analysis

- Use `references/prior-case-template.md`.
- Include:
  - success patterns to copy
  - failure patterns to avoid
  - operational lessons for launch

## 6) Decision artifacts

- Produce four artifacts in `docs/planning/`:
  - `requirements-spec.md`
  - `competitive-analysis.md`
  - `prior-case-analysis.md`
  - `go-to-market-plan.md`

## 7) Quality gate

Before finalizing, verify:

- Every major claim has a source link.
- Time-sensitive competitor facts include date references.
- Differentiation is testable (not slogan-level).
- MVP excludes at least three tempting but non-critical features.
- Launch plan includes an explicit no-go condition.

