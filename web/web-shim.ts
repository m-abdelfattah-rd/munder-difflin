/**
 * Web shim for the Munder Difflin renderer.
 *
 * The renderer talks to the Electron main process through `window.cth`
 * (src/preload/index.ts). On the web there is no main process, so this shim
 * serves a static, demo-backed implementation: the office floor, command
 * center and every panel render with the seeded roster (web/roster.json),
 * and anything that would need a local CLI quietly no-ops.
 *
 * Loaded BEFORE src/main.tsx (see web/index.html).
 */
import roster from './roster.json';

// Collected so a ?debug visit can show what failed (and headless checks can dump it).
const errors: string[] = [];
(window as any).__WEB_ERRORS = errors;
window.addEventListener('error', (e) => {
  errors.push(String((e as ErrorEvent).error?.stack || e.message || e));
});
window.addEventListener('unhandledrejection', (e) => {
  errors.push('unhandledrejection: ' + String((e as PromiseRejectionEvent).reason?.stack || (e as PromiseRejectionEvent).reason));
});

const HIVE = '/hive';

const config = {
  onboardingComplete: true,
  audience: 'non-technical',
  harnessHome: HIVE,
  recentHives: [HIVE],
  openLastHiveOnLaunch: true,
  registeredRepos: [] as string[],
  autoMode: false,
  orchestratorMaySpawn: false,
  avatars: [] as unknown[],
  webhookTriggers: [] as unknown[],
  contextTriggers: undefined,
  taskHygiene: undefined,
  seasonalTheme: undefined
};

const unsub = () => { /* web demo: no event sources */ };

/** Method-specific implementations. Everything else falls through to the
 *  Proxy default: async no-op (or subscribe -> unsubscribe for on*). */
const overrides: Record<string, unknown> = {
  // config
  getConfig: async () => config,
  saveConfig: async () => config,
  onConfigChanged: () => unsub,
  // roster / hive home (synchronous reads, store.ts module load)
  rosterReadSync: () => roster,
  rosterWrite: () => undefined,
  harnessHomeSync: () => HIVE,
  // processes: none on the web
  listPtys: async () => [],
  hiveEndedAgents: async () => [],
  realtimeHasOpenAiKey: async () => false,
  reportFloorState: () => undefined,
  drainPendingHires: async () => [],
  // events used without optional chaining in App.tsx
  onCloseRequested: () => unsub,
  onFloorPickerOpen: () => unsub,
  onTerminalProbe: () => unsub,
  // history / misc
  historyAdd: async () => undefined,
  historyList: async () => ({ entries: [], total: 0 }),
  wakeAgent: async () => undefined,
  hiveRenameAgent: async () => ({ ok: true }),
  withdrawPtySubmit: () => undefined,
  hiveTakeDegraded: async () => [],
  // No local CLIs on the web: every spawn is refused as "already exists" so the
  // floor treats the seeded agents (incl. Michael) as alive and stops respawning.
  spawnPty: async () => ({ ok: false, error: 'pty already exists (web demo)' }),
  submitToPty: async () => ({ ok: false, error: 'web demo' }),
  // window chrome controls (Electron titlebar) — no-op on the web
  windowChrome: { setControls: async () => undefined, popupMenu: async () => undefined },
};

const cth = new Proxy(overrides, {
  get(target, prop: string) {
    if (prop in target) return target[prop];
    if (prop.startsWith('on')) {
      // event subscription -> unsubscribe function
      return () => unsub;
    }
    if (prop.endsWith('Sync')) {
      return () => null;
    }
    return async () => undefined;
  }
});

(window as any).cth = cth;
if (typeof (window as any).process === 'undefined') {
  (window as any).process = { platform: 'linux', versions: { node: 'web' }, env: {} };
}
