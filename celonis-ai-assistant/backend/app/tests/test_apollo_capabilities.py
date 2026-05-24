from app.apollo.capabilities import (
    APOLLO_MCP_SERVERS,
    list_apollo_capabilities,
    route_apollo_capabilities,
)


def test_apollo_catalog_includes_all_core_mcp_servers() -> None:
    assert {"celonis", "knowledge-lake", "pql-rag", "validation"}.issubset(APOLLO_MCP_SERVERS)


def test_routes_ocdm_question_to_apollo_implementation() -> None:
    matches = route_apollo_capabilities("Build an OCDM package and deploy it")
    assert matches
    assert matches[0].id == "ocdm-implementation"


def test_capability_catalog_has_business_descriptions() -> None:
    capabilities = list_apollo_capabilities()
    assert len(capabilities) >= 8
    assert all(capability.business_description for capability in capabilities)
