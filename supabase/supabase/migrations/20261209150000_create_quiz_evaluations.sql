-- Migration: Create quiz_evaluations table
-- Stores quiz evaluation results with detailed review data

CREATE TABLE quiz_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID REFERENCES questionnaires(id) ON DELETE CASCADE,
  profiles_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  thread_id TEXT NOT NULL,
  answers JSONB NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  percentage NUMERIC(5,2) NOT NULL,
  review_data JSONB NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure one evaluation per quiz per thread per user
  UNIQUE(quiz_id, profiles_id, thread_id)
);

-- Indexes for common queries
CREATE INDEX idx_quiz_evaluations_thread ON quiz_evaluations(thread_id);
CREATE INDEX idx_quiz_evaluations_profile ON quiz_evaluations(profiles_id);
CREATE INDEX idx_quiz_evaluations_quiz ON quiz_evaluations(quiz_id);

-- Enable RLS
ALTER TABLE quiz_evaluations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own evaluations
CREATE POLICY "Users can view own evaluations" ON quiz_evaluations
  FOR SELECT USING (auth.uid() = profiles_id);

-- Policy: Users can insert their own evaluations
CREATE POLICY "Users can insert own evaluations" ON quiz_evaluations
  FOR INSERT WITH CHECK (auth.uid() = profiles_id);