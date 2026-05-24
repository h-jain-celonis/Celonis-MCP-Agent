# Tool Calling Examples

## Natural Language to Celonis Search

User:

```text
Show vendors with the highest invoice blocking.
```

Tool plan:

```json
{
  "tool": "search_data",
  "arguments": {
    "keywords": "invoice block vendor blocked invoice"
  }
}
```

Business answer:

```text
I found invoice-blocking context in Celonis. The next step is to compare blocked invoice value by vendor, aging, and blocking reason so we can separate supplier issues from internal PO or receipt issues.
```

## Query Planning

User:

```text
Why are orders delayed in Plant 1010?
```

Plan:

```json
{
  "intent": "root_cause_analysis",
  "filters": {
    "plant": "1010",
    "timeframe": "current month"
  },
  "dimensions": ["material_group", "vendor", "order_type", "activity_variant"],
  "measures": ["average_throughput_time", "sla_breach_rate", "case_count"],
  "preferred_tools": ["metadata_search", "execute_pql", "case_insights"]
}
```

## Empty Results

If Celonis returns no matches, the assistant should say:

```text
I did not find matching Celonis objects for that search. Try a more specific process term, KPI, object, table, vendor, plant, or business phrase that exists in your workspace.
```

It should not show raw JSON to a business user.
