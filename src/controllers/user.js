const { database } = require('../database');
const { UserModel } = require('../models/user');
const { generatePhotonJwt } = require('../services/photon');
const { Console } = require('../logger');
const { CryptoUtils } = require('../utils/crypto');
const { SharedData } = require('../data/shared');

const PHOTON_STATIC_TOKEN = "guntBLFQHBxBEmMzhdVRxTbUscCtlgwsxNbfET5LSpOzG3ArvfIZUnb5IAHHEQCcKZbvlH9iVcsqJY2eQVoG6IYvauuFbGXEHsDW7jQGEoUGc0XJBEKrw3QirnSvI5bY";

class UserController {
  static loginAttempts = new Map();
  static bannedIPs = new Map();
  static bannedDevices = new Map();


static async login(req, res) {
    try {
      const { DeviceId, StumbleId, Version } = req.body;
      if (!DeviceId) return res.status(400).json({ error: 'deviceid required' });

      const clientIp = req.header["x-real-ip"];
      
      if (UserController.bannedIPs.has(clientIp)) {
        const banInfo = UserController.bannedIPs.get(clientIp);
        if (Date.now() < banInfo.until) {
          return res.status(429).json({ error: 'a' });
        }
        UserController.bannedIPs.delete(clientIp);
      }

      if (UserController.bannedDevices.has(DeviceId)) {
        const banInfo = UserController.bannedDevices.get(DeviceId);
        if (Date.now() < banInfo.until) {
          return res.status(429).json({ error: 'a' });
        }
        UserController.bannedDevices.delete(DeviceId);
      }

      let user = await UserModel.findByStumbleId(StumbleId);
      if (!user) user = await UserModel.findByDeviceId(DeviceId);

      if (!user) {
        const now = Date.now();
        const attempts = UserController.loginAttempts.get(clientIp) || { count: 0, lastAttempt: now, deviceAttempts: {} };
        
        if (now - attempts.lastAttempt > 60000) {
          attempts.count = 0;
          attempts.deviceAttempts = {};
        }
        
        attempts.count++;
        attempts.lastAttempt = now;
        
        if (!attempts.deviceAttempts[DeviceId]) {
          attempts.deviceAttempts[DeviceId] = 1;
        } else {
          attempts.deviceAttempts[DeviceId]++;
        }
        
        UserController.loginAttempts.set(clientIp, attempts);
        
        if (attempts.count > 5 || attempts.deviceAttempts[DeviceId] > 3) {
          UserController.bannedIPs.set(clientIp, {
            until: now + 15 * 60 * 1000,
            bannedAt: now
          });
          
          UserController.bannedDevices.set(DeviceId, {
            until: now + 15 * 60 * 1000,
            bannedAt: now
          });
          
          return res.status(429).json({ error: 'a' });
        }
        
        user = await UserModel.create(req.ip, DeviceId, { Version });
      } else {
        if (user.isBanned) return res.status(403).json("BANNED");
        
        UserController.loginAttempts.delete(clientIp);
        
        user = await UserModel.update(user.stumbleId, {
          lastLogin: new Date(),
          version: Version
        });
      }

      const token = CryptoUtils.SessionToken();
      const photonJwt = PHOTON_STATIC_TOKEN;

      user = await UserModel.update(user.stumbleId, { token, photonJwt });

const featureFlags = [
        'ActionEmotes',
        'ActionEmotesCustomPartyVisibility',
        'AssignInitialPhotonRegionBasedOnPing',
        'AutomatedShardSources',
        'AvailableCosmetics',
        'BattlePassActivationButton',
        'BattlePassOffer',
        'BattlePassPremiumPopupImprovement',
        'BattlePassSkipButtonOnSections',
        'BattlePassTheme',
        'BattlePassV2',
        'Consensus',
        'ConsoleFreeSpin',
        'CreatorCodes',
        'CreatorsQR',
        'CustomizeEmotesOnCustomPartyLobby',
        'CustomParty',
        'DeltaSharedConfig',
        'DiscoverabilityEvents',
        'DynamicContainer',
        'EndOfMatchRewardedVideo',
        'Events',
        'FriendsList',
        'GameplayAds',
        'GamePlayInGameNotifications',
        'GlobalLTCMetaEvent',
        'GraphicsQualitySettings',
        'HelpshiftConversation',
        'InAppMessageGifting',
        'LateJoinResyncSystem',
        'Leaderboards',
        'LocalNotifications',
        'LootBoxes',
        'MainMenuRevamp',
        'MatchmakingFilter',
        'MemoryFixesSections',
        'MergeParties',
        'NewMatchmaking',
        'Offerwall',
        'OldPurchaserImplementation',
        'OneStopShop',
        'OneStopShop3dAnimations',
        'OneStopShop3dSkins',
        'OneStopShop3dTaunts',
        'PluginFactory',
        'ProjectVerano',
        'Pusher',
        'QuantumSystemManagement',
        'RemoteLocalizations',
        'RoomManagement',
        'RoomManagementConsole',
        'ScopelyAccount',
        'ScopelyAccountApple',
        'IPL_056_Dancefloor',
        'SequentialOffers',
        'Shards',
        'ShardsDuplicateBank',
        'ShopOfferCentering',
        'ShopOfferPurchaseLimitIndicator',
        'SimulationGamePayload',
        'SpecialEmoteFilter',
        'StartupNewFlow',
        'StaticBundles',
        'SteamInventory',
        'TransferAppleIdAuthorization',
        'UsePhotonTicketsEvents',
        'UsePhotonTicketsTournamentsX',
        'UserConfiguration',
        'UserGeneratedContent',
        'UserTimeRecords',
        'WebGLRealMoneyOffers',
        'WorkshopCustomThumbnails',
        'XpRoad',
        'TournamentsX',
        'TournamentsXMeta'
      ]
      Console.log("Login", "User Logged: " + user.username);
      return res.status(200).json({
        User: user,
        PhotonJwt: photonJwt,
        featureFlags: featureFlags
      });

    } catch (err) {
      Console.error('Login', 'Error:', err);
      return res.status(500).json({ error: 'internal server error' });
    }
  }

