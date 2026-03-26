ALTER TABLE `health_goals` MODIFY COLUMN `targetValue` varchar(20) NOT NULL;--> statement-breakpoint
ALTER TABLE `user_profiles` MODIFY COLUMN `heightCm` varchar(10);--> statement-breakpoint
ALTER TABLE `user_profiles` MODIFY COLUMN `weightKg` varchar(10);