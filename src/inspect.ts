import type { Report } from "./types";
import { routePath } from "./graph";

// Localisable, bounded view. Keep the original table contract for offline users.
export function inspect(r: Report, q: {
  view: "findings" | "plan" | "inventory" | "unresolved";
  query: string; filter: string; page: number; sort: string;
}) {
  const codes = (issues: string[]) => issues.map(id => r.findings[Number(id.slice(1)) - 1].code);
  const keyword = q.query.toLowerCase().trim();
  const match = (key: string, ...text: string[]) =>
    (q.filter === "all" || q.filter === key) &&
    (!keyword || text.some((t) => t.toLowerCase().includes(keyword)));
  const pageOf = <T>(all: T[], render: (row: T) => unknown) => {
    const pages = Math.max(1, Math.ceil(all.length / 25));
    const page = Math.min(Math.max(0, q.page), pages - 1);
    return { page, pages, count: all.length, rows: all.slice(25 * page, 25 * page + 25).map(render) };
  };
  if (q.view === "findings") {
    const urls = (f: Report["findings"][number]) => [
      ...f.planRows.map(i => r.plan[i].source.original),
      ...f.inventoryRows.map(i => r.inventory[i].url.original)
    ];
    const targets = (f: Report["findings"][number]) =>
      [...new Set(f.planRows.map(i => {
        const row = r.plan[i];
        return f.code === "CONCENTRATION_TERMINAL" && row.source.key
          ? r.routes.get(row.source.key)?.terminal ?? "" : row.target.original;
      }).filter(Boolean))];
    const visible = r.findings.filter(f => keyword
      ? match(f.severity,f.code,...urls(f),...targets(f))
      : match(f.severity));
    // Keep diagnostic IDs intact for plan/inventory lookups and exports.
    const rank = {error: 0, review: 1, info: 2};
    const grouped = visible.filter(f => f.code !== "URL_RELATIVE");
    const relative = visible.filter(f => f.code === "URL_RELATIVE");
    if (relative.length) {
      const plan = new Set<number>(), inventory = new Set<number>();
      for (const f of relative) {
        for (const i of f.planRows) plan.add(i);
        for (const i of f.inventoryRows) inventory.add(i);
      }
      const planRows = [...plan].slice(0,20);
      grouped.push({...relative[0], planRows, inventoryRows:[...inventory].slice(0,20-planRows.length),
        affected:plan.size+inventory.size});
    }
    grouped.sort((a,b) => rank[a.severity] - rank[b.severity]);
    return pageOf(grouped, f => ({
      occurrences: f.code === "URL_RELATIVE" ? relative.length : 1,
      code: f.code, severity: f.severity, affected: f.affected,
      urls: urls(f), records: f.planRows.map(i => r.plan[i].record),
      inventory: f.inventoryRows.map(i => r.inventory[i].record),
      targets: targets(f),
      invalid: f.code === "CLICKS_INVALID" ? f.inventoryRows.map(i=>r.inventory[i].invalidValue) : [],

    }));
  }
  if (q.view === "plan") {
    const category = (p: Report["plan"][number]) =>
      !p.complete || (p.source.key && r.groups.get(p.source.key)?.conflict) ? "unresolved" : p.decision;
    return pageOf(r.plan.filter(p => match(category(p), p.source.original, p.target.original)), p => ({
      url: p.source.original, decision: category(p), record: p.record, target: p.target.original,
      status: p.status, origin: p.origin, issues: codes(p.issues),
      route: p.source.key && r.edges.has(p.source.key) ? routePath(p.source.key, r.edges) : null,
    }));
  }
  const inventory = r.inventory.filter(i => (q.view !== "unresolved" || i.category === "unresolved") &&
    match(i.category, i.url.original));
  if (q.sort !== "source") inventory.sort((a,b) => a.clicks === null ? (b.clicks === null ? 0 : 1)
    : b.clicks === null ? -1 : (a.clicks - b.clicks) * (q.sort === "ascending" ? 1 : -1));
  return pageOf(inventory, i => ({
    url: i.url.original, record: i.record, decision: i.category, clicks: i.clicks,
    state: i.clicksState, invalid: i.invalidValue, records: i.planRows.map(n => r.plan[n].record),
    candidates: i.candidates, issues: codes(i.issues),
  }));
}
