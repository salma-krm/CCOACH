-- Seed admin user (password: admin123 - BCrypt encoded)
INSERT INTO users (email, password, first_name, last_name, role, status, created_at, updated_at)
VALUES (
    'admin@guidegym.com',
    '$2y$10$e4XJdJpJXwHoWyiCkHzMKeUOZVAhqDnZLWshITk2T4K1sh9vcEClO',
    'Admin',
    'GuideGym',
    'ADMIN',
    'ACTIVE',
    NOW(),
    NOW()
)
ON CONFLICT (email) DO NOTHING;
