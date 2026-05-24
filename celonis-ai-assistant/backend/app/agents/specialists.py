from enum import Enum


class SpecialistAgent(str, Enum):
    kpi_analyst = "kpi_analyst"
    process_mining = "process_mining"
    sap_translator = "sap_translator"
    root_cause = "root_cause"
    action_flow = "action_flow"
    dashboard_builder = "dashboard_builder"
    pql_generator = "pql_generator"


SPECIALIST_PROMPTS = {
    SpecialistAgent.kpi_analyst: "Explain KPI definitions, drivers, trends, targets, and business impact.",
    SpecialistAgent.process_mining: "Analyze variants, cases, activities, bottlenecks, conformance, and throughput.",
    SpecialistAgent.sap_translator: "Translate SAP terms and table/process language into business-friendly concepts.",
    SpecialistAgent.root_cause: "Find likely drivers behind anomalies, delays, rework, SLA breaches, and exceptions.",
    SpecialistAgent.action_flow: "Recommend and explain Celonis Action Flows and operational next best actions.",
    SpecialistAgent.dashboard_builder: "Design dashboard widgets, charts, KPI cards, filters, and executive views.",
    SpecialistAgent.pql_generator: "Generate, validate, and explain PQL-style analytical logic.",
}


def route_specialist(message: str) -> SpecialistAgent:
    lowered = message.lower()
    if any(term in lowered for term in ["kpi", "metric", "target", "trend"]):
        return SpecialistAgent.kpi_analyst
    if any(term in lowered for term in ["variant", "case", "activity", "conformance"]):
        return SpecialistAgent.process_mining
    if any(term in lowered for term in ["sap", "ekko", "ekpo", "bkpf", "vbak", "plant"]):
        return SpecialistAgent.sap_translator
    if any(term in lowered for term in ["why", "root cause", "driver", "because"]):
        return SpecialistAgent.root_cause
    if any(term in lowered for term in ["action", "flow", "email", "trigger"]):
        return SpecialistAgent.action_flow
    if any(term in lowered for term in ["dashboard", "chart", "visual", "widget"]):
        return SpecialistAgent.dashboard_builder
    return SpecialistAgent.process_mining
