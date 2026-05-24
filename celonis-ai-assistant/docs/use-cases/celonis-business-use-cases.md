# Sample Celonis Business Use Cases

## Procurement and P2P

Prompt:

```text
Which vendors are causing the most invoice blocks and what should we do next?
```

Expected workflow:

1. Search metadata for invoice block KPIs and vendor dimensions.
2. Query blocked invoices by vendor, value, and aging.
3. Compare against historical baseline.
4. Recommend vendor-specific fixes such as master data cleanup, PO price tolerance review, or receipt discipline.

## O2C

Prompt:

```text
Why are delivery delays increasing in Germany this month?
```

Expected workflow:

1. Identify delivery delay KPI and geography filters.
2. Segment by plant, material, carrier, customer, and order type.
3. Compare variants and throughput.
4. Summarize top drivers and SLA risk.

## SCM

Prompt:

```text
Which plants have the highest order rework and what is the likely cause?
```

Expected workflow:

1. Identify rework activities and plant dimension.
2. Query cases with repeated change, release, or correction activities.
3. Segment by material group, planner, and plant.
4. Recommend operational review areas.

## Finance

Prompt:

```text
Summarize working capital risk from payment delays and invoice disputes.
```

Expected workflow:

1. Pull DPO, DSO, dispute, and payment delay indicators.
2. Compare current month to baseline.
3. Highlight high-value accounts, vendors, or business units.
4. Recommend collections, dispute resolution, or payment optimization actions.
