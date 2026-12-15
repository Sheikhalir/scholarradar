CREATE TABLE `saved` (
	`owner` text NOT NULL,
	`record` text NOT NULL,
	`stage` text NOT NULL,
	`note` text NOT NULL,
	PRIMARY KEY(`owner`, `record`)
);
