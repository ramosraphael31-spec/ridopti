export function Card({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl border border-asphalt-800 bg-asphalt-900 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold uppercase">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="text-xs uppercase text-asphalt-400">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-2 py-2 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-asphalt-800">{children}</tbody>
      </table>
    </div>
  );
}

export function Badge({ tone, children }: { tone: "ok" | "warn" | "bad" | "muted"; children: React.ReactNode }) {
  const cls = {
    ok: "bg-ok/15 text-ok",
    warn: "bg-warn/15 text-warn",
    bad: "bg-red-500/15 text-red-400",
    muted: "bg-asphalt-800 text-asphalt-300",
  }[tone];
  return <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

export const btn = "rounded-lg border border-asphalt-600 px-2.5 py-1 text-xs font-semibold hover:border-asphalt-100";
export const btnPrimary = "rounded-lg bg-asphalt-100 px-2.5 py-1 text-xs font-semibold text-asphalt-950 hover:bg-asphalt-300";

export function fmtDate(d: string | Date | null) {
  if (!d) return "—";
  return new Date(d).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}
