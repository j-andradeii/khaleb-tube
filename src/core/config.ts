/**
 * Application Configuration
 *
 * Type-safe access to environment variables, with defaults for local development.
 * Next.js inlines `process.env.NEXT_PUBLIC_*` only when accessed literally, so each key is read by name
 * (never `process.env[key]`). Every value here ships to the browser: no secrets.
 */

export interface AppConfig {
  app: {
    name: string;
    url: string;
  };
  api: {
    url: string;
    timeout: number;
  };
  features: {
    debug: boolean;
  };
}

export const config: AppConfig = {
  app: {
    name: process.env.NEXT_PUBLIC_APP_NAME || 'Khaleb Tube',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3205',
  },
  api: {
    url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1',
    timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000', 10),
  },
  features: {
    debug: process.env.NEXT_PUBLIC_ENABLE_DEBUG === 'true',
  },
};
