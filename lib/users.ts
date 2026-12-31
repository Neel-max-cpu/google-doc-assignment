import { z } from "zod";

export const newUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60, "Name must be 60 characters or fewer."),
  description: z.string().trim().max(160, "Description must be 160 characters or fewer."),
});

export const shareTargetSchema = z.string().trim().min(1).max(255);
export const shareTargetsSchema = z.array(shareTargetSchema).min(1).max(100);
