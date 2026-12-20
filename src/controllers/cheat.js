const { database } = require('../database');
const { Console } = require('../logger');
const { CryptoUtils } = require('../utils/crypto');

class CheatController {
  static async reportCheat(req, res) {
    try {
      const { user } = req;
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({ 
          success: false, 
          message: 'Reason is required' 
        });
      }

      const cheatReport = {
        id: CryptoUtils.GenerateId(),
        deviceId: user.deviceId,
        reason: reason.trim(),
        timestamp: new Date()
      };

      await database.collections.Anticheat.insertOne(cheatReport);

      Console.log('Anticheat', `cheat report from ${user.username}: ${reason}`);

      return res.status(200).json({ 
        success: true, 
        message: 'Cheat report submitted successfully',
        reportId: cheatReport.id
      });

    } catch (err) {
      Console.error('Anticheat', 'Report error:', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  }
}
module.exports = { CheatController };
