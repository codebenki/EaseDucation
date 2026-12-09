-- Add quiz_id and file_name columns to chat_messages
ALTER TABLE chat_messages 
ADD COLUMN IF NOT EXISTS quiz_id UUID REFERENCES questionnaires(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS file_name TEXT;

-- Index for quiz_id lookups
CREATE INDEX IF NOT EXISTS idx_chat_messages_quiz_id ON chat_messages(quiz_id);