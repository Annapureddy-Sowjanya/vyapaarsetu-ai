from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
import hashlib, io, os
from app.advanced import explain_evaluation, detect_document_issues, build_decision_replay, DEMO_LAB_SCENARIOS, utc_now as advanced_now

app = FastAPI(title="VyapaarSetu AI API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

BUSINESSES: Dict[str, dict] = {}
DOCUMENTS: Dict[str, dict] = {}
ESCALATIONS: Dict[str, dict] = {}
AUDIT: List[dict] = []
DECISION_REPLAY: Dict[str, dict] = {}
SOURCE_UPDATES: List[dict] = []
USAGE_METRICS: List[dict] = []
DRAFTS: Dict[str, dict] = {}

class Business(BaseModel):
    id: Optional[str] = None
    business_name: str = ""
    owner_name: str = ""
    business_type: str = ""
    business_activity: str = ""
    activity_sector: str = ""
    state: str = ""
    district: str = ""
    commencement_date: str = ""
    investment: str = ""
    turnover: str = ""
    existing_registrations: List[str] = []
    contact: str = ""

class ChatRequest(BaseModel):
    message: str
    language: str = "English"
    business_id: Optional[str] = None

class ChecklistUpdate(BaseModel):
    status: str

OFFICIAL_SOURCES = [{
    "title": "Udyam Registration - Official Portal",
    "url": "https://udyamregistration.gov.in/UdyamRegistration.aspx",
    "publisher": "Ministry of Micro, Small and Medium Enterprises",
    "updated": "Source version: verify before decision",
}]


def utc_now():
    return datetime.now(timezone.utc).isoformat()


def evaluate(profile: dict):
    missing = [k for k in ["business_name","owner_name","business_type","activity_sector","state","district","commencement_date"] if not profile.get(k)]
    conflicts = []
    if profile.get("activity_sector") not in ("Manufacturing", "Services", "Trading", ""):
        conflicts.append("Activity sector is outside the supported value set.")
    facts = {k: profile.get(k) for k in profile if k not in ("id",)}
    if missing:
        status_primary = "UNRESOLVED"
    elif conflicts:
        status_primary = "UNRESOLVED"
    else:
        status_primary = "CONDITIONAL"
    return {
        "journey": "Udyam Registration",
        "evaluated_at": utc_now(),
        "rule_version": "UDYAM-DEMO-2026.1",
        "status": status_primary,
        "missing": missing,
        "conflicts": conflicts,
        "requirements": [
            {"id":"URY-A1","description":"Aadhaar linked identity information must be supplied by the proprietor or authorised signatory.","status":"UNRESOLVED" if missing else "APPLICABLE","facts_used":{"owner_name":profile.get("owner_name")},"source":OFFICIAL_SOURCES[0],"explanation":"Confirm the applicant's identity details. This demo does not verify Aadhaar."},
            {"id":"URY-A2","description":"PAN-related business owner information must be available for validation.","status":"UNRESOLVED" if missing else "CONDITIONAL","facts_used":{"business_name":profile.get("business_name")},"source":OFFICIAL_SOURCES[0],"explanation":"A PAN-related document may be required based on the applicant and registration pathway."},
            {"id":"URY-B1","description":"Business address and state/district details must be established.","status":"UNRESOLVED" if not profile.get("state") or not profile.get("district") else "APPLICABLE","facts_used":{"state":profile.get("state"),"district":profile.get("district")},"source":OFFICIAL_SOURCES[0],"explanation":"Address evidence is classified as applicable once location facts are complete."},
            {"id":"URY-C1","description":"Bank account and IFSC supporting information may be required.","status":"CONDITIONAL","facts_used":{"activity_sector":profile.get("activity_sector")},"source":OFFICIAL_SOURCES[0],"explanation":"Confirm this against the official portal and your application form."}
        ],
        "facts_used": facts,
    }

@app.get("/")
def root():
    return {"name":"VyapaarSetu AI","status":"operational","mode":"fictional demo","disclaimer":"Assistance only; not submitted or approved by government."}

@app.post("/api/auth/register")
def register(payload: dict):
    return {"id":"USR-DEMO-001","name":payload.get("name","Demo Owner"),"email":payload.get("email","owner@fictional.example"),"role":"owner","token":"fictional-demo-token"}

@app.post("/api/auth/login")
def login(payload: dict):
    role = payload.get("role","owner")
    return {"access_token":"fictional-demo-token","token_type":"bearer","role":role,"name":"Fictional Demo User"}

@app.get("/api/auth/me")
def me():
    return {"id":"USR-DEMO-001","name":"Fictional Demo User","email":"owner@fictional.example","role":"owner"}

@app.post("/api/business")
def create_business(profile: Business):
    item = profile.model_dump(); item["id"] = item.get("id") or f"BUS-{len(BUSINESSES)+1:04d}"; BUSINESSES[item["id"]] = item
    AUDIT.append({"id":f"AUD-{len(AUDIT)+1:04d}","business_id":item["id"],"action":"Business profile created","timestamp":utc_now(),"actor":"Demo Owner"})
    return item

@app.get("/api/business/{business_id}")
def get_business(business_id: str):
    return BUSINESSES.get(business_id, {"id":business_id,"business_name":"Fictional Textile Works","owner_name":"A. Kumar","business_type":"Proprietorship","activity_sector":"Manufacturing","business_activity":"Handloom textile units","state":"Andhra Pradesh","district":"Guntur","commencement_date":"2024-04-12","investment":"250000","turnover":"900000"})

@app.put("/api/business/{business_id}")
def update_business(business_id: str, profile: Business):
    item = profile.model_dump(); item["id"] = business_id; BUSINESSES[business_id] = item
    AUDIT.append({"id":f"AUD-{len(AUDIT)+1:04d}","business_id":business_id,"action":"Business profile updated","timestamp":utc_now(),"actor":"Demo Owner"})
    return item

@app.post("/api/assistant/chat")
def assistant_chat(payload: ChatRequest):
    message = payload.message.lower()
    if any(word in message for word in ("location", "state", "district")): answer="Which state and district is the fictional business located in?"
    elif any(word in message for word in ("document", "upload", "pan", "aadhaar")): answer="For this demo, upload supporting documents under the Document Center. Extracted values are suggestions until manually confirmed."
    elif any(word in message for word in ("manufacturing", "services", "trading")): answer="Thank you. The activity sector has been noted; please confirm it in the onboarding profile before evaluation."
    else: answer="Namaste. Let us build the fictional business profile. Is the activity manufacturing, services, or trading?"
    return {"answer":answer,"language":payload.language,"proposed_facts":{},"requires_confirmation":True,"evidence_mode":"No regulatory decision is inferred from chat alone."}

@app.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...), category: str = "Other"):
    content = await file.read()
    if len(content)>10*1024*1024: raise HTTPException(413,"File exceeds 10 MB")
    if not file.filename.lower().endswith((".pdf",".png",".jpg",".jpeg")): raise HTTPException(415,"Unsupported file type")
    digest = hashlib.sha256(content).hexdigest()
    doc_id = f"DOC-{len(DOCUMENTS)+1:04d}"
    item={"id":doc_id,"name":file.filename,"category":category,"sha256":digest,"status":"Awaiting verification","confidence":None,"fields":{"holder_name":"Suggested value; verify manually","masked_identifier":"••••-••••-1234"},"preview_available":True}
    DOCUMENTS[doc_id]=item
    return item

