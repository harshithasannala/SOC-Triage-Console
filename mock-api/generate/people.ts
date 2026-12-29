import type { Analyst, Asset } from '../../shared/types';
import type { Random } from './random';

export const ANALYSTS: Analyst[] = [
  { id: 'asha', name: 'Asha Menon', role: 'Tier 1 analyst' },
  { id: 'daniel', name: 'Daniel Okafor', role: 'Tier 1 analyst' },
  { id: 'mei', name: 'Mei Tanaka', role: 'Tier 2 analyst' },
  { id: 'rohan', name: 'Rohan Das', role: 'Tier 2 analyst' },
  { id: 'sofia', name: 'Sofia Alvarez', role: 'Shift lead' },
];

const USERS = [
  'a.banerjee', 'b.fischer', 'c.nguyen', 'd.roy', 'e.kowalski', 'f.haddad', 'g.pillai', 'h.lindqvist', 'i.mukherjee',
  'j.moreau', 'k.sharma', 'l.costa', 'm.iyer', 'n.adeyemi', 'o.petrov', 'p.ghosh', 'r.kapoor', 's.brennan', 't.sen', 'v.rao',
];

const WORKSTATION_TEAMS = ['FIN', 'HR', 'ENG', 'SALES', 'LEGAL', 'OPS'];
const SERVERS = ['SRV-DC01', 'SRV-DC02', 'SRV-FILE01', 'SRV-SQL02', 'SRV-WEB01', 'SRV-BACKUP01', 'SRV-APP03'];

export function createWorkstation(random: Random): Asset {
  const team = random.pick(WORKSTATION_TEAMS);
  return {
    host: `WS-${team}-${String(random.int(1, 48)).padStart(3, '0')}`,
    ip: `10.20.${WORKSTATION_TEAMS.indexOf(team) + 10}.${random.int(20, 240)}`,
    user: random.pick(USERS),
    criticality: team === 'FIN' ? 'high' : 'normal',
  };
}

export function createServer(random: Random): Asset {
  const host = random.pick(SERVERS);
  return {
    host,
    ip: `10.10.1.${10 + SERVERS.indexOf(host)}`,
    user: random.pick(['svc-backup', 'svc-sql', 'svc-deploy', 'adm.kapoor', 'adm.brennan']),
    criticality: 'high',
  };
}

/** Public addresses come only from the ranges reserved for documentation (RFC 5737). */
export function publicIp(random: Random): string {
  return `${random.pick(['192.0.2', '198.51.100', '203.0.113'])}.${random.int(2, 250)}`;
}

/** Domains use the reserved .example and .test names, so no real site is ever shown as malicious. */
export function suspiciousDomain(random: Random): string {
  const words = ['login', 'secure', 'invoice', 'update', 'portal', 'docs', 'verify', 'cdn'];
  return `${random.pick(words)}-${random.pick(words)}${random.int(10, 99)}.${random.pick(['example', 'test'])}`;
}
