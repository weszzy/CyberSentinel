-- CyberSentinel Database Schema
-- Version: 1.0.0

-- Users Table
-- Stores the calculated Trust Score and identity for each Discord user.
CREATE TABLE IF NOT EXISTS users (
    discord_id VARCHAR(32) PRIMARY KEY, -- Discord IDs are massive numbers, stored as strings.
    username VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    trust_score INT DEFAULT 100, -- Starts at 100 (Green), decreases with suspicious activity.
    threat_level VARCHAR(20) DEFAULT 'LOW', -- LOW, MEDIUM, HIGH, CRITICAL
    first_seen_at TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ DEFAULT NOW()
);


-- Stores events to be visualized on the frontend globe.
CREATE TABLE IF NOT EXISTS threat_logs (
    id UUID PRIMARY KEY,
    source_ip VARCHAR(45), -- Supports IPv6
    target_user_id VARCHAR(32),
    threat_type VARCHAR(50) NOT NULL, --  "Phishing Link", "Spam Flood"
    severity VARCHAR(20) NOT NULL,
    lat FLOAT, -- Latitude for 3D Globe visualization
    lng FLOAT, -- Longitude for 3D Globe visualization
    detected_at TIMESTAMPTZ DEFAULT NOW()
);


-- Immutable log of actions taken by the bot (for compliance).
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    action VARCHAR(100) NOT NULL,
    details JSONB,
    performed_at TIMESTAMPTZ DEFAULT NOW()
);