# 0003 — Illustrative operations dashboard

## Context

The owner clarified that the Architecture section should adopt the complete operations-dashboard composition from the approved homepage reference, including summary metrics, charts, service health, and module readiness. The earlier SazCars showcase decision preserved project evidence but replaced that composition with a simpler card layout.

The reference labels its dashboard figures as illustrative. The SazCars project story documents the product workflows and software stack, but not production telemetry or per-module readiness measurements: [SazCars project story](https://cloudemy.in/portfolio/sazcars/).

## Choice

Use the full reference dashboard design for the Architecture section, adapted to SazCars workflows and its Flutter, .NET, and Firebase stack. Show sample operational values and readiness states only with visible illustrative-data labels and a direct disclosure that they are not SazCars production telemetry.

## Rejected

- Replacing the dashboard composition with a simpler system map or workflow-card layout.
- Presenting illustrative values as observed production metrics or confirmed project readiness.

## Consequences

- Dashboard values and labels remain in the validated homepage Content Collection and Pages CMS map.
- Chart controls change the displayed series; the surrounding dashboard stays readable without interaction.
- Any real SazCars telemetry requires an approved source and must replace, not silently blend with, the sample values.

## Supersession

Supersedes: [0002 — Evidence-led operations showcase](0002-evidence-led-operations-showcase.md). Superseded by: none.
