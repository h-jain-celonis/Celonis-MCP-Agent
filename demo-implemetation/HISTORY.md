# Migration History

## 2026-05-21 — Project scaffolded
- Team URL: https://celonis-9ikthi.eu-1.celonis.cloud
- Migration type: rubberband (Vertica → Spark)
- Status: not_started

## 2026-05-24

- Skills run: `/apollo:install`, `/apollo:connect-mcp-celonis`
- Files modified: .env, .envrc, .gitignore (+4 more)
- I can see two distinct groups:

| Group | Example tables | Count |
|---|---|---|
| P2P core tables | `EKKO`, `EKPO`, `BKPF`, `BSEG`, `LFA1`, … | ~50 |
| OCDM/transformed tables | `t_o_celonis_*`, `t_e
- Here's the full migration summary before I proceed:

| Setting | Value |
|---|---|
| **Source pool** | P2P (`55eb0b70-e636-42b5-af2d-a00085327270`) |
| **Tables to copy** | All 177 |
| **Data jobs** |
- An existing migration is in `CREATED` state with no tables copied yet — it was created but the copy step never ran
- 8 tool error(s) encountered
- Session duration: 144.8 min
