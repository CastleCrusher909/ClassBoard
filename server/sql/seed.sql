INSERT INTO users (name, email, password_hash)
VALUES
  ('Avery Chen', 'avery@classboard.dev', '$2a$10$7EqJtq98hPqEX7fNZaFWoO5h88N5p9Kf8Z8t1s5u7n0aQ0H7iwY3C'),
  ('Jordan Lee', 'jordan@classboard.dev', '$2a$10$7EqJtq98hPqEX7fNZaFWoO5h88N5p9Kf8Z8t1s5u7n0aQ0H7iwY3C'),
  ('Riley Patel', 'riley@classboard.dev', '$2a$10$7EqJtq98hPqEX7fNZaFWoO5h88N5p9Kf8Z8t1s5u7n0aQ0H7iwY3C');

INSERT INTO classes (name, description, class_code, created_by)
VALUES
  ('Biology 101', 'Intro to cellular biology and lab basics.', 'BIO101', 1),
  ('World History', 'Themes and events from 1500 to modern day.', 'HIST50', 2);

INSERT INTO class_members (class_id, user_id, role)
VALUES
  (1, 1, 'teacher'),
  (1, 2, 'student'),
  (1, 3, 'student'),
  (2, 2, 'teacher'),
  (2, 1, 'student');

INSERT INTO assignments (class_id, title, description, due_date)
VALUES
  (1, 'Lab Report 1', 'Microscope observations and analysis.', '2026-04-02'),
  (1, 'Quiz Prep', 'Review chapters 1-3. Bring questions.', '2026-03-28'),
  (2, 'Primary Source Analysis', 'Pick a letter from 1700s and annotate.', '2026-04-05');

INSERT INTO posts (class_id, assignment_id, author_id, title, body)
VALUES
  (1, NULL, 2, 'Study group for Bio 101?', 'Anyone want to meet Tuesday after school to review chapter 2?'),
  (1, 1, 3, 'Question about slide prep', 'Is it okay if we stain with iodine for the lab report?'),
  (2, NULL, 1, 'Office hours this week', 'I can host an extra session Thursday at 3pm.');

INSERT INTO comments (post_id, parent_comment_id, author_id, body)
VALUES
  (1, NULL, 1, 'Happy to join. I can bring flashcards.'),
  (1, 1, 2, 'Awesome, thanks!'),
  (2, NULL, 1, 'Yes, iodine staining is fine for the report.'),
  (3, NULL, 2, 'Thursday works for me.');

INSERT INTO votes (user_id, target_type, target_id, value)
VALUES
  (1, 'post', 1, 1),
  (2, 'post', 1, 1),
  (3, 'comment', 1, 1);
