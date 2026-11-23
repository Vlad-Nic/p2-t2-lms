-- Development seed placeholder: add at least 10 valid rows per agreed table.
-- Scope team-owned records by team_id; use synthetic data only.
-- SQL auto-initialization is disabled. Coordinate loading with M1.
-- =====================================================================
-- Development seed data (synthetic only). Load AFTER Flyway has created the tables.
-- Each module appends its own section below, in module order (M1 first,
-- because other modules reference users.id).
-- INSERT IGNORE makes the file safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- M1 Identity, Users & Roles (owner: Kervin Benoit)
-- All dev users share the password:  Password123!   (BCrypt hash below)
-- ids 1-2 = admins, 3-6 = trainers, 7-14 = learners, 15 = inactive learner
-- ---------------------------------------------------------------------
INSERT IGNORE INTO users (id, email, password_hash, first_name, last_name, phone, is_active) VALUES
    (1,  'admin1@lms.dev',    '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Alice',   'Admin',    '555-0101', TRUE),
    (2,  'admin2@lms.dev',    '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Aaron',   'Adams',    '555-0102', TRUE),
    (3,  'trainer1@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Tina',    'Turner',   '555-0201', TRUE),
    (4,  'trainer2@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Tom',     'Thompson', '555-0202', TRUE),
    (5,  'trainer3@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Teresa',  'Torres',   '555-0203', TRUE),
    (6,  'trainer4@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Tyler',   'Tate',     '555-0204', TRUE),
    (7,  'learner1@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Liam',    'Lopez',    '555-0301', TRUE),
    (8,  'learner2@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Lara',    'Lewis',    '555-0302', TRUE),
    (9,  'learner3@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Leo',     'Long',     '555-0303', TRUE),
    (10, 'learner4@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Lucy',    'Lane',     '555-0304', TRUE),
    (11, 'learner5@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Logan',   'Lee',      '555-0305', TRUE),
    (12, 'learner6@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Lily',    'Larsen',   '555-0306', TRUE),
    (13, 'learner7@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Lucas',   'Lambert',  '555-0307', TRUE),
    (14, 'learner8@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Layla',   'Lynch',    '555-0308', TRUE),
    (15, 'inactive@lms.dev',  '$2a$10$Y6HInv.7wi8v1S0J0IDs2OeoccsQ5Dtdv3vim7hw7t9KxdmdGJLNi', 'Ivan',    'Inactive', '555-0399', FALSE);

INSERT IGNORE INTO user_roles (user_id, role_id)
    SELECT u.id, r.id FROM users u JOIN roles r ON r.name = 'ADMIN'
    WHERE u.email IN ('admin1@lms.dev', 'admin2@lms.dev');

INSERT IGNORE INTO user_roles (user_id, role_id)
    SELECT u.id, r.id FROM users u JOIN roles r ON r.name = 'TRAINER'
    WHERE u.email IN ('trainer1@lms.dev', 'trainer2@lms.dev', 'trainer3@lms.dev', 'trainer4@lms.dev');

INSERT IGNORE INTO user_roles (user_id, role_id)
    SELECT u.id, r.id FROM users u JOIN roles r ON r.name = 'LEARNER'
    WHERE u.email LIKE 'learner%@lms.dev' OR u.email = 'inactive@lms.dev';

-- One admin is also a trainer, to test users with more than one role.
INSERT IGNORE INTO user_roles (user_id, role_id)
    SELECT u.id, r.id FROM users u JOIN roles r ON r.name = 'TRAINER'
    WHERE u.email = 'admin1@lms.dev';

-- ---------------------------------------------------------------------
-- M2 Course & Curriculum: add your seed rows below this line
-- ---------------------------------------------------------------------