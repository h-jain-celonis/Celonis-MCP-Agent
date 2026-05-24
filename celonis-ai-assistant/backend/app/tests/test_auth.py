from app.security.auth import Principal


def test_local_admin_can_access_default_tenant() -> None:
    principal = Principal(user_id="local-user", tenant_id="default", roles=["admin"])

    assert principal.can_access_tenant("default")


def test_admin_can_access_other_demo_tenants() -> None:
    principal = Principal(user_id="local-user", tenant_id="default", roles=["admin"])

    assert principal.can_access_tenant("demo-tenant")
