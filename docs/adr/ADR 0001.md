# 0001. Record architecture decisions

Date: 2026-12-20 · Status: Accepted

## Context

This project is built in phases, and each phase involves technical decisions:
how to authenticate, where each piece of logic lives, and which trade-offs to
accept. Since the repository is also a portfolio piece, the reasoning behind
those decisions matters as much as the code itself.

## Decision

Record every significant decision as a short Architecture Decision Record (ADR)
in `docs/adr/`, numbered in order and written with the same structure: context,
decision, alternatives considered and consequences.

## Alternatives considered

- **Explain decisions in the README only:** the README would grow too long and
  mix setup instructions with design reasoning.
- **No written record:** the code shows *what* was built, but not *why*, and
  the reasoning would be lost over time.

## Consequences

Each phase takes a little more time to document. In return, anyone reviewing
the project can follow how and why it evolved, and each decision can be revisited
later with its original context.
