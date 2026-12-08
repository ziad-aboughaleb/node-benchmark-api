import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPORTS_DIR = __dirname;
const RESULTS_DIR = join(__dirname, "..", "results");
const SNAPSHOTS_DIR = join(REPORTS_DIR, ".snapshots");

const SUITES = [
  { name: "Read Stress", file: "01-read.json" },
  { name: "Write Stress", file: "02-write.json" },
  { name: "CPU Stress (Bcrypt)", file: "03-cpu.json" },
  { name: "Mixed Journey", file: "04-journey.json" },
];

const fmt = {
  duration(v) {
    if (v == null) return "N/A";
    if (v >= 1000) return `${(v / 1000).toFixed(2)} s`;
    return `${v.toFixed(2)} ms`;
  },
  int: (v) => (v == null ? "N/A" : Math.round(v).toLocaleString("en-US")),
  pct: (v) => (v == null ? "N/A" : `${(v * 100).toFixed(2)}%`),
  bytes(b) {
    if (b == null) return "N/A";
    if (b >= 1_073_741_824) return `${(b / 1_073_741_824).toFixed(2)} GB`;
    if (b >= 1_048_576) return `${(b / 1_048_576).toFixed(2)} MB`;
    if (b >= 1024) return `${(b / 1024).toFixed(2)} KB`;
    return `${Math.round(b)} B`;
  },
  delta(curr, base, higherIsBetter = false, isPct = false) {
    if (curr == null || base == null) return "—";
    if (base === 0) {
      if (curr === 0) return "0.0%";
      return isPct ? `🔴 +${(curr * 100).toFixed(2)} pts` : "🔴 +∞%";
    }
    const diff = ((curr - base) / base) * 100;
    if (Math.abs(diff) < 0.05) return "0.0%";
    const sign = diff > 0 ? "+" : "";
    const good = higherIsBetter ? diff > 0 : diff < 0;
    return `${good ? "🟢" : "🔴"} ${sign}${diff.toFixed(1)}%`;
  },
};

function getNextReportIndex(dir) {
  let i = 0;
  while (existsSync(join(dir, `report-${i}.md`))) i++;
  return i;
}

function renderTable(headers, rows) {
  const widths = headers.map((h, col) =>
    Math.max(h.length, 4, ...rows.map((r) => String(r[col] ?? "").length)),
  );

  const pad = (val, col) => {
    const str = String(val ?? "");
    return col === 0 ? str.padEnd(widths[col]) : str.padStart(widths[col]);
  };

  const divider = widths.map((w, col) =>
    col === 0 ? `:${"-".repeat(w - 1)}` : `${"-".repeat(w - 1)}:`,
  );

  return [
    `| ${headers.map(pad).join(" | ")} |`,
    `| ${divider.join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(pad).join(" | ")} |`),
  ].join("\n");
}

function collectChecks(group, out = [], rawChecks = {}) {
  for (const c of Object.values(group?.checks ?? {})) {
    const total = c.passes + c.fails;
    const rate = total > 0 ? c.passes / total : 0;
    rawChecks[c.name] = { passes: c.passes, fails: c.fails, total, rate };
    out.push(
      `- \`${c.name}\`: **${(rate * 100).toFixed(2)}%** (${fmt.int(c.passes)} / ${fmt.int(total)})`,
    );
  }
  for (const sub of Object.values(group?.groups ?? {})) {
    collectChecks(sub, out, rawChecks);
  }
  return { lines: out, rawChecks };
}

function collectThresholds(metrics) {
  const lines = [];
  const rawThresholds = {};
  for (const [metric, data] of Object.entries(metrics)) {
    for (const [rule, failed] of Object.entries(data.thresholds ?? {})) {
      rawThresholds[`${metric}: ${rule}`] = !failed;
      lines.push(`- ${failed ? "❌" : "✅"} \`${metric}: ${rule}\``);
    }
  }
  return { lines, rawThresholds };
}

function collectEndpoints(metrics) {
  const rows = [];
  const rawEndpoints = {};
  for (const [key, data] of Object.entries(metrics)) {
    const match = key.match(/^http_req_duration\{.*name:([^,}]+).*\}$/);
    if (!match) continue;
    const name = match[1];
    rawEndpoints[name] = {
      avg: data.avg,
      med: data.med,
      p90: data["p(90)"],
      p95: data["p(95)"],
      p99: data["p(99)"],
      max: data.max,
    };
    const summary = `${fmt.duration(data.avg)} / ${fmt.duration(data["p(95)"])} / ${fmt.duration(data["p(99)"])}`;
    rows.push([`\`${name}\``, summary]);
  }
  return { rows, rawEndpoints };
}