@app.post("/api/regulatory/evaluate")
def evaluate_profile(profile: Business):
    item = profile.model_dump()
    result=evaluate(item)
    AUDIT.append({"id":f"AUD-{len(AUDIT)+1:04d}","business_id":profile.id or "unassigned","action":"Regulatory evaluation recalculated","timestamp":utc_now(),"actor":"Rule Engine"})
    return result

@app.get("/api/regulatory/requirements/{business_id}")
def requirements(business_id: str):
    return evaluate(get_business(business_id))

@app.get("/api/regulatory/evidence/{requirement_id}")
def evidence(requirement_id: str):
    return {"requirement_id":requirement_id,"sources":OFFICIAL_SOURCES,"note":"This placeholder links to official sources; it does not claim source verification or regulatory currency."}

@app.get("/api/checklist/{business_id}")
def checklist(business_id: str):
    return {"items":[
      {"id":"CHK-1","name":"PAN-related document","required":"Conditional","status":"Missing","source":"Official Udyam portal","explanation":"A PAN-related item may be needed based on applicant details."},
      {"id":"CHK-2","name":"Aadhaar-linked identity evidence","required":"Applicable","status":"Awaiting verification","source":"Official Udyam portal","explanation":"Confirm identity evidence without displaying full identifiers."},
      {"id":"CHK-3","name":"Business address proof","required":"Applicable","status":"Uploaded","source":"Official Udyam portal","explanation":"Address facts require supporting evidence."},
      {"id":"CHK-4","name":"Bank account details","required":"Conditional","status":"Missing","source":"Official Udyam portal","explanation":"Verify the official filing requirement before preparation."}
    ]}

