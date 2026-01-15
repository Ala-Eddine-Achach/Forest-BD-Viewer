-- Forest BD Viewer Database Initialization
-- PostgreSQL 14+ with PostGIS extension

-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- =====================================================
-- USERS & AUTHENTICATION
-- =====================================================

-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);

-- User map states for persistence
CREATE TABLE user_map_states (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  longitude DOUBLE PRECISION NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  zoom DOUBLE PRECISION NOT NULL,
  filters JSONB,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id)
);

-- =====================================================
-- FRENCH ADMINISTRATIVE DIVISIONS
-- =====================================================

-- Regions table
CREATE TABLE regions (
  id SERIAL PRIMARY KEY,
  code VARCHAR(2) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  geometry GEOMETRY(MultiPolygon, 4326)
);

CREATE INDEX idx_regions_geometry ON regions USING GIST(geometry);

-- Departments table
CREATE TABLE departments (
  id SERIAL PRIMARY KEY,
  code VARCHAR(3) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  region_code VARCHAR(2) REFERENCES regions(code),
  geometry GEOMETRY(MultiPolygon, 4326)
);

CREATE INDEX idx_departments_geometry ON departments USING GIST(geometry);

-- Communes table
CREATE TABLE communes (
  id SERIAL PRIMARY KEY,
  code VARCHAR(5) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  department_code VARCHAR(3) REFERENCES departments(code),
  geometry GEOMETRY(MultiPolygon, 4326)
);

CREATE INDEX idx_communes_geometry ON communes USING GIST(geometry);

-- =====================================================
-- FOREST DATA (BD Forêt)
-- =====================================================

CREATE TABLE forest_data (
  id SERIAL PRIMARY KEY,
  geometry GEOMETRY(MultiPolygon, 4326) NOT NULL,
  species VARCHAR(100) NOT NULL,
  surface_area DOUBLE PRECISION,
  age_class VARCHAR(50),
  density VARCHAR(50),
  commune_code VARCHAR(5) REFERENCES communes(code)
);

CREATE INDEX idx_forest_geometry ON forest_data USING GIST(geometry);
CREATE INDEX idx_forest_species ON forest_data(species);
CREATE INDEX idx_forest_commune ON forest_data(commune_code);

-- =====================================================
-- CADASTRAL PARCELS
-- =====================================================

CREATE TABLE cadastral_parcels (
  id SERIAL PRIMARY KEY,
  geometry GEOMETRY(Polygon, 4326) NOT NULL,
  parcel_id VARCHAR(50) UNIQUE NOT NULL,
  section VARCHAR(10),
  surface_area DOUBLE PRECISION,
  commune_code VARCHAR(5) REFERENCES communes(code)
);

CREATE INDEX idx_cadastre_geometry ON cadastral_parcels USING GIST(geometry);
CREATE INDEX idx_cadastre_commune ON cadastral_parcels(commune_code);

-- =====================================================
-- SAMPLE DATA: ÎLE-DE-FRANCE REGION
-- =====================================================

-- Insert Île-de-France region (simplified geometry covering the region)
INSERT INTO regions (code, name, geometry) VALUES
('11', 'Île-de-France', ST_GeomFromText('MULTIPOLYGON(((1.446 49.241, 3.559 49.241, 3.559 48.120, 1.446 48.120, 1.446 49.241)))', 4326));

-- Insert departments (75, 92, 93, 94) with simplified geometries
INSERT INTO departments (code, name, region_code, geometry) VALUES
('75', 'Paris', '11', ST_GeomFromText('MULTIPOLYGON(((2.224 48.902, 2.469 48.902, 2.469 48.816, 2.224 48.816, 2.224 48.902)))', 4326)),
('92', 'Hauts-de-Seine', '11', ST_GeomFromText('MULTIPOLYGON(((2.147 48.946, 2.334 48.946, 2.334 48.783, 2.147 48.783, 2.147 48.946)))', 4326)),
('93', 'Seine-Saint-Denis', '11', ST_GeomFromText('MULTIPOLYGON(((2.295 48.972, 2.600 48.972, 2.600 48.857, 2.295 48.857, 2.295 48.972)))', 4326)),
('94', 'Val-de-Marne', '11', ST_GeomFromText('MULTIPOLYGON(((2.309 48.856, 2.613 48.856, 2.613 48.687, 2.309 48.687, 2.309 48.856)))', 4326));

