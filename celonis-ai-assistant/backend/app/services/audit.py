from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

import structlog

logger = structlog.get_logger(__name__)


@dataclass(frozen=True)
class AuditEvent:
    tenant_id: str
    user_id: str
    action: str
    resource: str
    metadata: dict[str, Any] = field(default_factory=dict)
    event_id: str = field(default_factory=lambda: str(uuid4()))
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


class AuditLogger:
    async def record(self, event: AuditEvent) -> None:
        logger.info(
            "audit_event",
            event_id=event.event_id,
            tenant_id=event.tenant_id,
            user_id=event.user_id,
            action=event.action,
            resource=event.resource,
            metadata=event.metadata,
            created_at=event.created_at.isoformat(),
        )