  static async getConfig(req, res) {
    try {
      const config = {
        _SharedVersion: 2,
        Versions: {
          AndroidLastVersionAvailable: 0.59
        },
        BattlePassRotation: SharedData.BattlePassRotation || [],
        BattlePassesV3: SharedData.BattlePasses || [],
        RoundLevels_v2: SharedData.RoundLevels_v2 || [],
        Skins_v4: SharedData.Skins_v4 || [],
        MissionObjectives: SharedData.MissionObjectives || [],
        PurchasableItems: SharedData.PurchasableItems || [],
        GameEvents: SharedData.GameEvents || [],
        Animations: SharedData.Animations || [],
        Animations_v2: SharedData.Animations_v2 || [],
        AdSettings: SharedData.AdSettings || {},
        AnalyticsSettings: SharedData.AnalyticsSettings || {},
        BackendUrl: SharedData.BackendUrl || "",
        BattlePass: SharedData.BattlePass || {},
        ActionEmotes: SharedData.ActionEmotes || {},
        RankedPlaySettings: SharedData.RankedPlaySettings || {}
      };

      res.json(config);
    } catch (err) {
      Console.error('Config', 'Error:', err);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
   
    static async updateUsername(req, res) {
  try {
    const { Username } = req.body;
    const { user } = req;

    if (!Username || Username.length < 3 || Username.length > 12) {
      return res.status(401).json({ message: 'so pode ter de 3 a 12 carater' });
    }

    if (/[<>{}\[\]()"'\`~#$%^&*=+\\\/|:;,?!]/.test(Username)) {
      return res.status(403).json({ message: 'caracteres invalidos' });
    }

    const existingUser = await database.getUserByQuery({ username: Username });
    if (existingUser) {
      return res.status(409).json({ message: 'Username already taken' });
    }

    const tagItems = user.inventory
      ? user.inventory.filter(i => i.itemType === "TAG" && typeof i.item === "string")
      : [];

    const tagsToAdd = tagItems.map(t => {
      let tag = t.item.replace(/^tag_/, '');
      if (t.amount > 1) tag += `+${t.amount}`;
      return tag;
    });

    let finalUsername = Username;

    if (tagsToAdd.length > 0) {
      finalUsername += " " + tagsToAdd.join(" ");
    }

    const oldNames = Array.isArray(user.oldNames) ? user.oldNames : [];
    oldNames.push({
      name: user.username,
      changedAt: new Date()
    });

    const updates = {
      username: finalUsername,
      "userProfile.userName": finalUsername,
      oldNames: oldNames
    };

    const updatedUser = await UserModel.update(user.stumbleId, updates);
    await UserModel.removeBalance(user.deviceId, "gems", 100);

    console.log(`${user.username} changed username to ${finalUsername}`);

    res.status(200).json({ User: updatedUser });

  } catch (err) {
    console.error("error updating username:", err);
    res.status(500).json({ message: "internal server error" });
  }
}




  static async getSettings(req, res) {
    try {
        const settings = {
            friendIsOnlinePush: true,
            invitedToPartyPush: true,
            partyInviteToastNotification: true,
            partyInviteInGameToastNotification: true
        };
        
        res.json(settings);
    } catch (err) {
        Console.error('Settings', 'Error:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
}

  static async getProfile(req, res) {
    try {
      const { userID } = req.body;
      let user = null;

      if (userID) {
        user = await UserModel.findById(userID);
      }

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({ 
        User: user.userProfile
      });
    } catch (err) {
      Console.error('Profile', 'Get error:', err);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async addSkin(req, res) {
    try {
      const { user } = req;
      const { skinId } = req.body;

     console.log("skin", req.body);

      if (!skinId) {
        return res.status(400).json({ message: 'skinId is required' });
      }

      await UserModel.addSkin(user.stumbleId, skinId);
      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      res.json({ User: updatedUser });
    } catch (err) {
      Console.error('Cosmetics', 'Add skin error:', err);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async setEquippedCosmetic(req, res) {
    try {
        const { user } = req;
        const { Category, ItemId } = req.body;

        if (!Category || !ItemId) {
            return res.status(400).json({ message: 'falta algo' });
        }

        const updates = {
            equippedCosmetics: {
                ...user.equippedCosmetics,
                [Category]: ItemId
            }
        };

        if (Category === 'Skin') {
            updates['userProfile.skin'] = ItemId;
        }

        const updatedUser = await database.updateUser({ stumbleId: user.stumbleId }, updates);
        res.json({ User: updatedUser });
    } catch (err) {
        Console.error('Cosmetics', 'erro ao setar cosméticos:', err);
        res.status(500).json({ message: 'erro' });
    }
}
   
   
 static async getHighscore(req, res, next) {
  try {
    const { type } = req.params;
    const { start = 0, count = 100, country = 'global' } = req.query;

    const startNum = parseInt(start, 10);
    const countNum = parseInt(count, 10);

    if (!type) {
      return res.status(400).json({ error: "O tipo é necessário" });
    }

    if (isNaN(startNum) || isNaN(countNum)) {
      return res.status(400).json({ error: "Os parâmetros start e count devem ser números" });
    }

    const result = await UserModel.GetHighscore(type, country, startNum, countNum);

    res.json(result);
  } catch (err) {
    next(err);
  }
   }

  static async updateCosmetics(req, res) {
    try {
      const { user } = req;
      const { 
        skin, color, animation, footsteps, 
        emote1, emote2, emote3, emote4,
        actionEmote1, actionEmote2, actionEmote3, actionEmote4 
      } = req.body;

      const updates = {
        equippedCosmetics: {
          skin: skin || user.equippedCosmetics.skin,
          color: color || user.equippedCosmetics.color,
          animation: animation || user.equippedCosmetics.animation,
          footsteps: footsteps || user.equippedCosmetics.footsteps,
          emote1: emote1 || user.equippedCosmetics.emote1,
          emote2: emote2 || user.equippedCosmetics.emote2,
          emote3: emote3 || user.equippedCosmetics.emote3,
          emote4: emote4 || user.equippedCosmetics.emote4,
          actionEmote1: actionEmote1 || user.equippedCosmetics.actionEmote1,
          actionEmote2: actionEmote2 || user.equippedCosmetics.actionEmote2,
          actionEmote3: actionEmote3 || user.equippedCosmetics.actionEmote3,
          actionEmote4: actionEmote4 || user.equippedCosmetics.actionEmote4
        }
      };

      const updatedUser = await UserModel.update(user.stumbleId, updates);
      res.json({ User: updatedUser });
    } catch (err) {
      Console.error('Cosmetics', 'Update error:', err);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async deleteAccount(req, res) {
    try {
      const { user } = req;
      const newUsername = `#${CryptoUtils.GenCaracters(11)}`;
      
      await UserModel.update(user.deviceId, { username: newUsername });
      await database.collections.Users.deleteOne({ deviceId: user.deviceId });
      
      res.json({ message: 'tchauuuuuuu brigado' });
    } catch (err) {
      Console.error('Account', 'Delete error:', err);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async linkPlatform(req, res) {
    try {
      const { platform, platformId } = req.body;
      const { user } = req;
      
      const validPlatforms = ['google', 'apple', 'facebook', 'scopely'];
      if (!validPlatforms.includes(platform)) {
        return res.status(400).json({ message: 'Invalid platform' });
      }

      const platformIdMD5 = CryptoUtils.Hash('md5', platformId || `${platform}-${user.username}-${process.env.Salt}`);
      const updateField = `${platform}Id`;

      const updatedUser = await UserModel.update(user.deviceId, { [updateField]: platformIdMD5 });
      res.json({ User: updatedUser, message: `Successfully linked ${platform} account` });
    } catch (err) {
      Console.error('Platform', 'Link error:', err);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async unlinkPlatform(req, res) {
    try {
      const { platform } = req.body;
      const { user } = req;
      
      const validPlatforms = ['google', 'apple', 'facebook', 'scopely'];
      if (!validPlatforms.includes(platform)) {
        return res.status(400).json({ message: 'Invalid platform' });
      }

      const updateField = `${platform}Id`;
      const updatedUser = await UserModel.update(user.deviceId, { [updateField]: '' });
      
      res.json({ User: updatedUser, message: `Successfully unlinked ${platform} account` });
    } catch (err) {
      Console.error('Platform', 'Unlink error:', err);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}
module.exports = { UserController };
