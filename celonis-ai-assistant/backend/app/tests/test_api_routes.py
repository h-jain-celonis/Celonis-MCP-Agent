from fastapi.testclient import TestClient

import app.api.routes as routes_module
from app.core.config import Settings, get_settings
from app.main import create_app


def test_chat_stream_returns_sse_error_when_orchestrator_startup_fails(monkeypatch) -> None:
    class BrokenOrchestrator:
        def __init__(self, *args, **kwargs) -> None:
            raise RuntimeError("startup boom")

    monkeypatch.setattr(
        routes_module,
        "BusinessAssistantOrchestrator",
        BrokenOrchestrator,
    )

    app = create_app()
    app.dependency_overrides[get_settings] = lambda: Settings(
        _env_file=None,
        anthropic_api_key="test-key",
        claude_code_use_bedrock=False,
        aws_bearer_token_bedrock=None,
    )

    with TestClient(app) as client:
        response = client.post(
            "/api/v1/chat/stream",
            json={
                "user_id": "business-user",
                "tenant_id": "default",
                "message": "Why are delivery delays increasing?",
                "domain": "procurement",
            },
        )

    assert response.status_code == 200
    assert "event: error" in response.text
    assert "could not start the analysis workflow" in response.text
    assert "startup boom" in response.text
