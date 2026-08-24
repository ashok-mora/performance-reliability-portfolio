---
# Copy to context/briefs/<short-slug>.md and fill in.
title: "Short name for the problem, not a headline"
date: "YYYY-MM-DD"
# Set true only after you have read every line and corrected anything the model
# inferred rather than heard from you.
verified-by-author: false
# What you are free to publish. Be pessimistic.
redaction: "Employer, customer, product, and service names removed. Absolute throughput and cost figures withheld; ratios retained."
# Which expertise areas this feeds.
areas:
  - performance-engineering
# Which PEL stages the story actually exercises.
pel-stages:
  - measurement
  - bottleneck-analysis
---

## The situation

What kind of system, at what rough scale, under what kind of load. No names.
Orders of magnitude are fine; exact figures only if publishable.

## The symptom

What was actually observed, and by whom. Distinguish what users reported from
what dashboards showed — they are frequently different, and the gap is often the
interesting part.

## What you believed first, and why it was wrong

The most valuable paragraph in the brief. A case study with no wrong turn reads
as invented. Which hypothesis did you chase, what made it plausible, and what
finally ruled it out?

## What you measured

Specific instrumentation: which metrics, which percentiles, traces, profiles,
queue depth, pool waits. Note what you could not see and wished you could.

## The mechanism

Why the system behaved that way. Queueing, saturation, retry amplification,
lock contention, cache identity, fan-out tail, GC, autoscaling lag, and so on.
This is the transferable part and the reason the piece is worth publishing.

## What you changed

The fix, plus the fixes you rejected and why. Include the tradeoff you accepted.

## Outcome

What improved and how you knew. If you cannot publish the numbers, say so
explicitly and give the shape ("tail latency fell by roughly half at the same
utilization") rather than inventing a figure.

## What you would do differently

Prevention. Usually a measurement or workload-modeling step that was skipped.

## Claims you are NOT willing to publish

List them so an agent cannot reintroduce them by accident.

## Open questions for the writer

Anything you want challenged or researched before this becomes public.
