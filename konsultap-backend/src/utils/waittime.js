const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
const CFG = {
  defaultMinutes: num(process.env.DEFAULT_CONSULT_MINUTES, 15),
  transition: num(process.env.QUEUE_TRANSITION_MINUTES, 2),
  shrink: 5,
  minRemaining: 2, overrunFraction: 0.3, minMinutes: 1, maxMinutes: 120
};

function summarize(list) {
  let a = list.map(Number).filter(Number.isFinite).map(x => Math.min(CFG.maxMinutes, Math.max(CFG.minMinutes, x))).sort((x, y) => x - y);
  if (a.length >= 10) { const cut = Math.floor(a.length * 0.1); a = a.slice(cut, a.length - cut); }
  const n = a.length;
  if (!n) return { n: 0, mean: 0, sd: 0 };
  const mean = a.reduce((s, x) => s + x, 0) / n;
  const sd = n > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1)) : 0;
  return { n, mean, sd };
}

function buildStats(rows) {
  const g = (key) => { const m = {}; rows.forEach(r => (m[r[key]] ||= []).push(r.mins)); return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, summarize(v)])); };
  return { byDoctor: g('doctor_id'), byDept: g('dept_id'), all: summarize(rows.map(r => r.mins)) };
}

function minutesFor(stats, doctorId, deptId) {
  const d = (stats && stats.byDoctor && stats.byDoctor[doctorId]) || { n: 0, mean: 0, sd: 0 };
  const dep = (stats && stats.byDept && stats.byDept[deptId]) || { n: 0, mean: 0 };
  const prior = dep.n >= 5 ? dep.mean : CFG.defaultMinutes;
  const avg = d.n ? (d.n * d.mean + CFG.shrink * prior) / (d.n + CFG.shrink) : prior;
  const sd = d.n >= 5 && d.sd > 0 ? d.sd : 0.4 * avg;
  return { avg, sd, n: d.n, basis: d.n >= 5 ? 'doctor' : dep.n >= 5 ? 'department' : 'default' };
}

function attachEstimates(rows, stats, now) {
  const byDoc = new Map();
  for (const r of rows) { if (!byDoc.has(r.doctor_id)) byDoc.set(r.doctor_id, []); byDoc.get(r.doctor_id).push(r); }
  for (const list of byDoc.values()) {
    const { avg, sd, basis } = minutesFor(stats, list[0].doctor_id, list[0].dept_id);
    list.sort((a, b) => (a.status === 'serving' ? -1 : 0) - (b.status === 'serving' ? -1 : 0) || String(a.time).localeCompare(String(b.time)) || a.queue_no - b.queue_no);
    let free = 0, varSum = 0, ahead = 0;
    for (const r of list) {
      r.avg_minutes = Math.round(avg * 10) / 10; r.estimate_basis = basis; r.est_at = now.ts;
      if (r.status === 'serving') {
        const spent = (Number(r.serving_secs) || 0) / 60;
        free = Math.max(CFG.minRemaining, spent < avg ? avg - spent : CFG.overrunFraction * avg);
        varSum = sd * sd;
        Object.assign(r, { wait_minutes: 0, wait_low: 0, wait_high: 0, ahead: 0, finish_minutes: Math.round(free) });
        continue;
      }
      const untilAppt = Math.max(0, Number(String(r.time).slice(0, 2)) * 60 + Number(String(r.time).slice(3, 5) || 0) - now.minuteOfDay);
      const start = Math.max(free, untilAppt);
      const spread = untilAppt > free ? 3 : Math.max(2, 1.28 * Math.sqrt(varSum));
      Object.assign(r, { wait_minutes: Math.round(start), wait_low: Math.max(0, Math.round(start - spread)), wait_high: Math.round(start + spread), ahead, finish_minutes: Math.round(start + avg) });
      free = start + avg + CFG.transition; varSum += sd * sd; ahead++;
    }
  }
  return rows;
}

module.exports = { CFG, summarize, buildStats, minutesFor, attachEstimates };
