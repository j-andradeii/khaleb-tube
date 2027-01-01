/**
 * LAN Hosts (Node only)
 *
 * This machine's own IPv4 addresses on the local network: the hosts a tablet or phone uses to open the app
 * (`http://<address>:3205`). Read by `next.config.ts` and the e2e specs, so they agree on the address.
 */

import { networkInterfaces } from 'node:os';

export const getLanHosts = (): string[] =>
  Object.values(networkInterfaces())
    .flatMap((addresses) => addresses ?? [])
    .filter((address) => address.family === 'IPv4' && !address.internal)
    .map((address) => address.address);
