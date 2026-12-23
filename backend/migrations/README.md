# Database migrations

The application is MySQL-ready through SQLAlchemy. Use Alembic for production migrations.

Initial migration targets:
- advanced_decision_replays
- official_source_updates
- human_review_actions
- workflow_drafts
- usage_metrics

Do not store raw Aadhaar or PAN values in audit or analytics records.
