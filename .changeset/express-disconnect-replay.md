---
'@reaatech/idempotency-middleware-express': minor
---

Preserve an Express claim until the handler writes its response, and cache eligible `json`, `send`, and `end` responses even after the client disconnects. Retries can therefore replay a delayed response without executing the mutation twice. Claims for abandoned handlers still expire after `lockTtl`.
