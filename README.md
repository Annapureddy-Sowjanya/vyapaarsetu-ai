# VyapaarSetu AI

A fictional, voice-first Udyam Registration preparation platform for MSMEs. It is assistance software only: it does not submit applications, determine legal approval, or certify compliance.

## Stack

- React, Vite, React Router, Tailwind CSS, Lucide
- FastAPI, Pydantic, SQLAlchemy-ready MySQL configuration
- Optional OCR, OCR fallback, RAG, STT, TTS and LLM provider interfaces
- Docker Compose

## Windows PowerShell setup

### Backend

```powershell
cd c:\EY_Techathon\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item ..\.env.example ..\.env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Swagger: http://localhost:8000/docs

### Frontend

```powershell
cd c:\EY_Techathon\frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

### Docker

```powershell
cd c:\EY_Techathon
Copy-Item .env.example .env
docker compose up --build
```

## Advanced features

- Explainability, confidence-aware results and what-if recalculation.
- Reviewer workspace, decision replay and auditable reviewer actions.
- Blurry/document-quality signals and SHA-256 integrity metadata.
- 12-scenario Demo Lab with actual, expected and evidence fields.
- Source-change review: unreviewed updates are never adopted automatically.
- Local offline draft mode, large-text and high-contrast settings.
- Analytics report only recorded usage; unmeasured values remain null.
- External LLM, STT, TTS and OCR providers use environment configuration and safe fallbacks.

## Demo safety

All records are fictional. The rule engine is conservative and unresolved items must receive human review. The mock application must never be presented as a submitted or approved registration.

## API

Core routes are documented by FastAPI OpenAPI at `/docs`. Optional external provider credentials are environment-configured and no keys are committed.
