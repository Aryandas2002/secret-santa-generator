const { FIELDS, EMAIL_RE, redis, normEmail, authenticate, isAdmin, clean, pairing, send } = require('./_lib');

/* Organiser only. GET returns the full state (including every pairing, by design).
   POST {action: saveEvent | upload | saveExclusions | draw}. */
async function state() {
  const r = redis();
  const [event, people, ex, draw, seen] = await Promise.all([r.get('ss:event'), r.get('ss:people'), r.get('ss:ex'), r.get('ss:draw'), r.hgetall('ss:seen')]);
  const P = people || {}, S = seen || {}, D = draw || null;
  return {
    event: event || {},
    people: Object.values(P).map((p) => ({ name: p.name, email: p.email, opened: !!S[p.email] })),
    strays: Object.keys(S).filter((e) => !P[e]),
    ex: ex || [],
    draw: D && D.at ? { at: D.at, n: Object.keys(D.pairs || {}).length } : null,
    pairs: D && D.pairs ? Object.entries(D.pairs).filter(([g, t]) => P[g] && P[t]).map(([g, t]) => ({ giver: P[g].name, giftee: P[t].name })) : [],
  };
}

module.exports = async (req, res) => {
  const user = await authenticate(req);
  if (!user) return send(res, 401, { error: 'auth' });
  if (!isAdmin(user)) return send(res, 403, { error: 'Only the organiser can do this.' });
  const r = redis();
  if (req.method === 'GET') return send(res, 200, await state());
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

  const b = req.body || {};
  const people = (await r.get('ss:people')) || {};

  if (b.action === 'saveEvent') {
    const e = b.event || {};
    await r.set('ss:event', { ev: clean(e.ev, 120), dt: /^\d{4}-\d{2}-\d{2}$/.test(e.dt || '') ? e.dt : '', bud: clean(e.bud, 40), org: clean(e.org, 120), msg: clean(e.msg, 600) });
  } else if (b.action === 'upload') {
    const rows = Array.isArray(b.people) ? b.people.slice(0, 500) : [];
    const next = {};
    let skipped = 0;
    for (const row of rows) {
      const p = {};
      FIELDS.forEach((k) => { p[k] = clean(row && row[k], 600); });
      p.email = normEmail(p.email);
      if (!p.name || !EMAIL_RE.test(p.email)) { skipped++; continue; }
      next[p.email] = p;
    }
    if (!Object.keys(next).length) return send(res, 400, { error: 'No valid rows found (each needs a name and an email).' });
    await r.set('ss:people', next);
    const ex = ((await r.get('ss:ex')) || []).filter((e) => next[e[0]] && next[e[1]]);
    await r.set('ss:ex', ex);
    return send(res, 200, Object.assign(await state(), { imported: Object.keys(next).length, skipped }));
  } else if (b.action === 'saveExclusions') {
    const ex = (Array.isArray(b.ex) ? b.ex : []).map((e) => [normEmail(e && e[0]), normEmail(e && e[1])]).filter((e) => e[0] !== e[1] && people[e[0]] && people[e[1]]);
    await r.set('ss:ex', ex);
  } else if (b.action === 'draw') {
    const ids = Object.keys(people);
    if (ids.length < 3) return send(res, 400, { error: 'Upload a CSV with at least 3 people first.' });
    const ex = (await r.get('ss:ex')) || [];
    const excluded = (a, c) => ex.some((e) => (e[0] === a && e[1] === c) || (e[0] === c && e[1] === a));
    const perm = pairing(ids, excluded);
    if (!perm) return send(res, 400, { error: 'No valid draw works with these exclusions. Remove an exclusion or add more people.' });
    const pairs = {};
    ids.forEach((id, i) => { pairs[id] = ids[perm[i]]; });
    await r.set('ss:draw', { pairs, at: Date.now() });
  } else {
    return send(res, 400, { error: 'Unknown action' });
  }
  send(res, 200, await state());
};
