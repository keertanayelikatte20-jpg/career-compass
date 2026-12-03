CREATE TABLE `career_resources` (
	`id` varchar(100) NOT NULL,
	`kind` enum('course','project','hackathon','internship','job') NOT NULL,
	`title` varchar(220) NOT NULL,
	`sourceUrl` text,
	`verification` enum('source_directory','recommendation','verified_listing','demo') NOT NULL,
	`details` json NOT NULL,
	`checkedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `career_resources_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `student_workspaces` (
	`userId` int NOT NULL,
	`state` json NOT NULL,
	`version` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `student_workspaces_userId` PRIMARY KEY(`userId`)
);
--> statement-breakpoint
ALTER TABLE `student_workspaces` ADD CONSTRAINT `student_workspaces_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;