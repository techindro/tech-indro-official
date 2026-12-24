-- ============================================================================
-- Migration 002: Tech Indro Pi Agent — Persistent Career Memory & Proactive Engine
-- Target: PostgreSQL 15+ with pgvector (Supabase / Neon / AWS RDS / Self-hosted)
-- Safe & idempotent: uses IF NOT EXISTS throughout
-- ============================================================================

-- Vector extension for semantic RAG retrieval (project <-> JD matching)
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. PERSISTENT CAREER PROFILES (L2 backing for Redis L1 cache)
CREATE TABLE IF NOT EXISTS pi_career_profiles (
    user_id VARCHAR(100) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255),
    headline VARCHAR(255),
    target_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
    preferred_locations JSONB NOT NULL DEFAULT '[]'::jsonb,
    skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    parsed_resume_text TEXT,
    github_url TEXT,
    linkedin_url TEXT,
    portfolio_url TEXT,
    briefing_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    briefing_hour_ist SMALLINT NOT NULL DEFAULT 8 CHECK (briefing_hour_ist BETWEEN 0 AND 23),
    briefing_email VARCHAR(255),
    webhook_url TEXT,
    profile_embedding vector(1536),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. USER PROJECTS (RAG knowledge base matched against target JDs)
CREATE TABLE IF NOT EXISTS pi_user_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    summary TEXT NOT NULL,
    tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
    repo_url TEXT,
    live_url TEXT,
    metrics_verified JSONB NOT NULL DEFAULT '{}'::jsonb,
    embedding vector(1536),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pi_projects_user ON pi_user_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_pi_projects_embedding
    ON pi_user_projects USING hnsw (embedding vector_cosine_ops)
    WITH (m = 16, ef_construction = 64);

-- 3. OUTREACH HISTORY, APPROVALS & 4-DAY FOLLOW-UP TRACKER
CREATE TABLE IF NOT EXISTS pi_outreach_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id VARCHAR(100),
    job_url TEXT,
    company VARCHAR(255) NOT NULL,
    role_title VARCHAR(255) NOT NULL,
    channel VARCHAR(24) NOT NULL CHECK (channel IN ('email', 'linkedin', 'portal')),
    recipient_name VARCHAR(255),
    recipient_role VARCHAR(120),
    recipient_email VARCHAR(255),
    subject VARCHAR(300),
    body TEXT,
    connection_note VARCHAR(320),
    pitch_deck JSONB,
    jd_analysis JSONB,
    matched_project_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    critic_report JSONB,
    status VARCHAR(32) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'pending_approval', 'approved', 'sent', 'replied', 'interview', 'rejected', 'archived')),
    approval_token_hash CHAR(64),
    approval_expires_at TIMESTAMPTZ,
    sent_at TIMESTAMPTZ,
    replied_at TIMESTAMPTZ,
    recruiter_response TEXT,
    follow_up_due_at TIMESTAMPTZ,
    follow_up_count SMALLINT NOT NULL DEFAULT 0,
    follow_up_draft TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pi_outreach_user_status
    ON pi_outreach_records(user_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pi_outreach_followup_due
    ON pi_outreach_records(follow_up_due_at)
    WHERE status = 'sent' AND replied_at IS NULL AND follow_up_count < 2;
CREATE UNIQUE INDEX IF NOT EXISTS idx_pi_outreach_approval_hash
    ON pi_outreach_records(approval_token_hash)
    WHERE approval_token_hash IS NOT NULL;

-- 4. DAILY MORNING BRIEFINGS (BullMQ idempotency + delivery audit)
CREATE TABLE IF NOT EXISTS pi_daily_briefings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    briefing_date DATE NOT NULL,
    job_count SMALLINT NOT NULL DEFAULT 0,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    email_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    webhook_status VARCHAR(32) NOT NULL DEFAULT 'skipped',
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, briefing_date)
);

CREATE INDEX IF NOT EXISTS idx_pi_briefings_date ON pi_daily_briefings(briefing_date DESC);

-- 5. JOB EMBEDDINGS (semantic job-to-profile ranking cache)
CREATE TABLE IF NOT EXISTS pi_job_embeddings (
    job_id VARCHAR(100) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    summary TEXT,
    embedding vector(1536),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pi_job_embeddings_hnsw
    ON pi_job_embeddings USING hnsw (embedding vector_cosine_ops)
    WITH (m = 16, ef_construction = 64);

-- 6. PHASE 4 READY: PLAYWRIGHT HUMAN-IN-THE-LOOP PORTAL SUBMISSIONS
CREATE TABLE IF NOT EXISTS pi_application_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    outreach_id UUID REFERENCES pi_outreach_records(id) ON DELETE CASCADE,
    user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    portal_url TEXT NOT NULL,
    form_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
    screenshot_path TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'pending_approval'
        CHECK (status IN ('pending_approval', 'approved', 'rejected', 'submitted', 'failed')),
    decided_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pi_app_approvals_user ON pi_application_approvals(user_id, status);

-- 7. PHASE 5 READY: COMPANY DOSSIER CACHE
CREATE TABLE IF NOT EXISTS pi_company_dossiers (
    company_slug VARCHAR(160) PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    summary TEXT,
    tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
    funding_stage VARCHAR(120),
    recent_news JSONB NOT NULL DEFAULT '[]'::jsonb,
    fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days')
);

-- Shared updated_at trigger
CREATE OR REPLACE FUNCTION pi_touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_pi_profiles_updated ON pi_career_profiles;
CREATE TRIGGER trg_pi_profiles_updated
    BEFORE UPDATE ON pi_career_profiles
    FOR EACH ROW EXECUTE FUNCTION pi_touch_updated_at();

DROP TRIGGER IF EXISTS trg_pi_projects_updated ON pi_user_projects;
CREATE TRIGGER trg_pi_projects_updated
    BEFORE UPDATE ON pi_user_projects
    FOR EACH ROW EXECUTE FUNCTION pi_touch_updated_at();

DROP TRIGGER IF EXISTS trg_pi_outreach_updated ON pi_outreach_records;
CREATE TRIGGER trg_pi_outreach_updated
    BEFORE UPDATE ON pi_outreach_records
    FOR EACH ROW EXECUTE FUNCTION pi_touch_updated_at();
