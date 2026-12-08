/**
 * GET /api/health
 *
 * Liveness check. Writes nothing and calls no external service.
 */

import { NextResponse } from 'next/server';

export function GET() {
  return NextResponse.json({ status: 'ok', time: new Date().toISOString() });
}
