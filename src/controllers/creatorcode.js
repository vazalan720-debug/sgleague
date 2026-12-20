const { UserModel } = require('../models/user');
const { Console } = require('../logger');

class CreatorCodeController {
  static creatorCodes = [
    { creatorCode: "911", creatorName: "911", reward: 1000 },
    { creatorCode: "911x", creatorName: "911x", reward: 1000 },
  ];

  static async support(req, res) {
    try {
      const { Code } = req.body;
      const { user } = req;

      if (!Code) {
        Console.error('CreatorCode', 'Missing Code in request body');
        return res.status(400).json({ message: 'code e obrigatorio' });
      }

      const creator = CreatorCodeController.creatorCodes.find(c => c.creatorCode === Code);
      if (!creator) {
        Console.error('CreatorCode', 'Invalid creator code:', Code);
        return res.status(404).json({ message: 'creator code invalido' });
      }

      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + 7);

      const foundUser = await UserModel.findByStumbleId(user.stumbleId);
      if (!foundUser) {
        Console.error('CreatorCode', 'User not found for stumbleId:', user.stumbleId);
        return res.status(404).json({ message: 'usuario nao encontrado' });
      }

      await UserModel.update(user.stumbleId, {
        "userProfile.creatorCode.code": Code,
        "userProfile.creatorCode.expirationDate": expirationDate,
      });

      res.json({ code: Code, expirationDate, reward: creator.reward });
    } catch (err) {
      Console.error('CreatorCode', 'Error:', err);
      res.status(500).json({ message: 'erro interno' });
    }
  }

  static async stopSupport(req, res) {
    try {
      const { user } = req;

      const foundUser = await UserModel.findByStumbleId(user.stumbleId);
      if (!foundUser) {
        Console.error('CreatorCode', 'User not found for stumbleId:', user.stumbleId);
        return res.status(404).json({ message: 'usuario nao encontrado' });
      }

      await UserModel.update(user.stumbleId, {
        "userProfile.creatorCode.code": "NOSUPORT"
      });

      res.json({ code: "" });
    } catch {
      res.status(500).json({ message: 'erro interno' });
    }
  }

  static async getCreator(req, res) {
    try {
      const { user } = req;

      const foundUser = await UserModel.findByStumbleId(user.stumbleId);
      if (!foundUser || !foundUser.userProfile || !foundUser.userProfile.creatorCode || foundUser.userProfile.creatorCode.code === "NOSUPORT") {
        Console.error('CreatorCode', 'No creator code found for user:', user.stumbleId);
        return res.status(404).json({ message: 'nenhum creator code encontrado' });
      }

      const { code, expirationDate } = foundUser.userProfile.creatorCode;
      res.json({ code, expirationDate });
    } catch {
      res.status(500).json({ message: 'erro interno' });
    }
  }
}
module.exports = { CreatorCodeController };
