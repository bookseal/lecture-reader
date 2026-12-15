ALTER TABLE reading_progress ADD COLUMN answers TEXT NOT NULL DEFAULT '{}';
ALTER TABLE reading_progress ADD COLUMN correct_quizzes TEXT NOT NULL DEFAULT '{}';
ALTER TABLE reading_progress ADD COLUMN done INTEGER NOT NULL DEFAULT 0;
