/**
 * Parent Portal Schemas
 *
 * Inputs of the `/api/parent/*` route handlers, shared with the hooks that call them. Ids are checked against
 * YouTube's 11-character id shape and slugs against the app's slug shape, so nothing else reaches the sheet.
 */

import { z } from 'zod';
import { PARENT } from '@/core/constants';

const videoId = z.string().regex(/^[A-Za-z0-9_-]{11}$/);
const categorySlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120);

export const youTubeSearchSchema = z.object({
  q: z.string().trim().min(1).max(PARENT.SEARCH_MAX_LENGTH),
});

export const libraryVideoSchema = z.object({ videoId, categorySlug });

export type LibraryVideoInput = z.infer<typeof libraryVideoSchema>;
