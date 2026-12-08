/**
 * Google Sheets Reader (server only)
 *
 * Reads the video sheet with the service account in `GOOGLE_SHEETS_CLIENT_EMAIL` / `GOOGLE_SHEETS_PRIVATE_KEY`
 * (read-only scope). `google-auth-library` signs the JWT, caches the access token and refreshes it.
 * The credentials never leave the server: this module is imported only by route handlers via `src/lib`.
 */

import 'server-only';
import { JWT } from 'google-auth-library';

const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets.readonly'];

export class SheetsConfigError extends Error {
  constructor() {
    super('Google Sheets credentials or spreadsheet id are not configured');
    this.name = 'SheetsConfigError';
  }
}

interface SheetsEnv {
  email: string;
  privateKey: string;
  spreadsheetId: string;
}

interface SpreadsheetMeta {
  sheets?: Array<{ properties?: { title?: string } }>;
}

interface BatchValues {
  valueRanges?: Array<{ values?: string[][] }>;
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

const sheetsGet = async <T>(path: string, params: URLSearchParams): Promise<T> => {
  const env = readEnv();
  const url = `${SHEETS_API}/${encodeURIComponent(env.spreadsheetId)}${path}?${params.toString()}`;
  const response = await getClient(env).request<T>({ url });
  return response.data;
};

/** Tab titles in sheet order. */
export const getTabTitles = async (): Promise<string[]> => {
  const meta = await sheetsGet<SpreadsheetMeta>('', new URLSearchParams({ fields: 'sheets.properties.title' }));
  return (meta.sheets ?? []).map((sheet) => sheet.properties?.title ?? '').filter(Boolean);
};

/** One column of each tab, as trimmed non-empty strings, in the order of `tabs`. */
export const getColumnFromTabs = async (tabs: string[], column: string): Promise<string[][]> => {
  if (tabs.length === 0) return [];
  const params = new URLSearchParams({ majorDimension: 'COLUMNS' });
  tabs.forEach((tab) => params.append('ranges', a1Range(tab, `${column}:${column}`)));

  const result = await sheetsGet<BatchValues>('/values:batchGet', params);
  return tabs.map((_, index) =>
    (result.valueRanges?.[index]?.values?.[0] ?? []).map((cell) => String(cell).trim()).filter(Boolean),
  );
};

/** One cell's text, or `null` when it is empty. */
export const getCell = async (tab: string, cell: string): Promise<string | null> => {
  const result = await sheetsGet<{ values?: string[][] }>(`/values/${encodeURIComponent(a1Range(tab, cell))}`, new URLSearchParams());
  const value = result.values?.[0]?.[0];
  return value === undefined || String(value).trim() === '' ? null : String(value).trim();
};
