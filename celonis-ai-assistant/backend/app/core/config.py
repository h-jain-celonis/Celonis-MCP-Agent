from functools import lru_cache

from pydantic import AnyHttpUrl, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", env_ignore_empty=True)

    environment: str = "local"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    frontend_origins: str = "http://localhost:3000"

    anthropic_api_key: str = Field(default="", repr=False)
    claude_primary_model: str = "claude-sonnet-4-5-20250929"
    claude_deep_reasoning_model: str = "claude-opus-4-5-20251101"

    claude_code_use_bedrock: bool = False
    aws_region: str = "us-east-1"
    aws_bearer_token_bedrock: str | None = Field(default=None, repr=False)
    anthropic_default_opus_model: str | None = None
    anthropic_default_sonnet_model: str | None = None
    anthropic_model: str | None = None

    postgres_dsn: str = Field(default="", repr=False)
    redis_url: str = "redis://localhost:6379/0"
    vector_provider: str = "pgvector"

    jwt_issuer: str | None = None
    jwt_audience: str | None = None
    jwt_jwks_url: AnyHttpUrl | None = None

    default_celonis_base_url: str | None = None
    default_celonis_mcp_url: str | None = None
    default_celonis_auth_token: str | None = Field(default=None, repr=False)

    celoskills_bin: str = "/Users/h.jain/.local/bin/celoskills"
    apollo_plugin_root: str | None = None
    kl_api_key: str | None = Field(default=None, repr=False)

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]

    @property
    def use_bedrock(self) -> bool:
        return self.claude_code_use_bedrock or bool(self.aws_bearer_token_bedrock)

    @property
    def active_claude_model(self) -> str:
        if self.use_bedrock:
            return (
                self.anthropic_model
                or self.anthropic_default_sonnet_model
                or self.claude_primary_model
            )
        return self.claude_primary_model

    @property
    def has_llm_credentials(self) -> bool:
        if self.use_bedrock:
            return bool(self.aws_bearer_token_bedrock)
        return bool(self.anthropic_api_key)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
