from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field


class Principal(BaseModel):
    user_id: str
    tenant_id: str
    roles: list[str] = Field(default_factory=list)

    def can_access_tenant(self, tenant_id: str) -> bool:
        privileged_roles = {"admin", "platform_admin", "tenant_admin"}
        return self.tenant_id == tenant_id or bool(privileged_roles.intersection(self.roles))


bearer = HTTPBearer(auto_error=False)


async def get_principal(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> Principal:
    # Production: validate SSO JWT against JWKS, issuer, audience, expiry, tenant, and role claims.
    # Local scaffold: allow a development principal so the prototype runs without SSO wiring.
    if credentials is None:
        return Principal(user_id="local-user", tenant_id="default", roles=["admin"])

    token = credentials.credentials
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing token")

    return Principal(user_id="jwt-user", tenant_id="jwt-tenant", roles=["business_user"])
