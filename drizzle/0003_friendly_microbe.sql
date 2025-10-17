PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_data_table` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`meta` text,
	`content` text NOT NULL,
	`updated_at` text NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects_table`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_data_table`("id", "project_id", "meta", "content", "updated_at", "created_at") SELECT "id", "project_id", "meta", "content", "updated_at", "created_at" FROM `data_table`;--> statement-breakpoint
DROP TABLE `data_table`;--> statement-breakpoint
ALTER TABLE `__new_data_table` RENAME TO `data_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;