from app.agents.specialists import SpecialistAgent, route_specialist


def test_routes_root_cause_questions() -> None:
    assert route_specialist("Why are delivery delays increasing?") == SpecialistAgent.root_cause


def test_routes_dashboard_questions() -> None:
    assert route_specialist("Create an executive dashboard for invoice blocks") == SpecialistAgent.dashboard_builder
