import { NextResponse } from 'next/server';
import { getPool } from '../../../lib/db';

export const dynamic = 'force-dynamic';

// Never send raw phone numbers to the browser. Keep only the last 4 digits.
function maskPhone(p) {
  if (!p) return null;
  const s = String(p).replace(/\D/g, '');
  if (s.length <= 4) return s;
  return '••••••' + s.slice(-4);
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const month = searchParams.get('month');
  const year = searchParams.get('year');

  // This is your original query, parameterised and capped.
  let sql = `
    SELECT tt.\`Lead_id\`       AS lead_id,
           tt.\`Ruleset_Date\`  AS ruleset_date,
           ul.phone_no          AS phone_no
    FROM analytics_reporting.\`Lead_to_form_2025_Raw_vw_tbl\` tt
    LEFT JOIN pgsql_collegedekho.users_leadprofile ul
      ON ul.id = tt.\`Lead_id\`
  `;
  const params = [];

  if (month && year) {
    sql += ' WHERE MONTH(tt.`Ruleset_Date`) = ? AND YEAR(tt.`Ruleset_Date`) = ?';
    params.push(Number(month), Number(year));
  }

  // A LIMIT keeps a single request from pulling the whole table into a
  // serverless function (memory + timeout). Raise it or paginate as needed.
  sql += ' ORDER BY tt.`Ruleset_Date` DESC LIMIT 5000';

  try {
    const [rows] = await getPool().query(sql, params);
    const data = rows.map((r) => ({
      lead_id: r.lead_id,
      ruleset_date: r.ruleset_date,
      phone_no: maskPhone(r.phone_no),
    }));
    return NextResponse.json({ rows: data, count: data.length });
  } catch (err) {
    console.error('Lead query failed:', err);
    return NextResponse.json({ error: 'Could not load leads.' }, { status: 500 });
  }
}
