'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const ACCENT = '#4338ca';
const INK = '#1f2430';
const MUTED = '#6b7280';
const LINE = '#e5e7eb';

const MONTHS = [
  '', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function Page() {
  const now = new Date();
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams();
    if (month && year) {
      qs.set('month', month);
      qs.set('year', year);
    }
    fetch(`/api/leads?${qs.toString()}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((d) => setRows(d.rows || []))
      .catch(() => setError('Could not load leads. Check the database connection and try again.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); /* initial load */ }, []); // eslint-disable-line

  const byDay = useMemo(() => {
    const m = new Map();
    for (const r of rows) {
      const d = (r.ruleset_date ? String(r.ruleset_date) : '').slice(0, 10);
      if (!d) continue;
      m.set(d, (m.get(d) || 0) + 1);
    }
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, leads]) => ({ date, leads }));
  }, [rows]);

  const years = [];
  for (let y = now.getFullYear(); y >= now.getFullYear() - 4; y--) years.push(y);

  return (
    <main style={S.page}>
      <header style={S.header}>
        <div>
          <div style={S.eyebrow}>LEAD TO FORM</div>
          <h1 style={S.title}>Leads by ruleset date</h1>
        </div>
        <div style={S.countBox}>
          <div style={S.countNum}>{loading ? '—' : rows.length.toLocaleString()}</div>
          <div style={S.countLabel}>leads shown</div>
        </div>
      </header>

      <section style={S.controls}>
        <label style={S.field}>
          <span style={S.fieldLabel}>Month</span>
          <select value={month} onChange={(e) => setMonth(e.target.value)} style={S.select}>
            <option value="">All</option>
            {MONTHS.map((m, i) => i > 0 && <option key={i} value={i}>{m}</option>)}
          </select>
        </label>
        <label style={S.field}>
          <span style={S.fieldLabel}>Year</span>
          <select value={year} onChange={(e) => setYear(e.target.value)} style={S.select}>
            <option value="">All</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
        <button onClick={load} style={S.button} disabled={loading}>
          {loading ? 'Loading…' : 'Apply'}
        </button>
      </section>

      {error && <div style={S.error}>{error}</div>}

      <section style={S.card}>
        <div style={S.cardTitle}>Leads over time</div>
        {loading ? (
          <div style={S.placeholder}>Loading chart…</div>
        ) : byDay.length === 0 ? (
          <div style={S.placeholder}>No leads for this selection.</div>
        ) : (
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={byDay} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid stroke={LINE} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: MUTED }} tickLine={false} axisLine={{ stroke: LINE }} minTickGap={24} />
                <YAxis tick={{ fontSize: 11, fill: MUTED }} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 12 }} />
                <Line type="monotone" dataKey="leads" stroke={ACCENT} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section style={S.card}>
        <div style={S.cardTitle}>Leads</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Lead ID</th>
                <th style={S.th}>Ruleset date</th>
                <th style={S.th}>Phone (masked)</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td style={S.tdEmpty} colSpan={3}>Loading…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td style={S.tdEmpty} colSpan={3}>No rows.</td></tr>
              ) : (
                rows.slice(0, 500).map((r, i) => (
                  <tr key={`${r.lead_id}-${i}`} style={{ background: i % 2 ? '#fafafa' : '#fff' }}>
                    <td style={S.td}>{r.lead_id}</td>
                    <td style={S.td}>{r.ruleset_date ? String(r.ruleset_date).slice(0, 10) : '—'}</td>
                    <td style={{ ...S.td, fontVariantNumeric: 'tabular-nums' }}>{r.phone_no || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {rows.length > 500 && (
          <div style={S.tableNote}>Showing first 500 of {rows.length.toLocaleString()} rows.</div>
        )}
      </section>
    </main>
  );
}

const S = {
  page: { maxWidth: 1000, margin: '0 auto', padding: '32px 20px 64px', fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif', color: INK },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 24 },
  eyebrow: { fontSize: 11, letterSpacing: '0.12em', color: MUTED, fontWeight: 600 },
  title: { fontSize: 26, margin: '4px 0 0', fontWeight: 700 },
  countBox: { textAlign: 'right' },
  countNum: { fontSize: 28, fontWeight: 700, color: ACCENT, lineHeight: 1 },
  countLabel: { fontSize: 12, color: MUTED, marginTop: 2 },
  controls: { display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 20, flexWrap: 'wrap' },
  field: { display: 'flex', flexDirection: 'column', gap: 4 },
  fieldLabel: { fontSize: 12, color: MUTED },
  select: { padding: '8px 10px', borderRadius: 8, border: `1px solid ${LINE}`, background: '#fff', fontSize: 14, minWidth: 120 },
  button: { padding: '9px 18px', borderRadius: 8, border: 'none', background: ACCENT, color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  error: { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', padding: '12px 14px', borderRadius: 8, fontSize: 14, marginBottom: 20 },
  card: { background: '#fff', border: `1px solid ${LINE}`, borderRadius: 12, padding: 20, marginBottom: 20 },
  cardTitle: { fontSize: 14, fontWeight: 600, marginBottom: 14 },
  placeholder: { height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: MUTED, fontSize: 14 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { textAlign: 'left', padding: '10px 12px', borderBottom: `2px solid ${LINE}`, color: MUTED, fontWeight: 600, whiteSpace: 'nowrap' },
  td: { padding: '9px 12px', borderBottom: `1px solid ${LINE}`, whiteSpace: 'nowrap' },
  tdEmpty: { padding: '24px 12px', textAlign: 'center', color: MUTED },
  tableNote: { fontSize: 12, color: MUTED, marginTop: 12 },
};
