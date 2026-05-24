from app.core.config import Settings


def test_bedrock_settings_use_bedrock_model() -> None:
    settings = Settings(
        _env_file=None,
        claude_code_use_bedrock=True,
        aws_bearer_token_bedrock="token",
        anthropic_default_sonnet_model="sonnet-arn",
        anthropic_model="selected-arn",
    )

    assert settings.use_bedrock
    assert settings.has_llm_credentials
    assert settings.active_claude_model == "selected-arn"


def test_direct_anthropic_settings_require_api_key() -> None:
    settings = Settings(
        _env_file=None,
        anthropic_api_key="",
        claude_code_use_bedrock=False,
        aws_bearer_token_bedrock=None,
    )

    assert not settings.use_bedrock
    assert not settings.has_llm_credentials
