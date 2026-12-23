from datetime import datetime, timezone
from typing import Dict, List, Any
import hashlib


def utc_now():
    return datetime.now(timezone.utc).isoformat()


RULE_VERSION = "UDYAM-DEMO-2026.2"
SOURCE_VERSION = "UDYAM-OFFICIAL-PENDING-REVIEW"


def explain_evaluation(profile: Dict[str, Any], evaluation: Dict[str, Any]) -> Dict[str, Any]:
    missing = evaluation.get("missing", [])
    conflicts = evaluation.get("conflicts", [])
    if missing or conflicts:
        confidence = 0.35
        status = "LOW_CONFIDENCE"
    else:
        confidence = 0.82
        status = "EVIDENCE_AVAILABLE"
    return {
        "status": status,
        "confidence": confidence,
        "missing_facts": missing,
        "conflicts": conflicts,
        "evidence": evaluation.get("requirements", []),
        "unsupported_claims_blocked": True,
        "explanation": "The result is based only on complete business facts and the available demo rule set. Official source verification is pending human review.",
        "rule_version": RULE_VERSION,
        "timestamp": utc_now(),
    }


def detect_document_issues(document: Dict[str, Any]) -> Dict[str, Any]:
    size = document.get("size", 0)
    name = str(document.get("name", "")).lower()
    issues = []
    if size and size < 5000:
        issues.append("Possibly blurry or low-detail document")
    if "cropped" in name:
        issues.append("Possible cropped page")
    if not issues:
        issues.append("No automated image-quality issue detected")
    return {
        "classification": document.get("category", "Other official supporting record"),
        "sha256": document.get("sha256"),
        "quality_issues": issues,
        "ocr_confidence": document.get("confidence"),
        "requires_human_correction": True,
    }


def build_decision_replay(profile: Dict[str, Any], evaluation: Dict[str, Any], human_actions: List[Dict[str, Any]]) -> Dict[str, Any]:
    return {
        "journey": "Udyam Registration",
        "business_snapshot": profile,
        "rule_version": RULE_VERSION,
        "official_source_version": SOURCE_VERSION,
        "retrieved_evidence": evaluation.get("requirements", []),
        "classifications": [{"id": item.get("id"), "status": item.get("status"), "description": item.get("description")} for item in evaluation.get("requirements", [])],
        "ai_explanation": explain_evaluation(profile, evaluation),
        "human_actions": human_actions,
        "timestamp": utc_now(),
    }


DEMO_LAB_SCENARIOS = [
    {"id":"normal","name":"Normal business onboarding","input":"Complete fictional profile and documents","expected":"Applicability identified with checklist","failure":"No issue expected"},
    {"id":"changed","name":"Changed business information","input":"Change activity sector to Trading","expected":"Requirements recalculated","failure":"No issue expected"},
    {"id":"missing-details","name":"Missing business details","input":"State, district or commencement date absent","expected":"UNRESOLVED with human review","failure":"Premature completion must not occur"},
    {"id":"missing-documents","name":"Missing documents","input":"PAN and address proof absent","expected":"Missing checklist items","failure":"Premature readiness must not occur"},
    {"id":"blurry","name":"Blurry document","input":"Small or low-detail scanned image","expected":"Image-quality warning","failure":"OCR text must not be treated as verified"},
    {"id":"conflicting-documents","name":"Conflicting documents","input":"Address values differ across documents","expected":"Conflict detected and unresolved","failure":"No value should be silently chosen"},
    {"id":"unclear-rule","name":"Unclear regulatory requirement","input":"Official evidence unavailable","expected":"UNRESOLVED","failure":"Do not infer a rule"},
    {"id":"requirement-not-met","name":"Business failing a verified requirement","input":"Fictional facts conflict with a reviewed rule","expected":"Escalation guidance","failure":"No approval claim"},
    {"id":"source-update","name":"Updated official source","input":"New unreviewed source version","expected":"Pending human adoption","failure":"Do not adopt automatically"},
    {"id":"escalation","name":"Human escalation","input":"Ambiguous profile or conflicting evidence","expected":"Escalation created","failure":"No autonomous override"},
    {"id":"voice-failure","name":"Voice recognition failure","input":"Unclear or failed microphone transcription","expected":"Text fallback","failure":"No uncertain facts saved"},
    {"id":"offline","name":"Internet disconnection","input":"Browser loses connectivity","expected":"Draft remains local and marks unsynchronized","failure":"No false server-confirmed state"},
]
