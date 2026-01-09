CREATE TABLE `dilemmas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`text` text NOT NULL,
	`status` enum('ACTIVE','REVEALED','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
	`votes_sim` int NOT NULL DEFAULT 0,
	`votes_nao` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`revealedAt` timestamp,
	`divergence` int,
	CONSTRAINT `dilemmas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `metrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dilemma_id` int NOT NULL,
	`total_votes` int NOT NULL,
	`active_time_ms` int NOT NULL,
	`divergence` int NOT NULL,
	`return_rate` int,
	`abandonment_rate` int,
	`tension_score` int,
	`recordedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `metrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `votes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dilemma_id` int NOT NULL,
	`choice` enum('SIM','NAO') NOT NULL,
	`votedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `votes_id` PRIMARY KEY(`id`)
);
