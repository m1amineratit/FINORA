CREATE TABLE `ai_cache` (
	`key` text PRIMARY KEY NOT NULL,
	`content` text,
	`status` text NOT NULL,
	`lease_until` integer DEFAULT 0 NOT NULL,
	`retry_after` integer DEFAULT 0 NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL
);
