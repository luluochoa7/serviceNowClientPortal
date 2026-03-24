# ServiceNow Client Portal Evaluation Slice

This repo is intentionally compressed for submission clarity: the operational/compliance prototype lives primarily in one route file.

## Minimal File Structure
- app/page.js (primary artifact)
- app/layout.js
- app/globals.css
- package.json
- postcss.config.mjs
- tailwind.config.js

## Quick Start
1. Install dependencies:
Bash
npm install
2. Run dev server:
Bash
npm run dev

3. Open:
- "http://localhost:3000"

## What The Page Implements
- Integrity/compliance score with breakdown bars
- Security summary KPI grid
- Recent findings/drift with severity filtering
- Recommended actions with priority, owner, ETA
- Explicit loading, empty, error, and loaded states per section
- Lightweight prototype actions (Refresh, View details, Acknowledge, Open plan)

## Data Contract + State Model
The data contract and mock API boundary are co-located in app/page.js.

Top-level shape:
- clientName (which account this is for)
- asOf (last refresh timestamp)
- integrityScore (overall posture score + trend)
- securitySummary[] (quick KPI summary cards)
- findings[] (recent issues/drift items)
- recommendedActions[] (suggested next steps)

State is tracked per section (loading/error/data) and fetched with Promise.allSettled to allow partial failure without collapsing the full page.

## Testing Approach
- Unit test helpers and state transitions (loading/error/empty/loaded).
- Component test findings filter behavior and action callbacks.
- Integration test partial section failure by mocking one fetcher to fail.
- Quick manual pass for responsive layout and key interaction states.

## ServiceNow Translation Notes
- Map each section to UI Builder regions/components.
- Bind each region to independent data resources.
- Keep action wiring declarative/platform-native where possible.
- Preserve section-level resiliency for partial outages.

## Assumptions + Tradeoffs
- Read-heavy dashboard slice, not a full workflow app. Will require a main.py to complete API calls.
- Mocked async data is used to demonstrate realistic portal behavior quickly - not production ready.
- Architecture is intentionally compressed into fewer files for simpler review.

## AI Usage Note
AI was used to accelerate restructuring, boilerplate setup, and iterative cleanup.
Generated output was manually reviewed and corrected for:
- domain alignment (operational/compliance)
- section-level resilience behavior
- unnecessary file sprawl (compressed to minimal structure)