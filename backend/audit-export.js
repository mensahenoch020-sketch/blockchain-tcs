import { once } from 'node:events';
import { db } from './db.js';

function cell(value) {
  const text = value == null ? '' : String(value);
  const safe = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export async function exportActivity(req, res) {
  const controller = new AbortController();
  res.once('close', () => controller.abort());
  const filter = req.query.filter;
  const verification = filter === 'verification' ? true : filter === 'staff' ? false : null;
  let cursor = null;
  const read = () => db.query(
    `SELECT a.id,a.created_at,a.action,u.email AS actor,a.subject,a.detail
     FROM activity_logs a LEFT JOIN users u ON u.id=a.actor_id
     WHERE ($1::bigint IS NULL OR a.id < $1)
       AND ($2::boolean IS NULL OR (a.action='certificate.verified')=$2)
     ORDER BY a.id DESC LIMIT 500`, [cursor, verification]);
  try {
    let page = await read();
    res.attachment('credential-activity.csv').type('text/csv');
    res.write('ID,Time (UTC),Event,Actor,Record,Detail\r\n');
    while (!controller.signal.aborted && page.rows.length) {
      const chunk = page.rows.map(row => [row.id, row.created_at.toISOString(), row.action,
        row.actor || 'Public verifier', row.subject, row.detail].map(cell).join(',')).join('\r\n') + '\r\n';
      if (!res.write(chunk)) await once(res, 'drain', { signal: controller.signal });
      if (page.rows.length < 500) break;
      cursor = page.rows.at(-1).id;
      page = await read();
    }
    res.end();
  } catch (error) {
    if (!controller.signal.aborted) throw error;
  }
}
