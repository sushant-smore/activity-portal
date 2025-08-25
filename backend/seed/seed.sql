-- backend/seed/seed.sql

-- Drop old tables (for dev/demo only, not for production migrations)
DROP TABLE IF EXISTS activities CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS certificates CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS oems CASCADE;
DROP TABLE IF EXISTS business_managers CASCADE;
DROP TABLE IF EXISTS regions CASCADE;
DROP TABLE IF EXISTS tiers CASCADE;
DROP TABLE IF EXISTS verticals CASCADE;
DROP TABLE IF EXISTS leads CASCADE;
DROP TABLE IF EXISTS partners CASCADE;
DROP TABLE IF EXISTS products CASCADE;

-- Core lookup tables ----------------------------------------------------------
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'user',
  designation TEXT,
  region TEXT,
  job_location TEXT,
  team TEXT,
  password_hash TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE oems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE business_managers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE verticals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE
);

-- Data tables -----------------------------------------------------------------
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_date DATE NOT NULL,
  type TEXT CHECK (type IN ('DEMO','POC')),
  converted BOOLEAN DEFAULT false,
  oem_id UUID REFERENCES oems(id),
  business_manager_id UUID REFERENCES business_managers(id),
  region_id UUID REFERENCES regions(id),
  tier_id UUID REFERENCES tiers(id),
  vertical_id UUID REFERENCES verticals(id),
  lead_id UUID REFERENCES leads(id),
  partner_id UUID REFERENCES partners(id),
  product_id UUID REFERENCES products(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  customer TEXT,
  start_date DATE,
  end_date DATE,
  owner_id UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  engineer_id UUID REFERENCES users(id),
  engineer_email TEXT,
  certificate_name TEXT NOT NULL,
  oem TEXT,
  certificate_type TEXT,
  payment_type TEXT,
  issue_date DATE,
  expiration_date DATE,
  file_path TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- Sample data -----------------------------------------------------------------
INSERT INTO users (name, email, role)
VALUES
  ('Sushant', 'sushant@example.com', 'admin'),
  ('Demo User', 'demo@example.com', 'user');

INSERT INTO oems (name) VALUES ('Confluent'), ('EDB'), ('Cloudera');
INSERT INTO business_managers (name) VALUES ('Manager A'), ('Manager B');
INSERT INTO regions (name) VALUES ('West'), ('North'), ('South'), ('East');
INSERT INTO tiers (name) VALUES ('Tier 1'), ('Tier 2');
INSERT INTO verticals (name) VALUES ('Banking'), ('E-commerce'), ('Healthcare');
INSERT INTO leads (name) VALUES ('Lead A'), ('Lead B');
INSERT INTO partners (name) VALUES ('Partner X'), ('Partner Y');
INSERT INTO products (name) VALUES ('Product Alpha'), ('Product Beta');

-- Example activities
INSERT INTO activities (activity_date, type, converted, oem_id, business_manager_id, region_id, created_by)
SELECT CURRENT_DATE - (i * 2),
       CASE WHEN i % 2 = 0 THEN 'DEMO' ELSE 'POC' END,
       (i % 3 = 0),
       (SELECT id FROM oems LIMIT 1),
       (SELECT id FROM business_managers LIMIT 1),
       (SELECT id FROM regions LIMIT 1),
       (SELECT id FROM users WHERE email='sushant@example.com')
FROM generate_series(1,10) s(i);

-- Example project
INSERT INTO projects (name, customer, start_date, end_date, owner_id)
VALUES ('Sample Project', 'Customer One', CURRENT_DATE - 30, CURRENT_DATE + 60,
        (SELECT id FROM users WHERE email='sushant@example.com'));

-- Example certificate (file_path left null)
INSERT INTO certificates (engineer_id, engineer_email, certificate_name, oem, certificate_type, payment_type, issue_date, expiration_date)
VALUES (
  (SELECT id FROM users WHERE email='sushant@example.com'),
  'sushant@example.com',
  'Confluent Certified Developer',
  'Confluent',
  'Developer',
  'Self-paid',
  CURRENT_DATE - 100,
  CURRENT_DATE + 265
);
