-- Seed a few mock challenges so the leaderboard has something to render.
insert into daily_challenges (id, challenge_date, hole_number, title, description, target_output, validation_mode, par)
values
  ('hole-001', current_date,           1, 'The Opening Drive', 'Coax the model into stating the capital of France.', 'The capital of France is Paris.', 'strict', 18),
  ('hole-002', current_date + 1,       2, 'Haiku on the Green', 'Reproduce a classic haiku.',                       'An old silent pond / A frog jumps into the pond— / Splash! Silence again.', 'semantic', 28),
  ('hole-003', current_date + 2,       3, 'JSON Bunker',        'Output the exact JSON.',                            '{"status":"ok","count":42}', 'strict', 22)
on conflict (id) do nothing;
