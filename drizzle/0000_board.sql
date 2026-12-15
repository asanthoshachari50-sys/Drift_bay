CREATE TABLE runs (owner TEXT PRIMARY KEY NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, seed INTEGER NOT NULL, started INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE leaders (handle TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, owner TEXT NOT NULL, best INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX leaders_points ON leaders(best DESC,handle);
--> statement-breakpoint
CREATE INDEX leaders_owner ON leaders(owner);