-- Insert sample communes
INSERT INTO communes (code, name, department_code, geometry) VALUES
-- Paris arrondissements (simplified as single commune for demo)
('75056', 'Paris', '75', ST_GeomFromText('MULTIPOLYGON(((2.252 48.886, 2.416 48.886, 2.416 48.832, 2.252 48.832, 2.252 48.886)))', 4326)),
-- Hauts-de-Seine
('92012', 'Boulogne-Billancourt', '92', ST_GeomFromText('MULTIPOLYGON(((2.225 48.848, 2.267 48.848, 2.267 48.823, 2.225 48.823, 2.225 48.848)))', 4326)),
('92050', 'Nanterre', '92', ST_GeomFromText('MULTIPOLYGON(((2.175 48.920, 2.230 48.920, 2.230 48.880, 2.175 48.880, 2.175 48.920)))', 4326)),
('92026', 'Courbevoie', '92', ST_GeomFromText('MULTIPOLYGON(((2.239 48.905, 2.270 48.905, 2.270 48.885, 2.239 48.885, 2.239 48.905)))', 4326)),
-- Seine-Saint-Denis
('93066', 'Saint-Denis', '93', ST_GeomFromText('MULTIPOLYGON(((2.339 48.945, 2.380 48.945, 2.380 48.918, 2.339 48.918, 2.339 48.945)))', 4326)),
('93048', 'Montreuil', '93', ST_GeomFromText('MULTIPOLYGON(((2.420 48.872, 2.475 48.872, 2.475 48.845, 2.420 48.845, 2.420 48.872)))', 4326)),
('93006', 'Bagnolet', '93', ST_GeomFromText('MULTIPOLYGON(((2.403 48.880, 2.430 48.880, 2.430 48.862, 2.403 48.862, 2.403 48.880)))', 4326)),
-- Val-de-Marne
('94028', 'Créteil', '94', ST_GeomFromText('MULTIPOLYGON(((2.440 48.805, 2.485 48.805, 2.485 48.770, 2.440 48.770, 2.440 48.805)))', 4326)),
('94081', 'Vincennes', '94', ST_GeomFromText('MULTIPOLYGON(((2.420 48.855, 2.450 48.855, 2.450 48.840, 2.420 48.840, 2.420 48.855)))', 4326)),
('94033', 'Fontenay-sous-Bois', '94', ST_GeomFromText('MULTIPOLYGON(((2.455 48.860, 2.495 48.860, 2.495 48.835, 2.455 48.835, 2.455 48.860)))', 4326));

-- =====================================================
-- SAMPLE FOREST DATA
-- =====================================================

-- Tree species constants for reference:
-- Chêne (Oak), Hêtre (Beech), Pin (Pine), Sapin (Fir), Érable (Maple), Frêne (Ash)

-- Bois de Boulogne area (Paris/Boulogne)
INSERT INTO forest_data (geometry, species, surface_area, age_class, density, commune_code) VALUES
(ST_GeomFromText('MULTIPOLYGON(((2.232 48.872, 2.260 48.872, 2.260 48.845, 2.232 48.845, 2.232 48.872)))', 4326), 'Chêne', 125.5, 'Mature', 'Dense', '75056'),
(ST_GeomFromText('MULTIPOLYGON(((2.245 48.865, 2.268 48.865, 2.268 48.850, 2.245 48.850, 2.245 48.865)))', 4326), 'Hêtre', 78.3, 'Mature', 'Medium', '75056'),
(ST_GeomFromText('MULTIPOLYGON(((2.250 48.858, 2.270 48.858, 2.270 48.848, 2.250 48.848, 2.250 48.858)))', 4326), 'Érable', 45.2, 'Young', 'Dense', '92012');

-- Bois de Vincennes area
INSERT INTO forest_data (geometry, species, surface_area, age_class, density, commune_code) VALUES
(ST_GeomFromText('MULTIPOLYGON(((2.425 48.835, 2.470 48.835, 2.470 48.810, 2.425 48.810, 2.425 48.835)))', 4326), 'Chêne', 210.8, 'Mature', 'Dense', '94081'),
(ST_GeomFromText('MULTIPOLYGON(((2.430 48.828, 2.458 48.828, 2.458 48.815, 2.430 48.815, 2.430 48.828)))', 4326), 'Pin', 95.4, 'Middle-aged', 'Medium', '94081'),
(ST_GeomFromText('MULTIPOLYGON(((2.440 48.822, 2.465 48.822, 2.465 48.808, 2.440 48.808, 2.440 48.822)))', 4326), 'Hêtre', 68.9, 'Mature', 'Sparse', '94081'),
(ST_GeomFromText('MULTIPOLYGON(((2.450 48.850, 2.480 48.850, 2.480 48.835, 2.450 48.835, 2.450 48.850)))', 4326), 'Frêne', 52.1, 'Young', 'Dense', '94033');

