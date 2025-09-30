-- Create a simple test table for CRUD operations
CREATE TABLE IF NOT EXISTS test_items (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (optional for testing)
-- ALTER TABLE test_items ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows all operations (for testing purposes)
-- CREATE POLICY "Allow all operations" ON test_items FOR ALL USING (true);