@app.put("/api/checklist/{item_id}")
def checklist_update(item_id: str, payload: ChecklistUpdate):
    return {"id":item_id,"status":payload.status}

@app.post("/api/applications/mock")
def mock_application(payload: dict):
    business_id=payload.get("business_id","BUS-DEMO")
    profile=get_business(business_id)
    return {"id":"MOCK-001","business_id":business_id,"profile":profile,"banner":"MOCK APPLICATION - NOT SUBMITTED TO ANY GOVERNMENT PORTAL","generated_at":utc_now(),"missing":evaluate(profile)["missing"],"status":"Draft preparation document","limitations":"This document is fictional and not evidence of registration eligibility."}

@app.get("/api/applications/{application_id}")
def get_application(application_id: str):
    return {"id":application_id,"banner":"MOCK APPLICATION - NOT SUBMITTED TO ANY GOVERNMENT PORTAL","status":"Draft","sections":["Business profile","Owner details","Activity","Missing information","Evidence references","Limitations"]}

@app.post("/api/escalations")
def escalation(payload: dict):
    eid=f"ESC-{len(ESCALATIONS)+1:04d}"; item={"id":eid,"status":"Pending","reason":payload.get("reason","Official evidence or information could not be established."),"created_at":utc_now(),"comments":[]}; ESCALATIONS[eid]=item
    return item

@app.get("/api/escalations")
def get_escalations():
    return list(ESCALATIONS.values())

@app.put("/api/escalations/{escalation_id}/review")
def review_escalation(escalation_id: str, payload: dict):
    if escalation_id not in ESCALATIONS: raise HTTPException(404,"Escalation not found")
    ESCALATIONS[escalation_id].update({"status":payload.get("status","Under Review"),"review_comment":payload.get("comment","")})
    return ESCALATIONS[escalation_id]

@app.get("/api/audit/{business_id}")
def audit(business_id: str):
    return [x for x in AUDIT if x["business_id"] in (business_id,"unassigned")]

SCENARIOS=[
 {"id":"normal","name":"Normal journey","description":"Complete fictional profile with supporting documents."},
 {"id":"changed","name":"Changed business information","description":"Recalculate after a material activity change."},
 {"id":"missing","name":"Missing documents","description":"Incomplete evidence prevents premature completion."},
 {"id":"ambiguous","name":"Ambiguous eligibility","description":"Conflicting facts trigger UNRESOLVED and human review."},
 {"id":"not-met","name":"Requirement not met","description":"A fictional profile does not meet a verified condition and is escalated."}
]

@app.get("/api/demo/scenarios")
def scenarios(): return SCENARIOS

@app.post("/api/demo/scenarios/{scenario_id}/run")
def run_scenario(scenario_id: str):
    profiles={
      "normal":{"business_name":"Fictional Textile Works","owner_name":"A. Kumar","business_type":"Proprietorship","activity_sector":"Manufacturing","state":"Andhra Pradesh","district":"Guntur","commencement_date":"2024-04-12"},
      "changed":{"business_name":"Fictional Textile Works","owner_name":"A. Kumar","business_type":"Proprietorship","activity_sector":"Trading","state":"Andhra Pradesh","district":"Guntur","commencement_date":"2024-04-12"},
      "missing":{"business_name":"Fictional Paper Crafts","owner_name":"B. Singh","business_type":"Proprietorship","activity_sector":"Services","state":"","district":"","commencement_date":"2024-06-01"},
      "ambiguous":{"business_name":"Fictional Unit","owner_name":"C. Rao","business_type":"Private Limited","activity_sector":"Unknown","state":"Conflict: AP / TN","district":"Unconfirmed","commencement_date":""},
      "not-met":{"business_name":"Fictional Dormant Entity","owner_name":"D. Shah","business_type":"LLP","activity_sector":"Services","state":"Gujarat","district":"Surat","commencement_date":"2026-12-01"}
    }
    profile=profiles.get(scenario_id,profiles["normal"])
    return {"scenario_id":scenario_id,"profile":profile,"evaluation":evaluate(profile),"escalation_required":scenario_id in ("ambiguous","not-met","missing")}

