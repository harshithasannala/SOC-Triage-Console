import type { Asset, EvidenceType, Severity, Source } from '../../shared/types';
import { createServer, createWorkstation, publicIp, suspiciousDomain } from './people';
import type { Random } from './random';

interface EvidenceDraft {
  /** Seconds before the alert was raised. */
  before: number;
  type: EvidenceType;
  summary: string;
  fields: Record<string, string>;
}

interface AlertDraft {
  title: string;
  description: string;
  evidence: EvidenceDraft[];
}

export interface Rule {
  name: string;
  source: Source;
  severity: Severity;
  /** How often the rule fires compared with the others. */
  weight: number;
  /** Share of closed alerts from this rule that turn out to be false positives. */
  falsePositiveRate: number;
  technique: { id: string; name: string };
  nextSteps: string[];
  asset: (random: Random) => Asset;
  build: (asset: Asset, random: Random) => AlertDraft;
}

const COUNTRIES = ['Brazil', 'Vietnam', 'Romania', 'Nigeria', 'Canada', 'Indonesia'];

/** Each rule writes a title, a description and evidence that tell one consistent story. */
export const RULES: Rule[] = [
  {
    name: 'Ransomware behaviour: mass file rename',
    source: 'endpoint',
    severity: 'critical',
    weight: 1,
    falsePositiveRate: 0.1,
    technique: { id: 'T1486', name: 'Data Encrypted for Impact' },
    nextSteps: [
      'Isolate the host from the network now.',
      'Check the file server for renamed files from the same user.',
      'Open a case and tell the shift lead.',
    ],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => {
      const count = random.int(340, 2800);
      const file = `${random.pick(['updater', 'invoice_viewer', 'svchost32'])}.exe`;
      return {
        title: `Mass file rename on ${asset.host}`,
        description: `${file} renamed ${count} files in under two minutes and then deleted shadow copies. This pattern matches ransomware encrypting a disk.`,
        evidence: [
          { before: 260, type: 'process', summary: `${file} started from the Downloads folder`, fields: { Process: file, Parent: 'explorer.exe', Path: `C:\\Users\\${asset.user}\\Downloads\\${file}`, 'SHA-256': random.hex(64) } },
          { before: 170, type: 'process', summary: 'Shadow copies deleted', fields: { Process: 'vssadmin.exe', 'Command line': 'vssadmin.exe delete shadows /all /quiet', Parent: file } },
          { before: 20, type: 'file', summary: `${count} files renamed with a new extension`, fields: { Folder: `C:\\Users\\${asset.user}\\Documents`, 'New extension': `.${random.hex(6)}`, 'Files changed': String(count) } },
        ],
      };
    },
  },
  {
    name: 'Credential dumping from LSASS',
    source: 'endpoint',
    severity: 'critical',
    weight: 1.4,
    falsePositiveRate: 0.2,
    technique: { id: 'T1003.001', name: 'LSASS Memory' },
    nextSteps: [
      'Confirm whether the tool is part of approved testing.',
      'Isolate the host if it is not.',
      'Reset passwords for accounts that signed in to this host today.',
    ],
    asset: (random) => (random.chance(0.5) ? createServer(random) : createWorkstation(random)),
    build: (asset, random): AlertDraft => {
      const pid = random.int(600, 9000);
      return {
        title: `LSASS memory read on ${asset.host}`,
        description: `A process outside the security tool allow list read the memory of lsass.exe on ${asset.host}. Attackers do this to steal passwords and tickets.`,
        evidence: [
          { before: 95, type: 'auth', summary: `${asset.user} signed in with administrator rights`, fields: { Account: asset.user, 'Logon type': '10 (remote interactive)', 'Source IP': `10.20.12.${random.int(20, 240)}` } },
          { before: 30, type: 'process', summary: 'rundll32.exe opened lsass.exe', fields: { Process: 'rundll32.exe', PID: String(pid), 'Command line': 'rundll32.exe comsvcs.dll, MiniDump', 'Access mask': '0x1FFFFF' } },
          { before: 12, type: 'file', summary: 'Memory dump written to a temporary folder', fields: { Path: `C:\\Windows\\Temp\\${random.hex(8)}.dmp`, Size: `${random.int(38, 72)} MB` } },
        ],
      };
    },
  },
  {
    name: 'Beaconing to a rare external host',
    source: 'network',
    severity: 'high',
    weight: 3,
    falsePositiveRate: 0.35,
    technique: { id: 'T1071.001', name: 'Web Protocols' },
    nextSteps: [
      'Look up the destination in your threat intelligence source.',
      'Find the process that owns the connection.',
      'Check whether other hosts contacted the same address.',
    ],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => {
      const ip = publicIp(random);
      const domain = suspiciousDomain(random);
      const interval = random.pick([30, 60, 120, 300]);
      return {
        title: `Regular connections from ${asset.host} to ${domain}`,
        description: `${asset.host} contacted ${domain} every ${interval} seconds with almost no variation. No other host has used this destination in the last 30 days.`,
        evidence: [
          { before: 3500, type: 'dns', summary: `First lookup of ${domain}`, fields: { Query: domain, Answer: ip, 'Seen before': 'No' } },
          { before: 3490, type: 'network', summary: 'First outbound connection', fields: { Destination: `${ip}:443`, Protocol: 'TLS 1.2', 'Bytes sent': String(random.int(300, 900)) } },
          { before: 60, type: 'network', summary: `${random.int(12, 110)} connections at a fixed interval`, fields: { Interval: `${interval} seconds`, Variation: `${random.int(1, 4)}%`, 'Total sent': `${random.int(40, 900)} KB` } },
        ],
      };
    },
  },
  {
    name: 'Impossible travel sign-in',
    source: 'identity',
    severity: 'high',
    weight: 4,
    falsePositiveRate: 0.6,
    technique: { id: 'T1078.004', name: 'Cloud Accounts' },
    nextSteps: [
      'Ask the user whether they are travelling or using a VPN.',
      'End active sessions if they did not sign in.',
      'Review mailbox rules created after the second sign-in.',
    ],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => {
      const country = random.pick(COUNTRIES);
      const gap = random.int(14, 75);
      return {
        title: `Impossible travel for ${asset.user}`,
        description: `${asset.user} signed in from India and then from ${country} ${gap} minutes later. The distance cannot be travelled in that time.`,
        evidence: [
          { before: gap * 60 + 30, type: 'auth', summary: 'Sign-in from the usual location', fields: { Account: asset.user, Country: 'India', 'Source IP': publicIp(random), MFA: 'Passed' } },
          { before: 30, type: 'auth', summary: `Sign-in from ${country}`, fields: { Account: asset.user, Country: country, 'Source IP': publicIp(random), MFA: random.pick(['Passed', 'Not requested']), Client: 'Browser, unknown device' } },
        ],
      };
    },
  },
  {
    name: 'Password spray against sign-in portal',
    source: 'identity',
    severity: 'high',
    weight: 2,
    falsePositiveRate: 0.15,
    technique: { id: 'T1110.003', name: 'Password Spraying' },
    nextSteps: [
      'Check whether any of the attempts succeeded.',
      'Block the source address at the sign-in portal.',
      'Reset the password of any account that was reached.',
    ],
    asset: createServer,
    build: (asset, random): AlertDraft => {
      const ip = publicIp(random);
      const accounts = random.int(28, 160);
      const succeeded = random.chance(0.3);
      return {
        title: `Password spray from ${ip}`,
        description: `${ip} tried a small set of passwords against ${accounts} accounts. ${succeeded ? 'One attempt succeeded.' : 'No attempt succeeded.'}`,
        evidence: [
          { before: 900, type: 'auth', summary: `${accounts} accounts tried from one address`, fields: { 'Source IP': ip, Accounts: String(accounts), 'Attempts per account': String(random.int(1, 3)), Result: 'Failed' } },
          { before: 45, type: 'auth', summary: succeeded ? `Sign-in succeeded for ${asset.user}` : 'Last failed attempt', fields: { 'Source IP': ip, Account: asset.user, Result: succeeded ? 'Success' : 'Failed: wrong password' } },
        ],
      };
    },
  },
  {
    name: 'Encoded PowerShell command',
    source: 'endpoint',
    severity: 'medium',
    weight: 6,
    falsePositiveRate: 0.7,
    technique: { id: 'T1059.001', name: 'PowerShell' },
    nextSteps: [
      'Decode the command and read what it does.',
      'Check the parent process. Office applications should not start PowerShell.',
      'Compare with the scheduled tasks owned by IT.',
    ],
    asset: (random) => (random.chance(0.3) ? createServer(random) : createWorkstation(random)),
    build: (asset, random): AlertDraft => {
      const parent = random.pick(['winword.exe', 'explorer.exe', 'ccmexec.exe', 'taskeng.exe']);
      return {
        title: `Encoded PowerShell on ${asset.host}`,
        description: `${parent} started PowerShell with an encoded command on ${asset.host}. Encoding is used by some management tools and by attackers to hide a script.`,
        evidence: [
          { before: 8, type: 'process', summary: `${parent} started powershell.exe`, fields: { Process: 'powershell.exe', Parent: parent, 'Command line': 'powershell.exe -NoProfile -EncodedCommand VwByAGkAdABlAC0ASABvAHMAdAA=', Decoded: 'Write-Host', User: asset.user } },
          { before: 3, type: 'network', summary: 'PowerShell opened an outbound connection', fields: { Destination: `${publicIp(random)}:443`, Protocol: 'HTTPS', 'Bytes received': String(random.int(1200, 90000)) } },
        ],
      };
    },
  },
  {
    name: 'Phishing link clicked',
    source: 'email',
    severity: 'medium',
    weight: 6,
    falsePositiveRate: 0.35,
    technique: { id: 'T1566.002', name: 'Spearphishing Link' },
    nextSteps: [
      'Ask the user whether they entered a password.',
      'Remove the message from other mailboxes.',
      'Block the domain at the web proxy.',
    ],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => {
      const domain = suspiciousDomain(random);
      const subject = random.pick(['Your invoice is overdue', 'Shared document: Q4 bonus plan', 'Password expires today', 'Delivery could not be completed']);
      return {
        title: `${asset.user} opened a suspected phishing link`,
        description: `${asset.user} opened a link to ${domain} from an email with the subject "${subject}". The domain was registered within the last week.`,
        evidence: [
          { before: random.int(1200, 9000), type: 'email', summary: `Message delivered: "${subject}"`, fields: { From: `accounts@${domain}`, To: `${asset.user}@corp.example`, SPF: random.pick(['Fail', 'Soft fail', 'Pass']), 'Other recipients': String(random.int(0, 34)) } },
          { before: 40, type: 'network', summary: 'Link opened in the browser', fields: { URL: `https://${domain}/session/${random.hex(8)}`, 'Server IP': publicIp(random), Category: 'Newly registered domain' } },
        ],
      };
    },
  },
  {
    name: 'Malware blocked on endpoint',
    source: 'endpoint',
    severity: 'medium',
    weight: 5,
    falsePositiveRate: 0.3,
    technique: { id: 'T1204.002', name: 'Malicious File' },
    nextSteps: [
      'Confirm that the file was quarantined.',
      'Find out how the file reached the host.',
      'Search for the same hash on other hosts.',
    ],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => {
      const file = `${random.pick(['scan_0091', 'free_pdf_editor', 'statement', 'setup_x64'])}.${random.pick(['exe', 'iso', 'js'])}`;
      return {
        title: `Malware blocked on ${asset.host}: ${file}`,
        description: `Endpoint protection stopped ${file} before it could run. Check how it arrived, because the same file may have reached other hosts.`,
        evidence: [
          { before: 22, type: 'file', summary: `${file} written to disk`, fields: { Path: `C:\\Users\\${asset.user}\\Downloads\\${file}`, 'SHA-256': random.hex(64), 'Written by': random.pick(['chrome.exe', 'outlook.exe', 'msedge.exe']) } },
          { before: 2, type: 'file', summary: 'File quarantined', fields: { Detection: random.pick(['Trojan.GenericKD', 'Loader.JS.Agent', 'PUA.Bundler']), Action: 'Quarantined', 'Ran before block': 'No' } },
        ],
      };
    },
  },
  {
    name: 'Storage bucket made public',
    source: 'cloud',
    severity: 'high',
    weight: 1.6,
    falsePositiveRate: 0.25,
    technique: { id: 'T1530', name: 'Data from Cloud Storage' },
    nextSteps: [
      'Remove public access from the bucket.',
      'Review the access log for downloads since the change.',
      'Ask the owner why the policy was changed.',
    ],
    asset: createServer,
    build: (asset, random): AlertDraft => {
      const bucket = `corp-${random.pick(['payroll-exports', 'site-assets', 'customer-reports', 'db-backups'])}-${random.pick(['prod', 'staging'])}`;
      return {
        title: `Bucket ${bucket} is open to the internet`,
        description: `${asset.user} changed the access policy of ${bucket} so that anyone can read its contents.`,
        evidence: [
          { before: 35, type: 'cloud', summary: 'Bucket policy changed', fields: { Account: asset.user, Action: 'PutBucketPolicy', Bucket: bucket, 'Source IP': publicIp(random), Region: 'ap-south-1' } },
          { before: 5, type: 'cloud', summary: 'Public access confirmed', fields: { Check: 'Anonymous read', Result: 'Allowed', Objects: String(random.int(40, 9200)) } },
        ],
      };
    },
  },
  {
    name: 'New access key for privileged user',
    source: 'cloud',
    severity: 'medium',
    weight: 3,
    falsePositiveRate: 0.65,
    technique: { id: 'T1098.001', name: 'Additional Cloud Credentials' },
    nextSteps: [
      'Match the key with an approved change request.',
      'Disable the key if there is no request.',
      'Review what the key has been used for.',
    ],
    asset: createServer,
    build: (asset, random): AlertDraft => ({
      title: `New access key created for ${asset.user}`,
      description: `A second access key was created for ${asset.user}, which has administrator rights. Attackers create keys to keep access after a password reset.`,
      evidence: [
        { before: 25, type: 'cloud', summary: 'Access key created', fields: { Account: asset.user, Action: 'CreateAccessKey', 'Created by': random.pick(['adm.kapoor', 'svc-deploy']), 'Source IP': publicIp(random) } },
      ],
    }),
  },
  {
    name: 'Possible DNS tunnelling',
    source: 'dns',
    severity: 'medium',
    weight: 3,
    falsePositiveRate: 0.75,
    technique: { id: 'T1071.004', name: 'DNS' },
    nextSteps: [
      'Check whether the domain belongs to a security or content delivery product.',
      'Find the process that sends the queries.',
      'Block the domain if there is no business reason for it.',
    ],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => {
      const domain = suspiciousDomain(random);
      return {
        title: `Unusual DNS volume from ${asset.host}`,
        description: `${asset.host} sent an unusual number of long, random-looking queries to ${domain}. This can hide data inside DNS traffic.`,
        evidence: [
          { before: 1500, type: 'dns', summary: `First long query to ${domain}`, fields: { Query: `${random.hex(32)}.${domain}`, Type: 'TXT' } },
          { before: 15, type: 'dns', summary: 'Query volume passed the threshold', fields: { Queries: String(random.int(900, 14000)), Period: '25 minutes', 'Average length': `${random.int(48, 88)} characters` } },
        ],
      };
    },
  },
  {
    name: 'Repeated failed sign-ins',
    source: 'identity',
    severity: 'low',
    weight: 9,
    falsePositiveRate: 0.8,
    technique: { id: 'T1110.001', name: 'Password Guessing' },
    nextSteps: [
      'Check whether the user changed their password recently.',
      'Look for a saved old password on a phone or service.',
    ],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => {
      const attempts = random.int(8, 45);
      return {
        title: `${attempts} failed sign-ins for ${asset.user}`,
        description: `${asset.user} failed to sign in ${attempts} times in 10 minutes from ${asset.host}. The account was locked by policy.`,
        evidence: [
          { before: 600, type: 'auth', summary: 'First failed attempt', fields: { Account: asset.user, Host: asset.host, Reason: 'Wrong password' } },
          { before: 5, type: 'auth', summary: 'Account locked', fields: { Account: asset.user, Attempts: String(attempts), 'Unlocks after': '30 minutes' } },
        ],
      };
    },
  },
  {
    name: 'Internal port scan',
    source: 'network',
    severity: 'low',
    weight: 5,
    falsePositiveRate: 0.7,
    technique: { id: 'T1046', name: 'Network Service Discovery' },
    nextSteps: [
      'Check the list of approved vulnerability scanners.',
      'Ask the owner of the host if it is not on the list.',
    ],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => {
      const hosts = random.int(20, 254);
      return {
        title: `Port scan from ${asset.host}`,
        description: `${asset.host} tried to connect to ${hosts} internal addresses in a short time.`,
        evidence: [
          { before: 90, type: 'network', summary: `${hosts} addresses contacted`, fields: { Source: asset.ip, Range: `10.10.${random.int(1, 8)}.0/24`, Ports: '22, 80, 443, 445, 3389' } },
        ],
      };
    },
  },
  {
    name: 'Removable drive connected',
    source: 'endpoint',
    severity: 'low',
    weight: 5,
    falsePositiveRate: 0.55,
    technique: { id: 'T1052.001', name: 'Exfiltration over USB' },
    nextSteps: ['Check whether the user has an exception for removable media.', 'Review the files copied to the drive.'],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => ({
      title: `USB drive used on ${asset.host}`,
      description: `${asset.user} connected a removable drive to ${asset.host} and copied files to it.`,
      evidence: [
        { before: 400, type: 'file', summary: 'Drive connected', fields: { Device: random.pick(['SanDisk Ultra', 'Kingston DataTraveler', 'Generic Mass Storage']), Serial: random.hex(12).toUpperCase(), 'Drive letter': 'E:' } },
        { before: 20, type: 'file', summary: 'Files copied to the drive', fields: { Files: String(random.int(1, 320)), Size: `${random.int(1, 900)} MB` } },
      ],
    }),
  },
  {
    name: 'Certificate close to expiry',
    source: 'network',
    severity: 'info',
    weight: 4,
    falsePositiveRate: 0.05,
    technique: { id: 'T1587.003', name: 'Digital Certificates' },
    nextSteps: ['Send the alert to the platform team for renewal.'],
    asset: createServer,
    build: (asset, random): AlertDraft => {
      const days = random.int(2, 14);
      return {
        title: `Certificate on ${asset.host} expires in ${days} days`,
        description: `The TLS certificate on ${asset.host} will expire soon. This is not an attack, but expired certificates hide real warnings.`,
        evidence: [
          { before: 10, type: 'network', summary: 'Certificate checked', fields: { Host: `${asset.host.toLowerCase()}.corp.example`, Issuer: 'Corp Internal CA', 'Days left': String(days) } },
        ],
      };
    },
  },
  {
    name: 'New device registered',
    source: 'identity',
    severity: 'info',
    weight: 5,
    falsePositiveRate: 0.1,
    technique: { id: 'T1098.005', name: 'Device Registration' },
    nextSteps: ['Confirm the device with the user if other alerts mention the same account.'],
    asset: createWorkstation,
    build: (asset, random): AlertDraft => ({
      title: `New device registered by ${asset.user}`,
      description: `${asset.user} registered a new device for multi-factor sign-in.`,
      evidence: [
        { before: 6, type: 'auth', summary: 'Device registered', fields: { Account: asset.user, Device: random.pick(['iPhone 16', 'Pixel 9', 'Galaxy S25', 'Windows laptop']), 'Source IP': publicIp(random) } },
      ],
    }),
  },
];
