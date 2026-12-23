const { UserModel } = require('../models/user');
const { Console } = require('../logger');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

async function generatePhotonJwt(user) {
  const payload = {
    stumbleId: user.stumbleId,
    deviceId: user.deviceId,
    username: user.username
  };

  const secret = process.env.Salt;
  const options = { expiresIn: '30d', issuer: 'JWTPhoton' };

  return new Promise((resolve, reject) => {
    jwt.sign(payload, secret, options, (err, token) => {
      if (err) reject(err);
      else resolve(token);
    });
  });
}

function collectTokenCandidates(req) {
  const candidates = [];
  const push = (v) => { if (typeof v === 'string' && v.length > 10) candidates.push(v); };

  const auth = req.headers.authorization;
  if (typeof auth === 'string') {
    push(auth.replace(/^Bearer\s+/i, ''));
  }
  if (req.query && typeof req.query === 'object') {
    for (const v of Object.values(req.query)) push(v);
  }
  if (req.body && typeof req.body === 'object') {
    for (const v of Object.values(req.body)) push(v);
  } else if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      if (parsed && typeof parsed === 'object') {
        for (const v of Object.values(parsed)) push(v);
      }
    } catch { }
  }
  return candidates;
}

async function VerifyPhoton(req, res, next) {
  try {
    Console.log('VerifyPhoton', 'HIT', req.method, 'query=', JSON.stringify(req.query), 'body=', JSON.stringify(req.body).slice(0, 200), 'auth=', req.headers.authorization ? 'yes' : 'no');
    const candidates = collectTokenCandidates(req);
    if (candidates.length === 0) {
      Console.warn('VerifyPhoton', 'No token received. body=', JSON.stringify(req.body).slice(0, 300), 'query=', JSON.stringify(req.query));
      return res.json({ ResultCode: -1, Message: "Authorization header missing" });
    }

    const secret = process.env.Salt;
    let decoded = null;
    for (const candidate of candidates) {
      try {
        decoded = jwt.verify(candidate, secret);
        break;
      } catch { }
    }
    if (!decoded) {
      Console.warn('VerifyPhoton', 'All token candidates failed verification. count=', candidates.length);
      return res.json({ ResultCode: -1, Message: "Invalid token" });
    }

    const user = await UserModel.findByStumbleId(decoded.stumbleId);
    if (!user) {
      return res.json({ ResultCode: -1, Message: "User not found" });
    }

    if (user.isBanned) {
      return res.json({ ResultCode: -1, Message: "User banned" });
    }

    return res.json({ ResultCode: 1, UserId: decoded.stumbleId });
  } catch (err) {
    Console.error("VerifyPhoton", "Error:", err);
    return res.status(500).json({ ResultCode: -1, Message: "Internal server error" });
  }
}

async function getAppId(req, res) {
  const appId = "ad88dc9f-330f-482d-8232-34def57c076b";
  const encryptionKey = crypto.createHash('sha256').update("Qz8gC5xK1nVZpb3AeTf6wDqMb2JLhY9R").digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', encryptionKey, iv);
  let encrypted = cipher.update(appId, 'utf8', 'base64');
  encrypted += cipher.final('base64');

  res.status(200).json({
    iv: iv.toString('base64'),
    content: encrypted
  });
}
module.exports = { generatePhotonJwt, VerifyPhoton, getAppId };
