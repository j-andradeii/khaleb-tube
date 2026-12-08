/**
 * Google Sheets Client (server only)
 *
 * Reads and edits the video sheet with the service account in `GOOGLE_SHEETS_CLIENT_EMAIL` /
 * `GOOGLE_SHEETS_PRIVATE_KEY`. The read-write scope is needed by the parent portal (add/remove rows); the
 * account must be an Editor of the sheet. `google-auth-library` signs the JWT, caches the access token and
 * refreshes it. The credentials never leave the server: route handlers reach this only through `src/lib`.
 */

import 'server-only';
import { JWT } from 'google-auth-library';

const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

export class SheetsConfigError extends Error {
  constructor() {
    super('Google Sheets credentials or spreadsheet id are not configured');
    this.name = 'SheetsConfigError';
  }
}

export interface SheetTab {
  title: string;
  /** Numeric id Google uses for row edits (not the position). */
  sheetId: number;
}

interface SheetsEnv {
  email: string;
  privateKey: string;
  spreadsheetId: string;
}

interface SpreadsheetMeta {
  sheets?: Array<{ properties?: { title?: string; sheetId?: number } }>;
}

interface ValueRange {
  values?: string[][];
}

const readEnv = (): SheetsEnv => {
  const email = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY;
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
  if (!email || !privateKey || !spreadsheetId) throw new SheetsConfigError();
  // Hosting dashboards often store the PEM with literal "\n"; the signer needs real newlines
  return { email, privateKey: privateKey.replace(/\\n/g, '\n'), spreadsheetId };
};

let client: JWT | null = null;

const getClient = (env: SheetsEnv): JWT => {
  client ??= new JWT({ email: env.email, key: env.privateKey, scopes: SCOPES });
  return client;
};

/** `'Tab ''name'''!A:A`: tab names are quoted, with single quotes doubled, as A1 notation requires. */
const a1Range = (tab: string, range: string): string => `'${tab.replace(/'/g, "''")}'!${range}`;

const sheetsRequest = async <T>(
  path: string,
  params: URLSearchParams = new URLSearchParams(),
  body?: { method: 'POST'; data: unknown },
): Promise<T> => {
  const env = readEnv();
  const query = params.toString();
  const url = `${SHEETS_API}/${encodeURIComponent(env.spreadsheetId)}${path}${query ? `?${query}` : ''}`;
  const response = await getClient(env).request<T>({ url, method: body?.method ?? 'GET', data: body?.data });
  return response.data;
};

const cellsOf = (range: ValueRange | undefined): string[] =>
  (range?.values?.[0] ?? []).map((cell) => String(cell ?? '').trim());

/** Tabs in sheet order, with the numeric ids row edits need. */
export const getTabs = async (): Promise<SheetTab[]> => {
  const meta = await sheetsRequest<SpreadsheetMeta>('', new URLSearchParams({ fields: 'sheets.properties(title,sheetId)' }));
  return (meta.sheets ?? [])
    .map((sheet) => ({ title: sheet.properties?.title ?? '', sheetId: sheet.properties?.sheetId ?? -1 }))
    .filter((tab) => tab.title && tab.sheetId >= 0);
};

/** One column of each tab, as trimmed non-empty strings, in the order of `tabs`. */
export const getColumnFromTabs = async (tabs: string[], column: string): Promise<string[][]> => {
  if (tabs.length === 0) return [];
  const params = new URLSearchParams({ majorDimension: 'COLUMNS' });
  tabs.forEach((tab) => params.append('ranges', a1Range(tab, `${column}:${column}`)));

  const result = await sheetsRequest<{ valueRanges?: ValueRange[] }>('/values:batchGet', params);
  return tabs.map((_, index) => cellsOf(result.valueRanges?.[index]).filter(Boolean));
};

/** One column of a tab with blanks kept, so index `i` is sheet row `i + 1` (for finding rows to delete). */
export const getColumnCells = async (tab: string, column: string): Promise<string[]> => {
  const range = encodeURIComponent(a1Range(tab, `${column}:${column}`));
  return cellsOf(await sheetsRequest<ValueRange>(`/values/${range}`, new URLSearchParams({ majorDimension: 'COLUMNS' })));
};

/** Cells of a range read down one column (e.g. `B1:B2`), blanks as `''`. */
export const getRangeColumn = async (tab: string, range: string): Promise<string[]> => {
  const encoded = encodeURIComponent(a1Range(tab, range));
  return cellsOf(await sheetsRequest<ValueRange>(`/values/${encoded}`, new URLSearchParams({ majorDimension: 'COLUMNS' })));
};

/** One cell's text, or `null` when it is empty. */
export const getCell = async (tab: string, cell: string): Promise<string | null> => (await getRangeColumn(tab, cell))[0] || null;

/** Adds `value` as a new row under the last filled cell of the column. RAW, so a link is never turned into a formula. */
export const appendToColumn = async (tab: string, column: string, value: string): Promise<void> => {
  const range = encodeURIComponent(a1Range(tab, `${column}:${column}`));
  await sheetsRequest(
    `/values/${range}:append`,
    new URLSearchParams({ valueInputOption: 'RAW', insertDataOption: 'INSERT_ROWS' }),
    { method: 'POST', data: { values: [[value]] } },
  );
};

/** Deletes whole rows (0-based indexes). Bottom-up, so earlier deletions don't shift the later ones. */
export const deleteRows = async (sheetId: number, rowIndexes: number[]): Promise<void> => {
  const requests = [...rowIndexes]
    .sort((a, b) => b - a)
    .map((index) => ({ deleteDimension: { range: { sheetId, dimension: 'ROWS', startIndex: index, endIndex: index + 1 } } }));
  if (requests.length === 0) return;
  await sheetsRequest(':batchUpdate', undefined, { method: 'POST', data: { requests } });
};
