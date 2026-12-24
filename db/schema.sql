PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 3000;

CREATE TABLE IF NOT EXISTS control (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  current_day INTEGER NOT NULL,
  revision INTEGER NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS days (
  id INTEGER PRIMARY KEY, date TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE IF NOT EXISTS shifts (
  day INTEGER NOT NULL REFERENCES days(id) ON DELETE CASCADE,
  person TEXT NOT NULL,
  focus TEXT NOT NULL,
  personal_skill TEXT NOT NULL,
  format TEXT NOT NULL CHECK(format IN ('guided', 'stretch', 'refresh')),
  reason TEXT NOT NULL,
  reflection TEXT NOT NULL DEFAULT '',
  PRIMARY KEY(day,person)
) STRICT;

CREATE TABLE IF NOT EXISTS receipts (
  id INTEGER PRIMARY KEY, day INTEGER NOT NULL, person TEXT NOT NULL,
  cents INTEGER NOT NULL CHECK(cents > 0), units INTEGER NOT NULL CHECK(units > 0),
  created TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  FOREIGN KEY(day,person) REFERENCES shifts(day,person) ON DELETE CASCADE
) STRICT;
CREATE TABLE IF NOT EXISTS targets (
  id INTEGER PRIMARY KEY, day INTEGER NOT NULL, person TEXT NOT NULL,
  previous INTEGER NOT NULL, target INTEGER NOT NULL CHECK(target > 0),
  reason TEXT NOT NULL, created TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  FOREIGN KEY(day,person) REFERENCES shifts(day,person) ON DELETE CASCADE
) STRICT;
CREATE TABLE IF NOT EXISTS observations (
  id INTEGER PRIMARY KEY, day INTEGER NOT NULL, person TEXT NOT NULL,
  skill TEXT NOT NULL, outcome TEXT NOT NULL CHECK(outcome IN ('seen','coach','later')),
  comment TEXT NOT NULL, created TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  FOREIGN KEY(day,person) REFERENCES shifts(day,person) ON DELETE CASCADE
) STRICT;

-- Keep answers when a manager temporarily changes an assignment.
CREATE TABLE IF NOT EXISTS exercises (
  day INTEGER NOT NULL, person TEXT NOT NULL, lane TEXT NOT NULL CHECK(lane IN ('focus','personal')),
  skill TEXT NOT NULL, completed INTEGER NOT NULL DEFAULT 0, mistakes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(day,person,lane,skill),
  FOREIGN KEY(day,person) REFERENCES shifts(day,person) ON DELETE CASCADE
) STRICT;

CREATE INDEX IF NOT EXISTS receipts_by_shift ON receipts(day,person);
CREATE INDEX IF NOT EXISTS targets_by_shift ON targets(day,person,id);
CREATE INDEX IF NOT EXISTS observations_by_shift ON observations(day,person,skill,id);

-- Each boutique advances independently. The calendar and revision are shared.
CREATE TABLE IF NOT EXISTS locations (
  shop TEXT PRIMARY KEY, current_day INTEGER NOT NULL REFERENCES days(id) ON DELETE CASCADE
) STRICT;
CREATE TABLE IF NOT EXISTS members (
  person TEXT PRIMARY KEY, shop TEXT NOT NULL REFERENCES locations(shop) ON DELETE CASCADE
) STRICT;
CREATE TABLE IF NOT EXISTS ratings (
  id INTEGER PRIMARY KEY, day INTEGER NOT NULL REFERENCES days(id) ON DELETE CASCADE,
  shop TEXT NOT NULL REFERENCES locations(shop) ON DELETE CASCADE,
  value INTEGER NOT NULL CHECK(value BETWEEN 1 AND 5)
) STRICT;
CREATE INDEX IF NOT EXISTS ratings_by_shop ON ratings(shop,day);
CREATE INDEX IF NOT EXISTS exercises_by_person ON exercises(person,day);
CREATE INDEX IF NOT EXISTS observations_by_person ON observations(person,day);
-- Pin question order for each active exercise, including across pauses and reassignments.
CREATE TABLE IF NOT EXISTS decks (
  day INTEGER NOT NULL, person TEXT NOT NULL, lane TEXT NOT NULL, skill TEXT NOT NULL,
  variant INTEGER NOT NULL,
  PRIMARY KEY(day,person,lane,skill),
  FOREIGN KEY(day,person) REFERENCES shifts(day,person) ON DELETE CASCADE
) STRICT;

-- One current verdict per skill. Changing an assignment never erases earlier work.
CREATE VIEW IF NOT EXISTS latest_observation AS
SELECT * FROM observations AS o WHERE o.id = (
 SELECT MAX(v.id) FROM observations AS v
 WHERE v.day=o.day AND v.person=o.person AND v.skill=o.skill
);

-- One row per person and shift, so two completed skills still count as one learner.
CREATE VIEW IF NOT EXISTS shift_summary AS
SELECT s.day,s.person,m.shop,
 (SELECT target FROM targets t WHERE t.day=s.day AND t.person=s.person ORDER BY id DESC LIMIT 1) target,
 coalesce((SELECT SUM(cents) FROM receipts r WHERE r.day=s.day AND r.person=s.person),0) sales,
 coalesce((SELECT SUM(units) FROM receipts r WHERE r.day=s.day AND r.person=s.person),0) units,
 (SELECT COUNT(*) FROM receipts r WHERE r.day=s.day AND r.person=s.person) tickets,
 EXISTS(SELECT 1 FROM exercises e WHERE e.day=s.day AND e.person=s.person AND lane='focus' AND completed>=1) lesson,
 EXISTS(SELECT 1 FROM exercises e WHERE e.day=s.day AND e.person=s.person AND lane='personal'
  AND completed>=CASE WHEN s.format='guided' THEN 2 ELSE 1 END) practice,
 (SELECT COUNT(*) FROM latest_observation o WHERE o.day=s.day AND o.person=s.person AND outcome<>'later') checks,
 (SELECT COUNT(*) FROM latest_observation o WHERE o.day=s.day AND o.person=s.person AND outcome='seen') demonstrated
FROM shifts s JOIN members m ON m.person=s.person;