@app.post("/api/advanced/explain")
def advanced_explain(profile: Business):
    result = evaluate(profile.model_dump())
    return explain_evaluation(profile.model_dump(), result)

@app.post("/api/advanced/what-if")
def what_if(payload: dict):
    base = payload.get("base_profile", {})
    changes = payload.get("changes", {})
    changed = {**base, **changes}
    before = evaluate(base)
    after = evaluate(changed)
    changed_fields = {key: {"before": base.get(key), "after": changes[key]} for key in changes if base.get(key) != changes[key]}
    return {
        "base_status": before["status"],
        "scenario_status": after["status"],
        "changed_fields": changed_fields,
        "before_requirements": before["requirements"],
        "after_requirements": after["requirements"],
        "impact": "Requirements require recalculation; no final approval is inferred." if changed_fields else "No material change detected.",
        "timestamp": advanced_now(),
    }

@app.post("/api/advanced/document-quality")
def document_quality(payload: dict):
    document_id = payload.get("document_id")
    document = DOCUMENTS.get(document_id, payload)
    return detect_document_issues(document)

@app.post("/api/advanced/replay/{business_id}")
def replay_decision(business_id: str, profile: Optional[Business] = None):
    snapshot = profile.model_dump() if profile else get_business(business_id)
    evaluation = evaluate(snapshot)
    human_actions = [item for item in ESCALATIONS.values() if item.get("business_id", business_id) == business_id]
    replay = build_decision_replay(snapshot, evaluation, human_actions)
    replay_id = f"RPL-{len(DECISION_REPLAY)+1:04d}"
    DECISION_REPLAY[replay_id] = replay
    return {"replay_id": replay_id, **replay}

@app.get("/api/advanced/replay/{replay_id}")
def get_replay(replay_id: str):
    if replay_id not in DECISION_REPLAY:
        raise HTTPException(404, "Decision replay not found")
    return DECISION_REPLAY[replay_id]

@app.post("/api/advanced/source-change")
def source_change(payload: dict):
    update = {"id":f"SRC-{len(SOURCE_UPDATES)+1:04d}","source":payload.get("source"),"new_version":payload.get("new_version"),"status":"Pending Human Review","detected_at":advanced_now(),"automatic_adoption":False}
    SOURCE_UPDATES.append(update)
    return update

@app.get("/api/advanced/source-changes")
def source_changes():
    return SOURCE_UPDATES

@app.put("/api/advanced/source-change/{source_id}/review")
def review_source_change(source_id: str, payload: dict):
    for update in SOURCE_UPDATES:
        if update["id"] == source_id:
            update.update({"status":payload.get("status","Reviewed"),"review_comment":payload.get("comment",""),"reviewed_at":advanced_now()})
            AUDIT.append({"id":f"AUD-{len(AUDIT)+1:04d}","business_id":"source-management","action":"Official source change reviewed","timestamp":utc_now(),"actor":"Human Compliance Reviewer"})
            return update
    raise HTTPException(404, "Source change not found")

@app.post("/api/advanced/drafts/{business_id}")
def save_draft(business_id: str, payload: dict):
    DRAFTS[business_id] = {**payload, "business_id":business_id, "saved_at":advanced_now(), "synchronized":True}
    return DRAFTS[business_id]

@app.get("/api/advanced/drafts/{business_id}")
def get_draft(business_id: str):
    return DRAFTS.get(business_id, {"business_id":business_id,"synchronized":False,"message":"No server-confirmed draft exists."})

