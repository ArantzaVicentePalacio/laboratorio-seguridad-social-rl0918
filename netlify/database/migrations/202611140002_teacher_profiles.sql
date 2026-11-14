-- Perfil docente voluntario. Los permisos sobre grupos siguen controlados por owner_id.
CREATE TABLE IF NOT EXISTS teacher_profiles (
  user_id text PRIMARY KEY NOT NULL REFERENCES accounts(id),
  created_at text NOT NULL
);
