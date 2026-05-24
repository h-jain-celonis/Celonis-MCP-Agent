from app.tools.celonis_tools import _json_schema_to_pydantic_model


def test_json_schema_to_pydantic_model_required_field() -> None:
    model = _json_schema_to_pydantic_model(
        "search_data",
        {
            "type": "object",
            "required": ["keywords"],
            "properties": {
                "keywords": {
                    "type": "string",
                    "description": "Business search keywords",
                }
            },
        },
    )

    instance = model(keywords="invoice block")
    assert instance.keywords == "invoice block"


def test_json_schema_to_pydantic_model_fallback_query() -> None:
    model = _json_schema_to_pydantic_model("unknown_tool", {})
    assert "query" in model.model_fields