function renderSuite({ name, file }, baseline) {
  const filePath = join(RESULTS_DIR, file);
  if (!existsSync(filePath)) return null;

  const { metrics: m = {}, root_group } = JSON.parse(
    readFileSync(filePath, "utf-8"),
  );
  const base = baseline?.[file] ?? null;

  const dur = m.http_req_duration ?? {};
  const wait = m.http_req_waiting ?? {};
  const conn = m.http_req_connecting ?? {};
  const blocked = m.http_req_blocked ?? {};
  const failed = m.http_req_failed ?? {};
  const vus = m.vus_max ?? m.vus ?? {};

  const { rows: endpointRows, rawEndpoints } = collectEndpoints(m);
  const { lines: thresholdLines, rawThresholds } = collectThresholds(m);
  const { lines: checkLines, rawChecks } = collectChecks(root_group);

  const snapshot = {
    totalRequests: m.http_reqs?.count ?? null,
    rps: m.http_reqs?.rate ?? null,
    maxVus: vus.max ?? vus.value ?? null,
    errorRate: failed.value ?? null,
    failedRequests: failed.passes ?? null,
    passedRequests: failed.fails ?? null,
    checksPassRate: m.checks?.value ?? null,
    dataReceivedBytes: m.data_received?.count ?? null,
    dataReceivedRate: m.data_received?.rate ?? null,
    dataSentBytes: m.data_sent?.count ?? null,
    dataSentRate: m.data_sent?.rate ?? null,
    latency: {
      avg: dur.avg ?? null,
      med: dur.med ?? null,
      p90: dur["p(90)"] ?? null,
      p95: dur["p(95)"] ?? null,
      p99: dur["p(99)"] ?? null,
      max: dur.max ?? null,
    },
    ttfb: {
      avg: wait.avg ?? null,
      med: wait.med ?? null,
      p90: wait["p(90)"] ?? null,
      p95: wait["p(95)"] ?? null,
      p99: wait["p(99)"] ?? null,
      max: wait.max ?? null,
    },
    tcpConnect: {
      avg: conn.avg ?? null,
      p95: conn["p(95)"] ?? null,
      max: conn.max ?? null,
    },
    socketBlocked: {
      avg: blocked.avg ?? null,
      p95: blocked["p(95)"] ?? null,
      max: blocked.max ?? null,
    },
    endpoints: rawEndpoints,
    thresholds: rawThresholds,
    checks: rawChecks,
  };

  const metricSpecs = [
    {
      label: "Total Requests",
      val: fmt.int(snapshot.totalRequests),
      curr: snapshot.totalRequests,
      prev: base?.totalRequests,
      higherIsBetter: true,
    },
    {
      label: "Throughput (RPS)",
      val: `${fmt.int(snapshot.rps)} req/s`,
      curr: snapshot.rps,
      prev: base?.rps,
      higherIsBetter: true,
    },
    { label: "Max VUs", val: fmt.int(snapshot.maxVus) },
    {
      label: "Error Rate",
      val: `${fmt.pct(snapshot.errorRate)} (${fmt.int(snapshot.failedRequests)} failed)`,
      curr: snapshot.errorRate,
      prev: base?.errorRate,
      higherIsBetter: false,
      isPct: true,
    },
    {
      label: "Checks Pass Rate",
      val: fmt.pct(snapshot.checksPassRate),
      curr: snapshot.checksPassRate,
      prev: base?.checksPassRate,
      higherIsBetter: true,
      isPct: true,
    },
    {
      label: "Data Received",
      val: `${fmt.bytes(snapshot.dataReceivedBytes)} (${fmt.bytes(snapshot.dataReceivedRate)}/s)`,
    },
    {
      label: "Data Sent",
      val: `${fmt.bytes(snapshot.dataSentBytes)} (${fmt.bytes(snapshot.dataSentRate)}/s)`,
    },
    {
      label: "Latency Avg",
      val: fmt.duration(snapshot.latency.avg),
      curr: snapshot.latency.avg,
      prev: base?.latency?.avg,
      higherIsBetter: false,
    },
    {
      label: "Latency Median (p50)",
      val: fmt.duration(snapshot.latency.med),
      curr: snapshot.latency.med,
      prev: base?.latency?.med,
      higherIsBetter: false,
    },
    {
      label: "Latency p90",
      val: fmt.duration(snapshot.latency.p90),
      curr: snapshot.latency.p90,
      prev: base?.latency?.p90,
      higherIsBetter: false,
    },
    {
      label: "Latency p95",
      val: fmt.duration(snapshot.latency.p95),
      curr: snapshot.latency.p95,
      prev: base?.latency?.p95,
      higherIsBetter: false,
    },
    {
      label: "Latency p99",
      val: fmt.duration(snapshot.latency.p99),
      curr: snapshot.latency.p99,
      prev: base?.latency?.p99,
      higherIsBetter: false,
    },
    {
      label: "Latency Max",
      val: fmt.duration(snapshot.latency.max),
      curr: snapshot.latency.max,
      prev: base?.latency?.max,
      higherIsBetter: false,
    },
    {
      label: "TTFB Avg / p95 / Max",
      val: `${fmt.duration(snapshot.ttfb.avg)} / ${fmt.duration(snapshot.ttfb.p95)} / ${fmt.duration(snapshot.ttfb.max)}`,
      curr: snapshot.ttfb.avg,
      prev: base?.ttfb?.avg,
      higherIsBetter: false,
    },
    {
      label: "TCP Connect Avg / Max",
      val: `${fmt.duration(snapshot.tcpConnect.avg)} / ${fmt.duration(snapshot.tcpConnect.max)}`,
      curr: snapshot.tcpConnect.avg,
      prev: base?.tcpConnect?.avg,
      higherIsBetter: false,
    },
    {
      label: "Socket Blocked Avg / Max",
      val: `${fmt.duration(snapshot.socketBlocked.avg)} / ${fmt.duration(snapshot.socketBlocked.max)}`,
      curr: snapshot.socketBlocked.avg,
      prev: base?.socketBlocked?.avg,
      higherIsBetter: false,
    },
  ];

  const headers = base
    ? ["Metric", "Value", "vs Baseline"]
    : ["Metric", "Value"];
  const rows = metricSpecs.map(
    ({ label, val, curr, prev, higherIsBetter, isPct }) => {
      if (!base) return [label, val];
      const diff =
        curr !== undefined ? fmt.delta(curr, prev, higherIsBetter, isPct) : "—";
      return [label, val, diff];
    },
  );

  const sections = [`## ${name}`, renderTable(headers, rows)];

  if (endpointRows.length > 1) {
    sections.push(
      `**Endpoint Latency (Avg / p95 / p99)**\n${renderTable(["Endpoint", "Avg / p95 / p99"], endpointRows)}`,
    );
  }
  if (thresholdLines.length) {
    sections.push(`**Thresholds**\n${thresholdLines.join("\n")}`);
  }
  if (checkLines.length) {
    sections.push(`**Checks**\n${checkLines.join("\n")}`);
  }

  return { markdown: sections.join("\n\n"), snapshot };
}

