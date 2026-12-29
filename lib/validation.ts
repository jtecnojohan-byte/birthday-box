import { z } from "zod";

const httpUrl = z.string().trim().url().max(2000).refine(
  (value) => value.startsWith("https://") || value.startsWith("http://"),
  "Only HTTP and HTTPS links are allowed",
);

export const giftSchema = z.object({
  guestName: z.string().trim().min(1).max(80),
  message: z.string().trim().max(3000).optional().default(""),
  link: httpUrl.optional().or(z.literal("")),
  celebrationToken: z.string().regex(/^[A-Za-z0-9_-]{40,100}$/),
});

export const celebrationSchema = z.object({
  title: z.string().trim().min(2).max(100),
  recipientEmail: z.string().trim().email().max(254),
  revealAt: z.string().datetime({ offset: true }),
  timezone: z.string().trim().min(1).max(100),
});
