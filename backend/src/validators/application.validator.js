const { z } = require("zod");
const { STATUSES, SORT_OPTIONS } = require("../constants/statuses");

const trimmed = (max, label) => z.string().trim().max(max, `${label} must be at most ${max} characters`);

const optionalUrl = z
  .string()
  .trim()
  .max(500, "Job URL must be at most 500 characters")
  .refine((v) => v === "" || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v), "Job URL must be a valid http(s) URL");

const optionalDate = (label) => z
  .union([z.string().trim(), z.null()])
  .refine((v) => v === null || v === "" || !Number.isNaN(Date.parse(v)), `${label} must be a valid date`)
  .transform((v) => (v ? new Date(v) : null));

const interviewSchema = z
  .object({
    round: trimmed(80, "Round").min(1, "Round name is required"),
    date: optionalDate("Interview date").optional(),
    questions: z.string().max(2000, "Questions must be at most 2000 characters").optional(),
    thankYouSent: z.boolean().optional(),
  })
  .strict();

const baseFields = {
  company: trimmed(120, "Company").min(1, "Company is required"),
  position: trimmed(120, "Position").min(1, "Position is required"),
  location: trimmed(120, "Location").optional(),
  jobUrl: optionalUrl.optional(),
  status: z.enum(STATUSES, { message: `Status must be one of: ${STATUSES.join(", ")}` }).optional(),
  appliedDate: optionalDate("Applied date").optional(),
  followUpDate: optionalDate("Follow-up date").optional(),
  salaryRange: trimmed(60, "Salary range").optional(),
  notes: z.string().max(5000, "Notes must be at most 5000 characters").optional(),
  interviews: z.array(interviewSchema).max(20, "At most 20 interview rounds").optional(),
};

const createSchema = z.object(baseFields).strict();

const updateSchema = z
  .object(baseFields)
  .partial()
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, "Provide at least one field to update");

const statusSchema = z.object({ status: baseFields.status.unwrap(), appliedDate: baseFields.appliedDate }).strict();

const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid application id"),
});

const listQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(Object.keys(SORT_OPTIONS)).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

module.exports = { createSchema, updateSchema, statusSchema, idParamSchema, listQuerySchema };
