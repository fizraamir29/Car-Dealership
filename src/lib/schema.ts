export const SCHEMA = `
CREATE TABLE IF NOT EXISTS cars (
  slug text PRIMARY KEY,
  price integer NOT NULL CHECK (price > 0),
  miles integer NOT NULL CHECK (miles >= 0),
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','sold'))
);
CREATE TABLE IF NOT EXISTS bookings (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  number text UNIQUE NOT NULL,
  token text UNIQUE NOT NULL,
  request_id text UNIQUE NOT NULL,
  car text NOT NULL REFERENCES cars(slug),
  day text NOT NULL,
  hour text NOT NULL,
  lane integer NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'booked' CHECK (status IN ('booked','done','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS one_drive_per_car ON bookings (car, day, hour) WHERE status = 'booked';
CREATE UNIQUE INDEX IF NOT EXISTS one_drive_per_lane ON bookings (day, hour, lane) WHERE status = 'booked';
CREATE TABLE IF NOT EXISTS holds (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  token text UNIQUE NOT NULL,
  car text NOT NULL REFERENCES cars(slug),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  until timestamptz NOT NULL,
  released boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS one_hold_per_car ON holds (car) WHERE NOT released;
CREATE TABLE IF NOT EXISTS leads (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id text UNIQUE NOT NULL,
  kind text NOT NULL CHECK (kind IN ('sell','question','studio')),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  details text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
`;