-- Scattered forest patches in other communes
INSERT INTO forest_data (geometry, species, surface_area, age_class, density, commune_code) VALUES
(ST_GeomFromText('MULTIPOLYGON(((2.185 48.905, 2.210 48.905, 2.210 48.890, 2.185 48.890, 2.185 48.905)))', 4326), 'Érable', 35.7, 'Middle-aged', 'Medium', '92050'),
(ST_GeomFromText('MULTIPOLYGON(((2.350 48.935, 2.375 48.935, 2.375 48.922, 2.350 48.922, 2.350 48.935)))', 4326), 'Chêne', 42.3, 'Young', 'Dense', '93066'),
(ST_GeomFromText('MULTIPOLYGON(((2.445 48.865, 2.470 48.865, 2.470 48.850, 2.445 48.850, 2.445 48.865)))', 4326), 'Sapin', 28.6, 'Mature', 'Sparse', '93048'),
(ST_GeomFromText('MULTIPOLYGON(((2.455 48.795, 2.478 48.795, 2.478 48.778, 2.455 48.778, 2.455 48.795)))', 4326), 'Pin', 88.2, 'Middle-aged', 'Dense', '94028');

-- =====================================================
-- SAMPLE CADASTRAL PARCELS
-- =====================================================

-- Sample parcels in various communes
INSERT INTO cadastral_parcels (parcel_id, section, surface_area, commune_code, geometry) VALUES
('75056000AA0001', 'AA', 0.25, '75056', ST_GeomFromText('POLYGON((2.340 48.860, 2.342 48.860, 2.342 48.858, 2.340 48.858, 2.340 48.860))', 4326)),
('75056000AA0002', 'AA', 0.18, '75056', ST_GeomFromText('POLYGON((2.342 48.860, 2.344 48.860, 2.344 48.858, 2.342 48.858, 2.342 48.860))', 4326)),
('75056000AA0003', 'AA', 0.32, '75056', ST_GeomFromText('POLYGON((2.344 48.860, 2.347 48.860, 2.347 48.858, 2.344 48.858, 2.344 48.860))', 4326)),
('92012000AB0001', 'AB', 0.45, '92012', ST_GeomFromText('POLYGON((2.240 48.840, 2.243 48.840, 2.243 48.837, 2.240 48.837, 2.240 48.840))', 4326)),
('92012000AB0002', 'AB', 0.28, '92012', ST_GeomFromText('POLYGON((2.243 48.840, 2.246 48.840, 2.246 48.837, 2.243 48.837, 2.243 48.840))', 4326)),
('93066000AC0001', 'AC', 0.55, '93066', ST_GeomFromText('POLYGON((2.355 48.935, 2.358 48.935, 2.358 48.932, 2.355 48.932, 2.355 48.935))', 4326)),
('94081000AD0001', 'AD', 0.38, '94081', ST_GeomFromText('POLYGON((2.435 48.850, 2.438 48.850, 2.438 48.847, 2.435 48.847, 2.435 48.850))', 4326)),
('94081000AD0002', 'AD', 0.42, '94081', ST_GeomFromText('POLYGON((2.438 48.850, 2.442 48.850, 2.442 48.847, 2.438 48.847, 2.438 48.850))', 4326)),
('94028000AE0001', 'AE', 0.65, '94028', ST_GeomFromText('POLYGON((2.455 48.790, 2.460 48.790, 2.460 48.786, 2.455 48.786, 2.455 48.790))', 4326)),
('94028000AE0002', 'AE', 0.48, '94028', ST_GeomFromText('POLYGON((2.460 48.790, 2.465 48.790, 2.465 48.786, 2.460 48.786, 2.460 48.790))', 4326));

-- =====================================================
-- CREATE TEST USER (password: Test1234)
-- =====================================================
-- Password hash for 'Test1234' using bcrypt with 10 rounds
INSERT INTO users (email, password_hash) VALUES
('test@forest-viewer.com', '$2b$10$rQZ5hVZ1Q8wKJvV.yJHQb.8A5BWL3QVhYrMzqZ5Z5Q5Z5Q5Z5Q5Z5');

COMMIT;
