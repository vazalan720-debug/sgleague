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

async function VerifyPhoton(req, res, next) {
  try {
    const token = req.headers.authorization || req.query.token || (req.body && req.body.token);
    if (!token) {
      return res.json({ ResultCode: -1, Message: "Authorization header missing" });
    }

    const secret = process.env.Salt;
    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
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
