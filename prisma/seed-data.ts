/**
 * Seed data for the War Room demo.
 *
 * Dates are generated relative to seed time so the active incident looks live.
 * The shape mirrors the original in memory store and is safe to import in tests.
 */

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

const at = (now: number, msAgo: number) => new Date(now - msAgo);

export type SeedUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  org: string;
  initials: string;
};

export type SeedSettings = {
  id: string;
  orgName: string;
  timezone: string;
  retentionDays: number;
  agentModel: string;
  autoInvestigate: boolean;
  approvalThreshold: number;
  slackChannel: string;
  readOnlyTools: boolean;
};

export type SeedService = {
  id: string;
  name: string;
  status: string;
  errorRate: number;
  p99: number;
  rps: number;
  connections: string;
  owner: string;
  deps: string[];
  series: number[];
};

export type SeedIncident = {
  id: string;
  title: string;
  severity: number;
  status: string;
  startedAt: Date;
  resolvedAt: Date | null;
  services: string[];
  owner: string;
  impact: string;
  summary: string;
  rootCause: string | null;
  confidence: number;
};

export type SeedEvent = {
  id: string;
  incidentId: string;
  at: Date;
  actor: { type: string; name: string };
  kind: string;
  text: string;
  citations: string[];
};

export type SeedApproval = {
  id: string;
  incidentId: string;
  action: string;
  detail: string;
  status: string;
  requestedBy: string;
  requestedAt: Date;
  decidedBy: string | null;
  decidedAt: Date | null;
};

export type SeedAgentStep = {
  n: number;
  tool: string;
  summary: string;
  ms: number;
};

export type SeedAgentRun = {
  id: string;
  incidentId: string;
  status: string;
  verdict: string;
  startedAt: Date;
  finishedAt: Date | null;
  rootCause: string;
  confidence: number;
  steps: number;
  tokens: number;
  costUsd: number;
  citations: string[];
  trace: SeedAgentStep[];
};

export type SeedBenchmarkScenario = {
  id: string;
  name: string;
  verdict: string;
  points: number;
  steps: number;
  cost: number;
  evidence: boolean;
};

export type SeedBenchmark = {
  id: string;
  name: string;
  ranAt: Date;
  scenarios: SeedBenchmarkScenario[];
};

export type SeedData = {
  user: SeedUser;
  settings: SeedSettings;
  services: SeedService[];
  incidents: SeedIncident[];
  events: SeedEvent[];
  approvals: SeedApproval[];
  agentRuns: SeedAgentRun[];
  benchmark: SeedBenchmark;
};

