const { database } = require('../database');
const { UserModel } = require('../models/user');
const { Console } = require('../logger');
const { SharedData } = require('../data/shared');
const zlib = require('zlib');

class EconomyController {
  static async purchase(req, res) {
    try {
      const { user } = req;
      const itemId = req.params.item;

      Console.log('Economy', `purchase start: user=${user.stumbleId} item=${itemId}`);

      const item = SharedData.PurchasableItems.find(i => i.Name === itemId);
      if (!item) {
        Console.error('Economy', `purchase item not found: ${itemId}`);
        return res.status(404).json({ error: 'ITEM_NOT_FOUND' });
      }

      const price = (item.prices && item.prices[0]) || (item.Prices && item.Prices[0]) || null;
      if (!price) {
        Console.error('Economy', `purchase invalid price for item=${itemId}`);
        return res.status(400).json({ error: 'INVALID_PRICE' });
      }

      const currency = price.currency || price.Currency;
      const amount = price.amount || price.Amount || 0;

      if (currency && currency !== 'iap') {
        const balance = UserModel.getBalanceAmount(user, currency);
        Console.log('Economy', `purchase price: currency=${currency} amount=${amount} balance=${balance}`);
        if (balance < amount) return res.status(402).json({ error: 'INSUFFICIENT_FUNDS' });
        await UserModel.removeBalance(user.deviceId, currency, amount);
      } else {
        Console.log('Economy', `purchase via IAP or free: currency=${currency} amount=${amount}`);
      }

      const rewards = [];
      const itemRewards = item.rewards || item.Rewards || [];
      for (const reward of itemRewards) {
        const type = (reward.type || reward.Type || '').toUpperCase();
        const typeInfo = reward.typeInfo || reward.CosmeticId || reward.CurrencyType || reward.CosmeticType || '';
        const rewardAmount = reward.amount || reward.Amount || reward.min || 1;

        if (type === 'CURRENCY') {
          await UserModel.addBalance(user.deviceId, typeInfo, rewardAmount);
          rewards.push({ type: 'CURRENCY', typeInfo, amount: rewardAmount });
        } else if (type === 'SKIN') {
          await UserModel.addSkin(user.stumbleId, typeInfo);
          rewards.push({ type: 'SKIN', typeInfo });
        } else if (type === 'ACTION_EMOTE') {
          await database.addToUserArray({ stumbleId: user.stumbleId }, 'actionEmotes', typeInfo);
          rewards.push({ type: 'ACTION_EMOTE', typeInfo });
        } else if (type === 'EMOTE') {
          await database.addToUserArray({ stumbleId: user.stumbleId }, 'emotes', typeInfo);
          rewards.push({ type: 'EMOTE', typeInfo });
        } else if (type === 'COSMETIC') {
          await UserModel.addSkin(user.stumbleId, typeInfo);
          rewards.push({ type: 'COSMETIC', typeInfo });
        }
      }
    
      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);

      
      const featureFlagsWorking = [
        'age-request',
        'Consensus',
        'CustomParty',
        'EndOfMatchRewardedVideo',
        'GamePlayInGameNotifications',
        'HelpshiftConversation',
        'LocalNotifications',
        'MatchmakingFilter',
        'NewMatchmaking',
        'Pusher',
        'TournamentsX',
        'TournamentsXMeta',
        'QuantumSystemManagement',
        'RemoteLocalizations',
        'RoomManagementConsole',
        'TransferAppleIdAuthorization'
      ];

      const response = {
        FeatureFlags: featureFlagsWorking,
        PhotonJwt: "",
        TermsOfServiceAccepted: true,
        Timestamp: new Date().toISOString(),
        User: updatedUser
      }
     
      Console.log('Economy', `purchase done: user=${user.stumbleId} rewards=${JSON.stringify(rewards)}`);
      res.json({ User: updatedUser });
    } catch (err) {
      Console.error('Economy', 'Purchase error:', err);
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
    }
  }

  static async purchaseGasha(req, res) {
    try {
      const { user } = req;
      const { itemId } = req.params;
      const countParam = parseInt(req.params.count);
      const drawCount = isNaN(countParam) ? 1 : Math.max(1, countParam);
      Console.log('Economy', `purchaseGasha start: user=${user.stumbleId} itemId=${itemId} count=${drawCount}`);
      const hadSkins = new Set((user.skins || []));
      const rewards = [];
      const allSkins = SharedData.Skins_v4 || [];

      const gems = UserModel.getBalanceAmount(user, 'gems');
      const totalCost = 50 * drawCount;
      if (gems < totalCost) return res.status(402).json({ error: 'NOT_ENOUGH_GEMS' });

      await UserModel.removeBalance(user.deviceId, 'gems', totalCost);

      const gachaDef = (SharedData.Gachas || []).find(g => g.PurchasableItem === itemId || g.Id === itemId);
      const rotationList = gachaDef?.RotationItemList || [];
      if (rotationList.length === 0) {
        Console.warn('Economy', `purchaseGasha missing rotation list for itemId=${itemId}, falling back to Skins_v4`);
        if (allSkins.length === 0) return res.status(500).json({ error: 'NO_SKINS_AVAILABLE' });
        // Fallback: use any skin ids
        for (let i = 0; i < drawCount; i++) {
          const randomIndex = Math.floor(Math.random() * allSkins.length);
          const selectedSkin = allSkins[randomIndex];
          const skinId = selectedSkin.SkinID;
          let duplicateCurrency = null;
          let duplicateCurrencyAmount = 0;
          if (hadSkins.has(skinId)) {
            duplicateCurrency = 'dust';
            duplicateCurrencyAmount = 5;
          } else {
            await UserModel.addSkin(user.stumbleId, skinId);
            hadSkins.add(skinId);
          }
          await database.collections.Users.updateOne(
            { stumbleId: user.stumbleId },
            { $push: { Rewards: {
              Amount: 1,
              DuplicateCurrency: duplicateCurrency,
              DuplicateCurrencyAmount: duplicateCurrencyAmount,
              NestedRewards: [],
              Type: 'SKIN',
              TypeInfo: skinId
            } } }
          );
          rewards.push({ type: 'Cosmetic', cosmeticId: skinId });
        }
      } else {
        for (let i = 0; i < drawCount; i++) {
          const randomIndex = Math.floor(Math.random() * rotationList.length);
          const skinId = rotationList[randomIndex];
          let duplicateCurrency = null;
          let duplicateCurrencyAmount = 0;
          if (hadSkins.has(skinId)) {
            duplicateCurrency = 'dust';
            duplicateCurrencyAmount = 5;
          } else {
            await UserModel.addSkin(user.stumbleId, skinId);
            hadSkins.add(skinId);
          }
          await database.collections.Users.updateOne(
            { stumbleId: user.stumbleId },
            { $push: { Rewards: {
              Amount: 1,
              DuplicateCurrency: duplicateCurrency,
              DuplicateCurrencyAmount: duplicateCurrencyAmount,
              NestedRewards: [],
              Type: 'SKIN',
              TypeInfo: skinId
            } } }
          );
          rewards.push({ type: 'Cosmetic', cosmeticId: skinId });
        }
      }

      for (let i = 0; i < drawCount; i++) {
        const randomIndex = Math.floor(Math.random() * allSkins.length);
        const selectedSkin = allSkins[randomIndex];
        const skinId = selectedSkin.SkinID;
        let duplicateCurrency = null;
        let duplicateCurrencyAmount = 0;
        if (hadSkins.has(skinId)) {
          duplicateCurrency = 'dust';
          duplicateCurrencyAmount = 5;
        } else {
          await UserModel.addSkin(user.stumbleId, skinId);
          hadSkins.add(skinId);
        }
        await database.collections.Users.updateOne(
          { stumbleId: user.stumbleId },
          { $push: { Rewards: {
            Amount: 1,
            DuplicateCurrency: duplicateCurrency,
            DuplicateCurrencyAmount: duplicateCurrencyAmount,
            NestedRewards: [],
            Type: 'SKIN',
            TypeInfo: skinId
          } } }
        );
        rewards.push({ type: 'Cosmetic', cosmeticId: skinId });
      }

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      const battlePassEnd = updatedUser.battlePass?.secondsToEnd
        ? new Date(Date.now() + (updatedUser.battlePass.secondsToEnd * 1000))
        : new Date();

      const mapBalances = (balances = []) => balances.map(b => ({
        Amount: b.amount || 0,
        LastGiven: (b.lastGiven instanceof Date ? b.lastGiven.toISOString() : new Date(b.lastGiven || Date.now()).toISOString()),
        MaxAmount: b.maxAmount || 0,
        Name: b.name,
        SecondsPerUnit: b.secondsPerUnit || 0,
        SecondsSince: b.secondsSince || 0
      }));

      const settings = {
        FriendIsOnlinePush: true,
        InvitedToPartyPush: true,
        PartyInviteInGameToastNotification: true,
        PartyInviteToastNotification: true
      };

      const userPayload = {
        Age: updatedUser.age || 0,
        Animations: updatedUser.animations || [],
        AvailableNewsVersion: updatedUser.availableNewsVersion || 0,
        Balances: mapBalances(updatedUser.balances || []),
        BanReason: '',
        BattlePass: {
          FreePassRewards: updatedUser.battlePass?.freePassRewards || [],
          HasPurchased: !!updatedUser.battlePass?.hasPurchased,
          PassID: updatedUser.battlePass?.passID || 0,
          PassTokens: updatedUser.battlePass?.passTokens || 0,
          PremiumPassRewards: updatedUser.battlePass?.premiumPassRewards || [],
          SecondsToEnd: updatedUser.battlePass?.secondsToEnd || 0,
          endTime: battlePassEnd.toISOString()
        },
        Country: updatedUser.country || 'BR',
        Created: updatedUser.creationDate ? updatedUser.creationDate.toISOString() : new Date().toISOString(),
        Crowns: updatedUser.crowns || 0,
        DeviceId: updatedUser.deviceId,
        Emotes: updatedUser.emotes || [],
        Experience: updatedUser.experience || 0,
        Footsteps: updatedUser.footsteps || [],
        FreePassRewards: updatedUser.freePassRewards || [],
        HasBattlePass: !!updatedUser.hasBattlePass,
        HiddenRating: updatedUser.hiddenRating || 0,
        Id: updatedUser.id || 0,
        Inventory: (updatedUser.inventory || []).map(i => ({ Amount: i.amount || 0, Item: i.item, ItemType: i.itemType })),
        IsBanned: !!updatedUser.isBanned,
        KidFriendlyMode: updatedUser.kidFriendlyMode || 0,
        LastLogin: updatedUser.lastLogin ? updatedUser.lastLogin.toISOString() : new Date().toISOString(),
        LastLuckySpin: updatedUser.lastLuckySpin ? updatedUser.lastLuckySpin.toISOString() : new Date(Date.now() - 86400000).toISOString(),
        LatestNewsIdBackend: updatedUser.latestNewsIdBackend || 0,
        MyOwnCode: updatedUser.MyOwnCode || '',
        NewsVersion: updatedUser.newsVersion || 0,
        PassTokens: updatedUser.passTokens || 0,
        PremiumPassRewards: updatedUser.premiumPassRewards || [],
        Region: updatedUser.region || 'SA',
        RewardID: 'deprecated',
        Rewards: updatedUser.Rewards || [],
        SecondsSinceCreated: updatedUser.secondsSinceCreated || 0,
        SelectedSkin: updatedUser.equippedCosmetics?.skin || 'SKIN1',
        Settings: settings,
        SkillRating: updatedUser.skillRating || 0,
        Skins: updatedUser.skins || [],
        StumbleId: updatedUser.stumbleId,
        Token: updatedUser.token,
        Username: updatedUser.username,
        Version: updatedUser.version || '0'
      };

      const featureFlagsWorking = [
        'age-request',
        'Consensus',
        'CustomParty',
        'EndOfMatchRewardedVideo',
        'GamePlayInGameNotifications',
        'HelpshiftConversation',
        'LocalNotifications',
        'MatchmakingFilter',
        'NewMatchmaking',
        'Pusher',
        'TournamentsX',
        'TournamentsXMeta',
        'QuantumSystemManagement',
        'RemoteLocalizations',
        'RoomManagementConsole',
        'TransferAppleIdAuthorization'
      ];

      const response = {
        FeatureFlags: featureFlagsWorking,
        PhotonJwt: "",
        TermsOfServiceAccepted: true,
        Timestamp: new Date().toISOString(),
        User: userPayload
      };

      Console.log('Economy', `purchaseGasha done: user=${user.stumbleId} rewardsCount=${rewards.length}`);
      return res.status(200).json({ User: userPayload });
    } catch (err) {
      Console.error('Economy', 'Gasha error:', err);
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
    }
  }

  static async purchaseLuckySpin(req, res) {
    try {
      const { user } = req;
      Console.log('Economy', `purchaseLuckySpin start: user=${user.stumbleId}`);

      const gems = UserModel.getBalanceAmount(user, 'gems');
      if (gems < 50) return res.status(402).json({ error: 'NOT_ENOUGH_GEMS' });

      await UserModel.removeBalance(user.deviceId, 'gems', 50);

      const allSkins = SharedData.Skins_v4 || [];
      if (allSkins.length === 0) return res.status(500).json({ error: 'NO_SKINS_AVAILABLE' });

      const randomIndex = Math.floor(Math.random() * allSkins.length);
      const selectedSkin = allSkins[randomIndex];

      const skinId = selectedSkin.SkinID;
      let duplicateCurrency = null;
      let duplicateCurrencyAmount = 0;
      const hadSkins = new Set((user.skins || []).map(s => s));
      if (hadSkins.has(skinId)) {
        duplicateCurrency = 'dust';
        duplicateCurrencyAmount = 5;
      } else {
        await UserModel.addSkin(user.stumbleId, skinId);
      }

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        { $push: { Rewards: {
          Amount: 1,
          DuplicateCurrency: duplicateCurrency,
          DuplicateCurrencyAmount: duplicateCurrencyAmount,
          NestedRewards: [],
          Type: 'SKIN',
          TypeInfo: skinId
        } } }
      );

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);

      const battlePassEnd = updatedUser.battlePass?.secondsToEnd
        ? new Date(Date.now() + (updatedUser.battlePass.secondsToEnd * 1000))
        : new Date();

      const mapBalances = (balances = []) => balances.map(b => ({
        Amount: b.amount || 0,
        LastGiven: (b.lastGiven instanceof Date ? b.lastGiven.toISOString() : new Date(b.lastGiven || Date.now()).toISOString()),
        MaxAmount: b.maxAmount || 0,
        Name: b.name,
        SecondsPerUnit: b.secondsPerUnit || 0,
        SecondsSince: b.secondsSince || 0
      }));

      const settings = {
        FriendIsOnlinePush: true,
        InvitedToPartyPush: true,
        PartyInviteInGameToastNotification: true,
        PartyInviteToastNotification: true
      };

      const userPayload = {
        Age: updatedUser.age || 0,
        Animations: updatedUser.animations || [],
        AvailableNewsVersion: updatedUser.availableNewsVersion || 0,
        Balances: mapBalances(updatedUser.balances || []),
        BanReason: '',
        BattlePass: {
          FreePassRewards: updatedUser.battlePass?.freePassRewards || [],
          HasPurchased: !!updatedUser.battlePass?.hasPurchased,
          PassID: updatedUser.battlePass?.passID || 0,
          PassTokens: updatedUser.battlePass?.passTokens || 0,
          PremiumPassRewards: updatedUser.battlePass?.premiumPassRewards || [],
          SecondsToEnd: updatedUser.battlePass?.secondsToEnd || 0,
          endTime: battlePassEnd.toISOString()
        },
        Country: updatedUser.country || 'BR',
        Created: updatedUser.creationDate ? updatedUser.creationDate.toISOString() : new Date().toISOString(),
        Crowns: updatedUser.crowns || 0,
        DeviceId: updatedUser.deviceId,
        Emotes: updatedUser.emotes || [],
        Experience: updatedUser.experience || 0,
        Footsteps: updatedUser.footsteps || [],
        FreePassRewards: updatedUser.freePassRewards || [],
        HasBattlePass: !!updatedUser.hasBattlePass,
        HiddenRating: updatedUser.hiddenRating || 0,
        Id: updatedUser.id || 0,
        Inventory: (updatedUser.inventory || []).map(i => ({ Amount: i.amount || 0, Item: i.item, ItemType: i.itemType })),
        IsBanned: !!updatedUser.isBanned,
        KidFriendlyMode: updatedUser.kidFriendlyMode || 0,
        LastLogin: updatedUser.lastLogin ? updatedUser.lastLogin.toISOString() : new Date().toISOString(),
        LastLuckySpin: updatedUser.lastLuckySpin ? updatedUser.lastLuckySpin.toISOString() : new Date().toISOString(),
        LatestNewsIdBackend: updatedUser.latestNewsIdBackend || 0,
        MyOwnCode: updatedUser.MyOwnCode || '',
        NewsVersion: updatedUser.newsVersion || 0,
        PassTokens: updatedUser.passTokens || 0,
        PremiumPassRewards: updatedUser.premiumPassRewards || [],
        Region: updatedUser.region || 'SA',
        RewardID: 'deprecated',
        Rewards: updatedUser.Rewards || [],
        SecondsSinceCreated: updatedUser.secondsSinceCreated || 0,
        SelectedSkin: updatedUser.equippedCosmetics?.skin || 'SKIN1',
        Settings: settings,
        SkillRating: updatedUser.skillRating || 0,
        Skins: updatedUser.skins || [],
        StumbleId: updatedUser.stumbleId,
        Token: updatedUser.token,
        Username: updatedUser.username,
        Version: updatedUser.version || '0'
      };

      const response = {
        FeatureFlags: updatedUser.featureFlags || [],
        PhotonJwt: "",
        TermsOfServiceAccepted: true,
        Timestamp: new Date().toISOString(),
        User: userPayload
      };

      Console.log('Economy', `purchaseLuckySpin done: user=${user.stumbleId} skin=${skinId}`);
      return res.status(200).json({ User: userPayload });
    } catch (err) {
      Console.error('Economy', 'LuckySpin error:', err);
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
    }
  }

  static async purchaseLuckySpinWheel(req, res) {
    try {
      const { user } = req;
      Console.log('Economy', `purchaseLuckySpinWheel start: user=${user.stumbleId}`);

      const now = new Date();
      await UserModel.addBalance(user.deviceId, 'gems', 10);
      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        { $set: { lastLuckySpin: now } }
      );

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId, "balances.name": "gems" },
        { $set: { "balances.$.lastGiven": now } }
      );

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        { $push: { Rewards: {
          Amount: 10,
          DuplicateCurrency: null,
          DuplicateCurrencyAmount: 0,
          NestedRewards: [],
          Type: 'CURRENCY',
          TypeInfo: 'gems'
        } } }
      );

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);

      const mapBalances = (balances = []) => balances.map(b => ({
        Amount: b.amount || 0,
        LastGiven: (b.lastGiven instanceof Date ? b.lastGiven.toISOString() : new Date(b.lastGiven || Date.now()).toISOString()),
        MaxAmount: b.maxAmount || 0,
        Name: b.name,
        SecondsPerUnit: b.secondsPerUnit || 0,
        SecondsSince: b.secondsSince || 0
      }));

      const settings = {
        FriendIsOnlinePush: true,
        InvitedToPartyPush: true,
        PartyInviteInGameToastNotification: true,
        PartyInviteToastNotification: true
      };

      const battlePassEnd = updatedUser.battlePass?.secondsToEnd
        ? new Date(Date.now() + (updatedUser.battlePass.secondsToEnd * 1000))
        : new Date();

      const userPayload = {
        Age: updatedUser.age || 0,
        Animations: updatedUser.animations || [],
        AvailableNewsVersion: updatedUser.availableNewsVersion || 0,
        Balances: mapBalances(updatedUser.balances || []),
        BanReason: '',
        BattlePass: {
          FreePassRewards: updatedUser.battlePass?.freePassRewards || [],
          HasPurchased: !!updatedUser.battlePass?.hasPurchased,
          PassID: updatedUser.battlePass?.passID || 0,
          PassTokens: updatedUser.battlePass?.passTokens || 0,
          PremiumPassRewards: updatedUser.battlePass?.premiumPassRewards || [],
          SecondsToEnd: updatedUser.battlePass?.secondsToEnd || 0,
          endTime: battlePassEnd.toISOString()
        },
        Country: updatedUser.country || 'BR',
        Created: updatedUser.creationDate ? updatedUser.creationDate.toISOString() : new Date().toISOString(),
        Crowns: updatedUser.crowns || 0,
        DeviceId: updatedUser.deviceId,
        Emotes: updatedUser.emotes || [],
        Experience: updatedUser.experience || 0,
        Footsteps: updatedUser.footsteps || [],
        FreePassRewards: updatedUser.freePassRewards || [],
        HasBattlePass: !!updatedUser.hasBattlePass,
        HiddenRating: updatedUser.hiddenRating || 0,
        Id: updatedUser.id || 0,
        Inventory: (updatedUser.inventory || []).map(i => ({ Amount: i.amount || 0, Item: i.item, ItemType: i.itemType })),
        IsBanned: !!updatedUser.isBanned,
        KidFriendlyMode: updatedUser.kidFriendlyMode || 0,
        LastLogin: updatedUser.lastLogin ? updatedUser.lastLogin.toISOString() : new Date().toISOString(),
        LastLuckySpin: updatedUser.lastLuckySpin ? updatedUser.lastLuckySpin.toISOString() : now.toISOString(),
        LatestNewsIdBackend: updatedUser.latestNewsIdBackend || 0,
        MyOwnCode: updatedUser.MyOwnCode || '',
        NewsVersion: updatedUser.newsVersion || 0,
        PassTokens: updatedUser.passTokens || 0,
        PremiumPassRewards: updatedUser.premiumPassRewards || [],
        Region: updatedUser.region || 'SA',
        RewardID: 'deprecated',
        Rewards: [{
          amount: 10,
          duplicateCurrencyAmount: 0,
          nestedRewards: [],
          sourceType: 'UNKNOWN',
          type: 'CURRENCY',
          typeInfo: 'gems'
        }],
        SecondsSinceCreated: updatedUser.secondsSinceCreated || 0,
        SelectedSkin: updatedUser.equippedCosmetics?.skin || 'SKIN1',
        Settings: settings,
        SkillRating: updatedUser.skillRating || 0,
        Skins: updatedUser.skins || [],
        StumbleId: updatedUser.stumbleId,
        Token: updatedUser.token,
        Username: updatedUser.username,
        Version: updatedUser.version || '0'
      };

      
      Console.log('Economy', `purchaseLuckySpinWheel done: user=${user.stumbleId}`);
      return res.status(200).json({ User: userPayload });
    } catch (err) {
      Console.error('Economy', 'LuckySpinWheel error:', err);
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
    }
  }

  static async purchaseDrop(req, res) {
    try {
      const { user } = req;
      const { itemId, count } = req.params;
      Console.log('Economy', `purchaseDrop start: user=${user.stumbleId} rarity=${itemId} count=${count}`);

      const photonJwt = "";

      const rarity = String(itemId || '').toUpperCase();
      const totalCount = Math.max(1, parseInt(count || '1', 10) || 1);

      const allSkins = Array.isArray(SharedData.Skins_v4) ? SharedData.Skins_v4 : [];
      const byRarity = allSkins.filter(s => String(s.Rarity).toUpperCase() === rarity);

      function findMobileLuckySpinOffer(shared) {
        if (Array.isArray(shared.LuckySpinWheels)) {
          for (const wheel of shared.LuckySpinWheels) {
            const platforms = Array.isArray(wheel.Platforms) ? wheel.Platforms : [];
            if (Array.isArray(wheel.SpinVisualDropsList) && (platforms.includes('android') || platforms.includes('ios'))) {
              return wheel;
            }
          }
        }
        for (const key of Object.keys(shared)) {
          const val = shared[key];
          if (Array.isArray(val)) {
            for (const el of val) {
              if (el && typeof el === 'object') {
                const platforms = Array.isArray(el.Platforms) ? el.Platforms : [];
                if (Array.isArray(el.SpinVisualDropsList) && (platforms.includes('android') || platforms.includes('ios'))) {
                  return el;
                }
              }
            }
          } else if (val && typeof val === 'object') {
            const platforms = Array.isArray(val.Platforms) ? val.Platforms : [];
            if (Array.isArray(val.SpinVisualDropsList) && (platforms.includes('android') || platforms.includes('ios'))) {
              return val;
            }
          }
        }
        return null;
      }

      const spinOffer = findMobileLuckySpinOffer(SharedData);
      const visualSkinIdsRaw = spinOffer
        ? (spinOffer.SpinVisualDropsList || []).filter(x => typeof x === 'string' && x.startsWith('SKIN'))
        : [];
      const skinById = new Map(allSkins.map(s => [s.SkinID, s]));
      let visualSkinIds = visualSkinIdsRaw.filter(id => (skinById.get(id)?.Rarity || '').toUpperCase() === rarity);
      if (visualSkinIds.length === 0) {
        visualSkinIds = visualSkinIdsRaw; // fallback: allow any SKIN in visual list
      }
      Console.log('Economy', `purchaseDrop spinOffer=${spinOffer?.Id || 'unknown'} rarity=${rarity} visualCount=${visualSkinIds.length}`);

      const existingSkins = new Set((user.skins || []).map(s => s));

      const picks = [];
      let pool = [];
      if (visualSkinIds.length > 0) {
        pool = visualSkinIds.filter(id => !existingSkins.has(id));
      } else {
        pool = [...byRarity.map(s => s.SkinID).filter(id => !existingSkins.has(id))];
      }

      function pickUniqueFromPool(n) {
        const chosen = [];
        const tempPool = [...pool];
        for (let i = 0; i < n && tempPool.length > 0; i++) {
          const idx = Math.floor(Math.random() * tempPool.length);
          const id = tempPool.splice(idx, 1)[0];
          chosen.push(id);
        }
        return chosen;
      }

      // Fill with unique picks first
      picks.push(...pickUniqueFromPool(totalCount));
      let remaining = totalCount - picks.length;
      // If need more, fill with random from visual list (with replacement) or byRarity
      while (remaining > 0) {
        if (visualSkinIds.length > 0) {
          const idx = Math.floor(Math.random() * visualSkinIds.length);
          picks.push(visualSkinIds[idx]);
        } else if (byRarity.length > 0) {
          const idx = Math.floor(Math.random() * byRarity.length);
          picks.push(byRarity[idx].SkinID);
        } else {
          break;
        }
        remaining--;
      }

      if (picks.length === 0) {
        if (visualSkinIds.length > 0) {
          for (let i = 0; i < totalCount; i++) {
            const idx = Math.floor(Math.random() * visualSkinIds.length);
            picks.push(visualSkinIds[idx]);
          }
        } else if (byRarity.length > 0) {
          for (let i = 0; i < totalCount; i++) {
            const idx = Math.floor(Math.random() * byRarity.length);
            picks.push(byRarity[idx].SkinID);
          }
        }
      }

      const hadSkins = new Set((user.skins || []).map(s => s));
      for (const skinId of picks) {
        let duplicateCurrency = null;
        let duplicateCurrencyAmount = 0;
        if (hadSkins.has(skinId)) {
          duplicateCurrency = 'dust';
          duplicateCurrencyAmount = 5;
        } else {
          await UserModel.addSkin(user.stumbleId, skinId);
          hadSkins.add(skinId);
        }
        const noVisual = !(spinOffer && visualSkinIds.length > 0);
        const typeInfoForSpin = noVisual ? rarity.toUpperCase() : skinId;
        const rewardDoc = noVisual ? {
          Amount: 1,
          DuplicateCurrency: null,
          DuplicateCurrencyAmount: 0,
          NestedRewards: [{
            Amount: 1,
            DuplicateCurrency: duplicateCurrency,
            DuplicateCurrencyAmount: duplicateCurrencyAmount,
            NestedRewards: [],
            Type: 'SKIN',
            TypeInfo: skinId
          }],
          Type: 'LOOTBOX',
          TypeInfo: typeInfoForSpin
        } : {
          Amount: 1,
          DuplicateCurrency: duplicateCurrency,
          DuplicateCurrencyAmount: duplicateCurrencyAmount,
          NestedRewards: [],
          Type: 'SKIN',
          TypeInfo: typeInfoForSpin
        };
        await database.collections.Users.updateOne(
          { stumbleId: user.stumbleId },
          { $push: { Rewards: rewardDoc } }
        );
        Console.log('Economy', `purchaseDrop reward pushed type=${noVisual ? 'LOOTBOX' : 'SKIN'} typeInfo=${typeInfoForSpin} nested=${noVisual ? skinId : 'none'}`);
      }

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);

      const battlePassEnd = updatedUser.battlePass?.secondsToEnd
        ? new Date(Date.now() + (updatedUser.battlePass.secondsToEnd * 1000))
        : new Date();

      const mapBalances = (balances = []) => balances.map(b => ({
        Amount: b.amount || 0,
        LastGiven: (b.lastGiven instanceof Date ? b.lastGiven.toISOString() : new Date(b.lastGiven || Date.now()).toISOString()),
        MaxAmount: b.maxAmount || 0,
        Name: b.name,
        SecondsPerUnit: b.secondsPerUnit || 0,
        SecondsSince: b.secondsSince || 0
      }));

      const settings = {
        FriendIsOnlinePush: true,
        InvitedToPartyPush: true,
        PartyInviteInGameToastNotification: true,
        PartyInviteToastNotification: true
      };

      const userPayload = {
        Age: updatedUser.age || 0,
        Animations: updatedUser.animations || [],
        AvailableNewsVersion: updatedUser.availableNewsVersion || 0,
        Balances: mapBalances(updatedUser.balances || []),
        BanReason: '',
        BattlePass: {
          FreePassRewards: updatedUser.battlePass?.freePassRewards || [],
          HasPurchased: !!updatedUser.battlePass?.hasPurchased,
          PassID: updatedUser.battlePass?.passID || 0,
          PassTokens: updatedUser.battlePass?.passTokens || 0,
          PremiumPassRewards: updatedUser.battlePass?.premiumPassRewards || [],
          SecondsToEnd: updatedUser.battlePass?.secondsToEnd || 0,
          endTime: battlePassEnd.toISOString()
        },
        Country: updatedUser.country || 'BR',
        Created: updatedUser.creationDate ? updatedUser.creationDate.toISOString() : new Date().toISOString(),
        Crowns: updatedUser.crowns || 0,
        DeviceId: updatedUser.deviceId,
        Emotes: updatedUser.emotes || [],
        Experience: updatedUser.experience || 0,
        Footsteps: updatedUser.footsteps || [],
        FreePassRewards: updatedUser.freePassRewards || [],
        HasBattlePass: !!updatedUser.hasBattlePass,
        HiddenRating: updatedUser.hiddenRating || 0,
        Id: updatedUser.id || 0,
        Inventory: (updatedUser.inventory || []).map(i => ({ Amount: i.amount || 0, Item: i.item, ItemType: i.itemType })),
        IsBanned: !!updatedUser.isBanned,
        KidFriendlyMode: updatedUser.kidFriendlyMode || 0,
        LastLogin: updatedUser.lastLogin ? updatedUser.lastLogin.toISOString() : new Date().toISOString(),
        LastLuckySpin: updatedUser.lastLuckySpin ? updatedUser.lastLuckySpin.toISOString() : new Date(Date.now() - 86400000).toISOString(),
        LatestNewsIdBackend: updatedUser.latestNewsIdBackend || 0,
        MyOwnCode: updatedUser.MyOwnCode || '',
        NewsVersion: updatedUser.newsVersion || 0,
        PassTokens: updatedUser.passTokens || 0,
        PremiumPassRewards: updatedUser.premiumPassRewards || [],
        Region: updatedUser.region || 'SA',
        RewardID: 'deprecated',
        Rewards: updatedUser.Rewards || [],
        SecondsSinceCreated: updatedUser.secondsSinceCreated || 0,
        SelectedSkin: updatedUser.equippedCosmetics?.skin || 'SKIN1',
        Settings: settings,
        SkillRating: updatedUser.skillRating || 0,
        Skins: updatedUser.skins || [],
        StumbleId: updatedUser.stumbleId,
        Token: updatedUser.token,
        Username: updatedUser.username,
        Version: updatedUser.version || '0'
      };

      const featureFlagsWorking = [
        'age-request',
        'Consensus',
        'CustomParty',
        'EndOfMatchRewardedVideo',
        'GamePlayInGameNotifications',
        'HelpshiftConversation',
        'LocalNotifications',
        'MatchmakingFilter',
        'NewMatchmaking',
        'Pusher',
        'TournamentsX',
        'TournamentsXMeta',
        'QuantumSystemManagement',
        'RemoteLocalizations',
        'RoomManagementConsole',
        'TransferAppleIdAuthorization'
      ];

      const response = {
        FeatureFlags: featureFlagsWorking,
        PhotonJwt: photonJwt,
        TermsOfServiceAccepted: true,
        Timestamp: new Date().toISOString(),
        User: userPayload
      };

      Console.log('Economy', `purchaseDrop done: user=${user.stumbleId} picks=${picks.length}`);
      const wantsCompression = String(req.headers['use_response_compression'] || '').toLowerCase() === 'true' && String(req.headers['accept-encoding'] || '').includes('gzip');
      if (wantsCompression) {
        const buf = zlib.gzipSync(Buffer.from(JSON.stringify(response)));
        res.set('Content-Encoding', 'gzip');
        res.set('Content-Type', 'application/json');
        return res.status(200).send(buf);
      }
      return res.status(200).json({ User: userPayload });
    } catch (err) {
      Console.error('Economy', 'PurchaseDrop error:', err);
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
    }
  }

  static async giveCurrency(req, res) {
    try {
      const { currencyType, amount } = req.params;
      const { user } = req;
      Console.log('Economy', `giveCurrency start: user=${user.stumbleId} type=${currencyType} amount=${amount}`);

      const currencyMap = {
        Gems: 'gems',
        Gold: 'coins',
        Dust: 'dust',
        FreeSpins: 'default_free_spins',
        AdSpins: 'default_free_ad_spins'
      };

      const resolvedCurrency = currencyMap[currencyType] || currencyType;
      const userBalanceNames = (user.balances || []).map(b => b.name);
      const isKnownCurrency = userBalanceNames.includes(resolvedCurrency);
      if (!isKnownCurrency) {
        return res.status(400).json({ error: 'INVALID_CURRENCY' });
      }

      const parsedAmount = parseInt(amount);
      if (isNaN(parsedAmount)) {
        return res.status(400).json({ error: 'INVALID_AMOUNT' });
      }

      await UserModel.addBalance(user.deviceId, resolvedCurrency, parsedAmount);
      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);

      Console.log('Economy', `giveCurrency done: user=${user.stumbleId} type=${resolvedCurrency} amount=${parsedAmount}`);
      res.json({
        success: true,
        user: updatedUser,
        currencyAdded: { type: resolvedCurrency, amount: parsedAmount }
      });
    } catch (err) {
      Console.error('Economy', 'GiveCurrency error:', err);
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
    }
  }
}
module.exports = { EconomyController };
