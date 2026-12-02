const { redis, authenticate, isAdmin, strip, send } = require('./_lib');

/* What the signed-in person may see: their own status and, once drawn, their own match only.
   Nothing about anyone else is ever returned from here. */
module.exports = async (req, res) => {
  const user = await authenticate(req);
  if (!user) return send(res, 401, { error: 'auth' });
  const r = redis();
  const [event, people, draw] = await Promise.all([r.get('ss:event'), r.get('ss:people'), r.get('ss:draw')]);
  await r.hset('ss:seen', { [user.email]: Date.now() });
  const P = people || {};
  const giftee = draw && draw.pairs ? draw.pairs[user.email] : null;
  send(res, 200, {
    email: user.email,
    name: user.name,
    isAdmin: isAdmin(user),
    event: event || {},
    inCsv: !!P[user.email],
    drawn: !!(draw && draw.at),
    match: giftee ? strip(P[giftee]) : null,
  });
};
