const { UserModel } = require('../models/user');
const { Console } = require('../logger');
const { CryptoUtils } = require('../utils/crypto');

  async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    req.user = null;

    if (req.path == "/user/login" || req.path == "/user/config" || req.path == "/photon/get" || req.path == "/photon/auth") {
      return next();
    }
   
     if (!authHeader)
    {
      return res.status(401).json("online");
    } 
 
    let authData = {};
    try {
      authData = JSON.parse(authHeader);
      if (authData && authData.Encrypted) {
        const decrypted = CryptoUtils.Decrypt(authData.Encrypted);
        authData = JSON.parse(decrypted);
      }
    } catch (e) { 
      try {
        const decrypted = CryptoUtils.Decrypt(authHeader);
        authData = JSON.parse(decrypted);
      } catch (err) {
        Console.error("Auth", "Error parsing authorization header:", e);
        return next();
      }
    }

    const deviceId = authData.DeviceId || "";
    const stumbleId = authData.StumbleId || "";
    const token = authData.Token || "";
    const hash = authData.Hash || "";
    const username = authData.Username || "";
    const id = authData.Id || "";


    const expectedHash = CryptoUtils.CreateRegularHash(
      username,
      id,
      deviceId,
      token,
      stumbleId,
      req.path,
      JSON.stringify(req.body)
    );

     /* if (hash !== expectedHash) {
      console.log("hash errada hahaha q otaro " + expectedHash);
      return res.status(401).json("UNAUTHORIZED");
     } */

    let user = stumbleId 
      ? await UserModel.findByStumbleId(stumbleId)
      : await UserModel.findByDeviceId(deviceId);

     if (!user) {
      Console.log("Auth", `User not found: DeviceId=${deviceId}, StumbleId=${stumbleId}`);
      Console.log("Auth", `User not found: ${expectedHash}`);
      return res.status(404).json("usuario nao encontrado");
    }

    if (user.isBanned)
    {
        return res.status(403).json("BANNED");
    }

    req.user = user;

    Console.log("Auth", `Authenticated user: ${user.username}`);
    next();
  } catch (err) {
    Console.error("Auth", "Error:", err);
    res.status(401).json("UNAUTHORIZED");
  }
}
module.exports = { authenticate };
