from __future__ import annotations

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import Runnable

from app.prompts.system import ANSWER_SCHEMA_INSTRUCTIONS, BUSINESS_ASSISTANT_SYSTEM_PROMPT


def build_business_answer_chain(model: Runnable) -> Runnable:
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", BUSINESS_ASSISTANT_SYSTEM_PROMPT),
            (
                "system",
                "Specialist guidance: {specialist_guidance}\nDomain guidance: {domain_guidance}",
            ),
            ("placeholder", "{history}"),
            (
                "user",
                "Question: {question}\n\nCelonis evidence:\n{evidence}\n\n"
                + ANSWER_SCHEMA_INSTRUCTIONS,
            ),
        ]
    )
    return prompt | model


def build_clarification_chain(model: Runnable) -> Runnable:
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", BUSINESS_ASSISTANT_SYSTEM_PROMPT),
            (
                "user",
                "The user's request is ambiguous: {question}. Ask one concise clarifying question.",
            ),
        ]
    )
    return prompt | model


def build_kpi_analysis_chain(model: Runnable) -> Runnable:
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", BUSINESS_ASSISTANT_SYSTEM_PROMPT),
            (
                "user",
                "Explain this KPI for a non-technical business user.\n"
                "KPI: {kpi_name}\n"
                "Definition or formula: {definition}\n"
                "Current value and comparison: {evidence}\n\n"
                "Cover meaning, movement, likely business causes, and next action.",
            ),
        ]
    )
    return prompt | model


def build_query_generation_chain(model: Runnable) -> Runnable:
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", BUSINESS_ASSISTANT_SYSTEM_PROMPT),
            (
                "system",
                "You translate business questions into safe Celonis query intent. "
                "Prefer Knowledge Model objects and MCP tools over raw PQL when possible.",
            ),
            (
                "user",
                "Business question: {question}\n"
                "Known schema and tool metadata:\n{metadata}\n\n"
                "Return a concise query plan with filters, measures, dimensions, timeframe, "
                "and the safest Celonis tool to use.",
            ),
        ]
    )
    return prompt | model


def build_process_summary_chain(model: Runnable) -> Runnable:
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", BUSINESS_ASSISTANT_SYSTEM_PROMPT),
            (
                "user",
                "Summarize this process evidence for an executive business reader.\n"
                "Process domain: {domain}\n"
                "Evidence:\n{evidence}\n\n"
                "Include process health, bottlenecks, anomalies, risks, and follow-up questions.",
            ),
        ]
    )
    return prompt | model


def build_recommendation_chain(model: Runnable) -> Runnable:
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", BUSINESS_ASSISTANT_SYSTEM_PROMPT),
            (
                "user",
                "Create prioritized improvement recommendations from this Celonis evidence.\n"
                "Business goal: {goal}\n"
                "Evidence:\n{evidence}\n\n"
                "Return quick wins, structural fixes, owner suggestions, expected impact, "
                "and what data should be checked next.",
            ),
        ]
    )
    return prompt | model
