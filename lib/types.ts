import { z } from "zod";

export const FileStatus = z.enum(["uploaded", "parsed", "needs_review", "renamed"]);
export type FileStatus = z.infer<typeof FileStatus>;

export const UploadedFileSchema = z.object({
  id: z.string(),
  batch_id: z.string(),
  original_name: z.string(),
  mime: z.string(),
  size: z.number(),
  status: FileStatus,
  extracted_json: z.string().nullable().optional(),
  proposed_date: z.string().nullable().optional(),
  proposed_citation: z.string().nullable().optional(),
  confidence: z.number().min(0).max(1).nullable().optional(),
  ocr_used: z.number().int().nullable().optional(),
  updated_at: z.string(),
});
export type UploadedFile = z.infer<typeof UploadedFileSchema>;

export const BatchSchema = z.object({
  id: z.string(),
  created_at: z.string(),
  user_id: z.string().nullable().optional(),
});
export type Batch = z.infer<typeof BatchSchema>;

export const ReviewPatchSchema = z.object({
  date_iso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  bluebook_citation: z.string().min(2),
});
export type ReviewPatch = z.infer<typeof ReviewPatchSchema>;

export const UploadResponseSchema = z.object({
  batchId: z.string(),
  fileIds: z.array(z.string()),
});

export const BatchDetailSchema = z.object({
  batch: BatchSchema,
  files: z.array(UploadedFileSchema),
});
export type BatchDetail = z.infer<typeof BatchDetailSchema>;
