from app.mcp.celonis_client import mcp_authorization_header
from app.models.chat import CelonisConnection


def test_mcp_uses_bearer_for_celonis_application_key() -> None:
    connection = CelonisConnection(
        base_url="https://example.eu-1.celonis.cloud",
        mcp_url="https://example.eu-1.celonis.cloud/studio-copilot/api/v1/mcp-servers/mcp/id",
        auth_token="secret",
        auth_scheme="AppKey",
    )

    assert mcp_authorization_header(connection) == "Bearer secret"
