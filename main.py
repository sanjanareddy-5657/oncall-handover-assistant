"""On-Call Handover Assistant - backend.

Endpoints
  POST /incidents  -> retain an incident update in Hindsight memory
  POST /handover   -> recall incidents + engineer preferences, LLM writes the report
  POST /feedback   -> retain the engineer's feedback so the next report improves
"""
import os
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from hindsight_client import Hindsight
from pydantic import BaseModel

load_dotenv()

BANK_ID = os.getenv("BANK_ID", "oncall-handover")
MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")

hs = Hindsight(
    base_url=os.getenv("HINDSIGHT_BASE_URL", "https://api.hindsight.ai"),
    api_key=os.getenv("HINDSIGHT_API_KEY"),
)
llm = Groq(api_key=os.getenv("GROQ_API_KEY"))

_bank_ready = False


def ensure_bank():
    """Create the memory bank once (ignore the error if it already exists)."""
    global _bank_ready
    if _bank_ready:
        return
    try:
        hs.create_bank(bank_id=BANK_ID, name="On-Call Handover Memory")
    except Exception as e:  # noqa: BLE001
        print("create_bank skipped:", e)
    _bank_ready = True

app = FastAPI(title="On-Call Handover Assistant")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)


class Incident(BaseModel):
    title: str
    details: str
    status: str = "ongoing"      # ongoing | resolved | monitoring
    severity: str = "medium"     # low | medium | high | critical
    engineer: str


class HandoverRequest(BaseModel):
    model_config = {"extra": "allow"}
    from_engineer: str = "the previous engineer"
    to_engineer: str = "the next engineer"


class Feedback(BaseModel):
    engineer: str                # the engineer who READ the report
    feedback: str                # useful | not_needed | need_more_detail
    note: str = ""


def recall_texts(query: str) -> list[str]:
    res = hs.recall(bank_id=BANK_ID, query=query)
    seen, out = set(), []
    for r in res.results:
        t = r.text.strip()
        if t and t not in seen:
            seen.add(t)
            out.append(t)
    return out


def is_feedback(text: str) -> bool:
    t = text.lower()
    return "feedback" in t or "prefer" in t


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/incidents")
def log_incident(inc: Incident):
    ensure_bank()
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    content = (
        f"Incident update at {now} by engineer {inc.engineer}: '{inc.title}'. "
        f"Severity: {inc.severity}. Status: {inc.status}. Details: {inc.details}"
    )
    hs.retain(bank_id=BANK_ID, content=content, context="incident_log")
    return {"ok": True}


@app.post("/handover")
def handover(req: HandoverRequest):
    ensure_bank()
    incidents = [
        t for t in recall_texts(
            "Which incidents are ongoing, unresolved, recurring, or high severity? "
            "What actions are pending?"
        )
        if not is_feedback(t)
    ][:15]
    prefs = [
        t for t in recall_texts(
            f"What feedback has {req.to_engineer} given about handover reports? "
            f"What format or detail level does {req.to_engineer} prefer?"
        )
        if is_feedback(t)
    ][:5]
    if not incidents:
        raise HTTPException(404, "No incidents in memory yet. Log some first.")

    if prefs:
        style = (
            "STRICTLY FOLLOW these preferences from the receiving engineer:\n"
            + "\n".join("- " + t for t in prefs)
            + "\nKeep the report under 150 words, plain bullet points, no tables, "
            "no timelines. Put PENDING ACTIONS first."
        )
    else:
        style = (
            "No preferences known yet. Use a standard detailed format: "
            "Summary, then each ongoing incident with its timeline and status, "
            "then resolved incidents, then pending actions. About 250 words, no tables."
        )

    prompt = f"""You are an on-call handover assistant.
Write a shift handover report from {req.from_engineer} to {req.to_engineer}.

INCIDENT MEMORY (use only this):
{chr(10).join('- ' + t for t in incidents)}

STYLE INSTRUCTIONS:
{style}

Rules:
- Flag recurring issues (same problem seen more than once) clearly.
- Do not invent facts that are not in the incident memory.
- If you applied a preference, end with one line: 'Adapted using your feedback: <what you changed>'
"""
    out = llm.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1500,
    )
    return {
        "report": out.choices[0].message.content,
        "memories_used": len(incidents),
        "preferences_used": prefs,
    }


@app.post("/feedback")
def feedback(fb: Feedback):
    ensure_bank()
    content = (
        f"Handover feedback from engineer {fb.engineer}: {fb.feedback}. "
        f"Note: {fb.note}. Use this to shape future handover reports for {fb.engineer}."
    )
    hs.retain(bank_id=BANK_ID, content=content, context="handover_feedback")
    return {"ok": True}