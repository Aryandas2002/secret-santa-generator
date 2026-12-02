const { send } = require('./_lib');

/* Public settings the page needs before sign-in. The Google client ID is not a secret. */
module.exports = async (req, res) => {
  send(res, 200, { clientId: process.env.GOOGLE_CLIENT_ID || '' });
};
