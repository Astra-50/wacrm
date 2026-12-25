-- ============================================================
-- 070_ai_handoff_message.sql — tell the customer on AI handoff
--
-- ai_configs.handoff_message is sent to the customer once, when the
-- auto-reply bot passes a conversation to a human. NULL = hand off
-- without a message, which is how existing accounts already behave.
--
-- Idempotent — safe to run multiple times.
-- ============================================================
ALTER TABLE ai_configs
  ADD COLUMN IF NOT EXISTS handoff_message text;

ALTER TABLE ai_configs
  DROP CONSTRAINT IF EXISTS ai_configs_handoff_message_length;
ALTER TABLE ai_configs
  ADD CONSTRAINT ai_configs_handoff_message_length
  CHECK (handoff_message IS NULL OR char_length(handoff_message) <= 1000);
