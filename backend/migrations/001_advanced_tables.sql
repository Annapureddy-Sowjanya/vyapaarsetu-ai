-- VyapaarSetu advanced audit and workflow tables
CREATE TABLE IF NOT EXISTS decision_replays (
    id VARCHAR(36) PRIMARY KEY,
    business_id VARCHAR(36) NOT NULL,
    rule_version VARCHAR(64) NOT NULL,
    source_version VARCHAR(64) NOT NULL,
    snapshot_json JSON NOT NULL,
    evidence_json JSON NOT NULL,
    ai_explanation_json JSON NOT NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS official_source_updates (
    id VARCHAR(36) PRIMARY KEY,
    source_url VARCHAR(1024) NOT NULL,
    new_version VARCHAR(128) NOT NULL,
    status VARCHAR(32) NOT NULL,
    detected_at DATETIME NOT NULL,
    reviewed_at DATETIME NULL,
    review_comment TEXT NULL
);

CREATE TABLE IF NOT EXISTS human_review_actions (
    id VARCHAR(36) PRIMARY KEY,
    escalation_id VARCHAR(36) NOT NULL,
    reviewer_id VARCHAR(36) NOT NULL,
    action VARCHAR(64) NOT NULL,
    comment TEXT NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS workflow_drafts (
    business_id VARCHAR(36) PRIMARY KEY,
    draft_json JSON NOT NULL,
    synchronized BOOLEAN NOT NULL DEFAULT FALSE,
    saved_at DATETIME NOT NULL,
    server_confirmed_at DATETIME NULL
);

CREATE TABLE IF NOT EXISTS usage_metrics (
    id VARCHAR(36) PRIMARY KEY,
    event_type VARCHAR(64) NOT NULL,
    duration_ms INTEGER NULL,
    success BOOLEAN NULL,
    cost_estimate DECIMAL(12,6) NULL,
    recorded_at DATETIME NOT NULL
);
