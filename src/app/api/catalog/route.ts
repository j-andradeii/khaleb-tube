/**
 * GET /api/catalog
 *
 * The videos the child may watch: the sheet's tabs as categories with their column-A videos (see
 * `src/lib/catalog.server.ts`). Read-only; the passcode tab is never included.
 */

import { NextResponse } from 'next/server';
import { HTTP_STATUS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { getCatalog } from '@/lib/catalog.server';

// google-auth-library signs JWTs with node:crypto
export const runtime = 'nodejs';
// The sheet changes without a deploy: never prerender this at build time
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await getCatalog(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[api/catalog] could not build the catalog:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ message: Messages.MESSAGE_CATALOG_UNAVAILABLE }, { status: HTTP_STATUS.SERVICE_UNAVAILABLE });
  }
}