const reportIdx = getNextReportIndex(REPORTS_DIR);
const outPath = process.argv[2] || join(REPORTS_DIR, `report-${reportIdx}.md`);
mkdirSync(dirname(outPath), { recursive: true });
mkdirSync(SNAPSHOTS_DIR, { recursive: true });

const baselineSnapPath = join(SNAPSHOTS_DIR, "report-0.json");
const baseline =
  reportIdx > 0 && existsSync(baselineSnapPath)
    ? JSON.parse(readFileSync(baselineSnapPath, "utf-8"))
    : null;

const suiteBlocks = [];
const currentSnapshot = {
  reportIndex: reportIdx,
  date: new Date().toISOString(),
  nodeVersion: process.version,
  suites: {},
};

for (const suite of SUITES) {
  const rendered = renderSuite(suite, baseline?.suites ?? baseline);
  if (rendered) {
    suiteBlocks.push(rendered.markdown);
    currentSnapshot.suites[suite.file] = rendered.snapshot;
  }
}

if (!suiteBlocks.length) {
  console.error(`No result JSON files found in ${RESULTS_DIR}`);
  process.exit(1);
}

writeFileSync(
  join(SNAPSHOTS_DIR, `report-${reportIdx}.json`),
  JSON.stringify(currentSnapshot, null, 2),
  "utf-8",
);

const scriptRelPath = relative(process.cwd(), fileURLToPath(import.meta.url));
const runDate = new Date().toISOString().split("T")[0];
const title =
  reportIdx === 0
    ? "# Benchmark Report (Baseline)"
    : `# Benchmark Report #${reportIdx}`;
const vsNote = baseline
  ? `  \n**Compared Against:** Baseline (\`report-0.md\`)`
  : "";

const report = [
  title,
  `**Run Date:** ${runDate}  \n**Node.js Version:** ${process.version}${vsNote}`,
  ...suiteBlocks,
  `---\n\n*Generated by \`${scriptRelPath}\`*`,
].join("\n\n");

writeFileSync(outPath, `${report}\n`, "utf-8");
console.log(`Report written to ${outPath}`);