export function buildSeedData(now: number = Date.now()): SeedData {
  const user: SeedUser = {
    id: "usr_1",
    name: "Tejas Kumar",
    email: "tejas@northwind.dev",
    role: "On call",
    org: "Northwind Labs",
    initials: "TK",
  };

  const settings: SeedSettings = {
    id: "default",
    orgName: "Northwind Labs",
    timezone: "Asia/Kolkata",
    retentionDays: 30,
    agentModel: "provider-fast",
    autoInvestigate: true,
    approvalThreshold: 0.6,
    slackChannel: "#war-room",
    readOnlyTools: true,
  };

  const services: SeedService[] = [
    {
      id: "svc_payments",
      name: "payments",
      status: "down",
      errorRate: 0.317,
      p99: 2384,
      rps: 118,
      connections: "42 / 48",
      owner: "Payments",
      deps: ["postgres", "redis", "gateway"],
      series: [6, 7, 6, 8, 7, 9, 8, 240, 980, 1640, 2384, 2190],
    },
    {
      id: "svc_postgres",
      name: "postgres",
      status: "degraded",
      errorRate: 0.004,
      p99: 41,
      rps: 940,
      connections: "42 / 48",
      owner: "Platform",
      deps: ["payments", "checkout", "search"],
      series: [12, 14, 13, 16, 15, 18, 17, 22, 31, 38, 41, 39],
    },
    {
      id: "svc_gateway",
      name: "gateway",
      status: "ok",
      errorRate: 0.001,
      p99: 18,
      rps: 1180,
      connections: "n/a",
      owner: "Platform",
      deps: ["payments", "checkout"],
      series: [16, 15, 17, 16, 18, 17, 16, 19, 18, 19, 18, 18],
    },
    {
      id: "svc_redis",
      name: "redis",
      status: "ok",
      errorRate: 0,
      p99: 2,
      rps: 2400,
      connections: "18 / 200",
      owner: "Platform",
      deps: ["checkout", "search"],
      series: [2, 2, 3, 2, 2, 2, 3, 2, 2, 3, 2, 2],
    },
    {
      id: "svc_checkout",
      name: "checkout",
      status: "ok",
      errorRate: 0.002,
      p99: 210,
      rps: 320,
      connections: "n/a",
      owner: "Checkout",
      deps: ["payments", "redis"],
      series: [180, 190, 200, 210, 195, 205, 215, 220, 210, 205, 212, 210],
    },
    {
      id: "svc_notifications",
      name: "notifications",
      status: "ok",
      errorRate: 0.001,
      p99: 76,
      rps: 84,
      connections: "n/a",
      owner: "Growth",
      deps: ["redis"],
      series: [70, 72, 75, 71, 74, 78, 76, 75, 77, 74, 76, 76],
    },
    {
      id: "svc_search",
      name: "search",
      status: "ok",
      errorRate: 0,
      p99: 124,
      rps: 210,
      connections: "n/a",
      owner: "Search",
      deps: ["postgres"],
      series: [118, 120, 122, 119, 121, 123, 122, 124, 121, 122, 123, 124],
    },
  ];

  const incidents: SeedIncident[] = [
    {
      id: "inc_441",
      title: "payments returning 5xx",
      severity: 2,
      status: "open",
      startedAt: at(now, 18 * minute),
      resolvedAt: null,
      services: ["payments", "postgres"],
      owner: "Priya Nair",
      impact: "Card checkout failing for about 31% of attempts.",
      summary:
        "Pool exhaustion after deploy#441 reduced db.pool.max from 100 to 2.",
      rootCause: "resource_exhaustion",
      confidence: 0.82,
    },
    {
      id: "inc_438",
      title: "checkout latency spike",
      severity: 3,
      status: "resolved",
      startedAt: at(now, 2 * day + 40 * minute),
      resolvedAt: at(now, 2 * day + 12 * minute),
      services: ["checkout", "redis"],
      owner: "Rahul Shah",
      impact: "p99 rose from 210 ms to 1,940 ms for 28 minutes.",
      summary: "Cache stampede after a redis eviction.",
      rootCause: "capacity",
      confidence: 0.77,
    },
    {
      id: "inc_430",
      title: "notification backlog",
      severity: 3,
      status: "resolved",
      startedAt: at(now, 5 * day + 3 * hour),
      resolvedAt: at(now, 5 * day + 2 * hour + 26 * minute),
      services: ["notifications"],
      owner: "Aarav Kapoor",
      impact: "Email and push delivery delayed by up to 40 minutes.",
      summary: "Memory leak in the template renderer, worker OOMKilled twice.",
      rootCause: "resource_exhaustion",
      confidence: 0.71,
    },
    {
      id: "inc_427",
      title: "search returning empty results",
      severity: 4,
      status: "resolved",
      startedAt: at(now, 9 * day + 55 * minute),
      resolvedAt: at(now, 9 * day + 21 * minute),
      services: ["search"],
      owner: "Priya Nair",
      impact: "About 12% of searches returned zero results.",
      summary: "Index rebuild left the alias pointing at an empty index.",
      rootCause: "config_error",
      confidence: 0.88,
    },
  ];

  const events: SeedEvent[] = [
    {
      id: "evt_1",
      incidentId: "inc_441",
      at: at(now, 18 * minute),
      actor: { type: "system", name: "monitor" },
      kind: "alert",
      text: "5xx rate above 5% for 5 minutes on payments. Alert fired.",
      citations: [],
    },
    {
      id: "evt_2",
      incidentId: "inc_441",
      at: at(now, 17.2 * minute),
      actor: { type: "human", name: "Priya Nair" },
      kind: "note",
      text: "Card payments failing. Wallet still works, so it is not the gateway.",
      citations: [],
    },
    {
      id: "evt_3",
      incidentId: "inc_441",
      at: at(now, 16.4 * minute),
      actor: { type: "system", name: "room" },
      kind: "deploy",
      text: "Deploy detected on payments. Pool size changed from 100 to 2.",
      citations: ["deploy#441"],
    },
    {
      id: "evt_4",
      incidentId: "inc_441",
      at: at(now, 15.2 * minute),
      actor: { type: "agent", name: "agent" },
      kind: "hypothesis",
      text: "Pool exhaustion, not a handler bug. Wait time went from 6 ms to 2,384 ms in 40 seconds. Errors are timeouts waiting for a client.",
      citations: ["log#8841", "metric:db_pool_wait_p99", "deploy#441"],
    },
    {
      id: "evt_5",
      incidentId: "inc_441",
      at: at(now, 14.6 * minute),
      actor: { type: "agent", name: "agent" },
      kind: "approval",
      text: "Requested rollback of deploy#441. Awaiting a human.",
      citations: ["deploy#441"],
    },
    {
      id: "evt_6",
      incidentId: "inc_441",
      at: at(now, 12.1 * minute),
      actor: { type: "human", name: "Rahul Shah" },
      kind: "note",
      text: "Rollback is the smallest safe step. I will take the approval.",
      citations: [],
    },
    {
      id: "evt_7",
      incidentId: "inc_441",
      at: at(now, 8.7 * minute),
      actor: { type: "system", name: "room" },
      kind: "metric",
      text: "db_pool_wait_p99 still elevated at 2,190 ms.",
      citations: ["metric:db_pool_wait_p99"],
    },
    {
      id: "evt_8",
      incidentId: "inc_438",
      at: at(now, 2 * day + 40 * minute),
      actor: { type: "system", name: "monitor" },
      kind: "alert",
      text: "p99 above 1,500 ms on checkout.",
      citations: [],
    },
    {
      id: "evt_9",
      incidentId: "inc_438",
      at: at(now, 2 * day + 34 * minute),
      actor: { type: "agent", name: "agent" },
      kind: "hypothesis",
      text: "Cache stampede after a redis eviction. 14 keys expired inside 2 seconds.",
      citations: ["metric:redis_misses", "log#7712"],
    },
    {
      id: "evt_10",
      incidentId: "inc_438",
      at: at(now, 2 * day + 12 * minute),
      actor: { type: "human", name: "Rahul Shah" },
      kind: "resolution",
      text: "Warmed the cache and added jitter to the TTL. Latency back to 210 ms.",
      citations: [],
    },
    {
      id: "evt_11",
      incidentId: "inc_430",
      at: at(now, 5 * day + 180 * minute),
      actor: { type: "system", name: "monitor" },
      kind: "alert",
      text: "Queue depth above 10,000 on notifications.",
      citations: [],
    },
    {
      id: "evt_12",
      incidentId: "inc_430",
      at: at(now, 5 * day + 170 * minute),
      actor: { type: "agent", name: "agent" },
      kind: "hypothesis",
      text: "Worker heap grew 320 MB per hour after deploy#512. OOMKilled twice.",
      citations: ["deploy#512", "metric:memory_rss_mb"],
    },
    {
      id: "evt_13",
      incidentId: "inc_430",
      at: at(now, 5 * day + 146 * minute),
      actor: { type: "human", name: "Aarav Kapoor" },
      kind: "resolution",
      text: "Rolled back the renderer change. Backlog drained in 26 minutes.",
      citations: [],
    },
    {
      id: "evt_14",
      incidentId: "inc_427",
      at: at(now, 9 * day + 55 * minute),
      actor: { type: "system", name: "monitor" },
      kind: "alert",
      text: "Zero result rate above 10% on search.",
      citations: [],
    },
    {
      id: "evt_15",
      incidentId: "inc_427",
      at: at(now, 9 * day + 48 * minute),
      actor: { type: "agent", name: "agent" },
      kind: "hypothesis",
      text: "The search alias points at an empty index after the rebuild.",
      citations: ["deploy#498", "log#6630"],
    },
    {
      id: "evt_16",
      incidentId: "inc_427",
      at: at(now, 9 * day + 21 * minute),
      actor: { type: "human", name: "Priya Nair" },
      kind: "resolution",
      text: "Repointed the alias, backfilled 4 minutes of documents.",
      citations: [],
    },
  ];

  const approvals: SeedApproval[] = [
    {
      id: "ap_1",
      incidentId: "inc_441",
      action: "Rollback deploy#441",
      detail: "Restore db.pool.max to 100 and redeploy payments.",
      status: "pending",
      requestedBy: "agent",
      requestedAt: at(now, 14.6 * minute),
      decidedBy: null,
      decidedAt: null,
    },
  ];

  const agentRuns: SeedAgentRun[] = [
    {
      id: "run_1",
      incidentId: "inc_441",
      status: "waiting_approval",
      verdict: "probable",
      startedAt: at(now, 17.2 * minute),
      finishedAt: null,
      rootCause:
        "DB pool size reduced to 2 in deploy#441, causing pool exhaustion under normal traffic.",
      confidence: 0.82,
      steps: 4,
      tokens: 18420,
      costUsd: 0.0412,
      citations: ["deploy#441", "log#8841", "metric:db_pool_wait_p99"],
      trace: [
        {
          n: 1,
          tool: "summarizeMetrics",
          summary: "Ranked 14 series. Top: db_pool_wait_p99 at z 1597.",
          ms: 820,
        },
        {
          n: 2,
          tool: "getDeploys",
          summary: "2 deploys. deploy#441 on payments at t-600s.",
          ms: 410,
        },
        {
          n: 3,
          tool: "getLogs",
          summary: "38 timeout lines citing pool exhaustion.",
          ms: 960,
        },
        {
          n: 4,
          tool: "getMetrics",
          summary: "db_pool_wait_p99: 6 ms to 2,384 ms after 14:02:04.",
          ms: 530,
        },
      ],
    },
    {
      id: "run_2",
      incidentId: "inc_438",
      status: "done",
      verdict: "correct",
      startedAt: at(now, 2 * day + 35 * minute),
      finishedAt: at(now, 2 * day + 31 * minute),
      rootCause: "Cache stampede after a redis eviction.",
      confidence: 0.77,
      steps: 6,
      tokens: 23110,
      costUsd: 0.0603,
      citations: ["metric:redis_misses", "log#7712"],
      trace: [
        {
          n: 1,
          tool: "summarizeMetrics",
          summary: "Ranked 18 series. Top: redis_misses.",
          ms: 760,
        },
        {
          n: 2,
          tool: "getLogs",
          summary: "Eviction storm between 14:19 and 14:21.",
          ms: 880,
        },
        {
          n: 3,
          tool: "getTraces",
          summary: "Slow spans all wait on redis.",
          ms: 640,
        },
        {
          n: 4,
          tool: "getMetrics",
          summary: "Key count dropped 92% in 2 seconds.",
          ms: 520,
        },
        {
          n: 5,
          tool: "getDeploys",
          summary: "No deploy in the window.",
          ms: 310,
        },
        {
          n: 6,
          tool: "searchPastIncidents",
          summary: "Matched inc_390, same pattern.",
          ms: 690,
        },
      ],
    },
    {
      id: "run_3",
      incidentId: "inc_430",
      status: "done",
      verdict: "partial",
      startedAt: at(now, 5 * day + 175 * minute),
      finishedAt: at(now, 5 * day + 168 * minute),
      rootCause: "Queue backlog caused by a worker restart.",
      confidence: 0.68,
      steps: 7,
      tokens: 26480,
      costUsd: 0.0788,
      citations: ["metric:queue_depth", "deploy#512"],
      trace: [
        {
          n: 1,
          tool: "summarizeMetrics",
          summary: "Top: queue_depth.",
          ms: 810,
        },
        {
          n: 2,
          tool: "getLogs",
          summary: "Retry attempts 5/5.",
          ms: 920,
        },
        {
          n: 3,
          tool: "getDeploys",
          summary: "deploy#512 touched the renderer.",
          ms: 400,
        },
        {
          n: 4,
          tool: "getMetrics",
          summary: "Memory climbed but was not ranked first.",
          ms: 610,
        },
        {
          n: 5,
          tool: "getTraces",
          summary: "No useful spans.",
          ms: 480,
        },
        {
          n: 6,
          tool: "getLogs",
          summary: "Searched for OOM, one hit missed by the filter.",
          ms: 730,
        },
        {
          n: 7,
          tool: "searchPastIncidents",
          summary: "No match.",
          ms: 520,
        },
      ],
    },
  ];

  const benchmark: SeedBenchmark = {
    id: "incidentbench-v0.1",
    name: "incidentbench v0.1",
    ranAt: at(now, 3 * hour),
    scenarios: [
      {
        id: "001",
        name: "pool exhaustion",
        verdict: "correct",
        points: 1,
        steps: 4,
        cost: 0.0412,
        evidence: true,
      },
      {
        id: "002",
        name: "oom backlog",
        verdict: "partial",
        points: 0.5,
        steps: 7,
        cost: 0.0788,
        evidence: true,
      },
      {
        id: "003",
        name: "lock contention",
        verdict: "correct",
        points: 1,
        steps: 5,
        cost: 0.0511,
        evidence: true,
      },
      {
        id: "004",
        name: "retry storm",
        verdict: "correct",
        points: 1,
        steps: 6,
        cost: 0.0602,
        evidence: true,
      },
      {
        id: "005",
        name: "cache stampede",
        verdict: "partial",
        points: 0.5,
        steps: 8,
        cost: 0.0884,
        evidence: false,
      },
      {
        id: "006",
        name: "tenant flag",
        verdict: "correct",
        points: 1,
        steps: 4,
        cost: 0.0401,
        evidence: true,
      },
      {
        id: "007",
        name: "cert expiry",
        verdict: "wrong",
        points: -0.5,
        steps: 5,
        cost: 0.0522,
        evidence: false,
      },
      {
        id: "008",
        name: "noisy neighbour",
        verdict: "correct",
        points: 1,
        steps: 6,
        cost: 0.0613,
        evidence: true,
      },
      {
        id: "009",
        name: "disk full",
        verdict: "correct",
        points: 1,
        steps: 3,
        cost: 0.0302,
        evidence: true,
      },
      {
        id: "010",
        name: "network partition",
        verdict: "correct",
        points: 1,
        steps: 7,
        cost: 0.0715,
        evidence: true,
      },
      {
        id: "011",
        name: "bad deploy",
        verdict: "correct",
        points: 1,
        steps: 5,
        cost: 0.0508,
        evidence: true,
      },
      {
        id: "012",
        name: "env typo",
        verdict: "correct",
        points: 1,
        steps: 4,
        cost: 0.0409,
        evidence: true,
      },
    ],
  };

  return {
    user,
    settings,
    services,
    incidents,
    events,
    approvals,
    agentRuns,
    benchmark,
  };
}