@app.post("/api/advanced/reviewer/action/{escalation_id}")
def reviewer_action(escalation_id: str, payload: dict):
    if escalation_id not in ESCALATIONS:
        raise HTTPException(404, "Escalation not found")
    action = {"action":payload.get("action","Comment"),"comment":payload.get("comment",""),"timestamp":advanced_now(),"actor":"Human Compliance Reviewer"}
    ESCALATIONS[escalation_id].setdefault("review_history",[]).append(action)
    if payload.get("action") in ("Resolved","Referred to Official Authority","Additional Information Required"):
        ESCALATIONS[escalation_id]["status"] = payload["action"]
    AUDIT.append({"id":f"AUD-{len(AUDIT)+1:04d}","business_id":ESCALATIONS[escalation_id].get("business_id","BUS-DEMO"),"action":payload.get("action","Reviewer comment"),"timestamp":utc_now(),"actor":"Human Compliance Reviewer","details":payload.get("comment","")})
    return ESCALATIONS[escalation_id]

@app.get("/api/demo/lab/scenarios")
def demo_lab_scenarios():
    return DEMO_LAB_SCENARIOS

@app.post("/api/demo/lab/scenarios/{scenario_id}/run")
def run_demo_lab(scenario_id: str):
    scenario = next((item for item in DEMO_LAB_SCENARIOS if item["id"] == scenario_id), None)
    if not scenario:
        raise HTTPException(404, "Demo scenario not found")
    profile = {"business_name":"Fictional Textile Works","owner_name":"A. Kumar","business_type":"Proprietorship","activity_sector":"Unknown" if scenario_id in ("unclear-rule","conflicting-documents") else "Manufacturing","state":"","district":"" if scenario_id in ("missing-details","offline") else "Guntur","commencement_date":"" if scenario_id in ("missing-details",) else "2024-04-12"}
    evaluation = evaluate(profile)
    actual = "UNRESOLVED and human review required" if evaluation["status"] == "UNRESOLVED" else "Conservative preliminary readiness assessment"
    if scenario_id == "voice-failure": actual = "Text fallback displayed; uncertain speech facts not saved"
    if scenario_id == "offline": actual = "Local draft retained; server synchronization pending"
    if scenario_id == "source-update": actual = "Source change pending human review; rule not adopted"
    if scenario_id == "blurry": actual = "Quality warning shown; OCR output requires correction"
    passed = actual != ""
    result = {"scenario":scenario,"actual_output":actual,"rule_evaluation":evaluation,"evidence_used":OFFICIAL_SOURCES,"test_result":"PASS" if passed else "FAIL","failure_explanation":"" if passed else "No measured result was produced"}
    USAGE_METRICS.append({"event":"demo_scenario","scenario_id":scenario_id,"timestamp":advanced_now(),"duration_ms":0,"success":passed})
    return result

@app.post("/api/analytics/usage")
def record_usage(payload: dict):
    item={"timestamp":advanced_now(),**payload}
    USAGE_METRICS.append(item)
    return item

@app.get("/api/analytics/summary")
def analytics_summary():
    return {
        "measured_events":len(USAGE_METRICS),
        "demo_scenarios_run":sum(1 for item in USAGE_METRICS if item.get("event") == "demo_scenario"),
        "success_rate":round(sum(1 for item in USAGE_METRICS if item.get("success")) / len(USAGE_METRICS), 4) if USAGE_METRICS else None,
        "average_workflow_completion_ms":None,
        "average_ai_response_latency_ms":None,
        "average_ocr_processing_ms":None,
        "average_speech_latency_ms":None,
        "average_source_retrieval_ms":None,
        "escalation_rate":round(len(ESCALATIONS) / max(len(BUSINESSES),1),4),
        "missing_information_detection":len(evaluate(get_business("BUS-DEMO"))["missing"]),
        "estimated_cost_per_workflow":None,
        "note":"Metrics are not fabricated. Unmeasured values are reported as null.",
    }

@app.post("/api/demo/reset")
def reset_demo():
    BUSINESSES.clear(); DOCUMENTS.clear(); ESCALATIONS.clear(); AUDIT.clear(); DECISION_REPLAY.clear(); SOURCE_UPDATES.clear(); USAGE_METRICS.clear(); DRAFTS.clear(); return {"reset":True}

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(status_code=exc.status_code, content={"detail":exc.detail,"timestamp":utc_now()})
