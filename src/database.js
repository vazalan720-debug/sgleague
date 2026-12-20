const { MongoClient } = require('mongodb');
const { Console } = require('./logger');
const { SharedData } = require('./data/shared');
const axios = require('axios');

class Database {
  constructor() {
    this.mongoUri = process.env.mongoUri;
    this.dbName = "league056";
    this.client = null;
    this.db = null;
    this.collections = {
      Users: null,
      Analytics: null,
      News: null,
      Events: null,
      BattlePasses: null,
      Skins: null,
      Missions: null,
      PurchasableItems: null,
      Animations: null,
      Emotes: null,
      Footsteps: null,
      TournamentsX: null,
      Anticheat: null,
      Parties: null,
      CreatorCodes: null
    };
  }

  async connect() {
    this.client = new MongoClient(this.mongoUri);
    await this.client.connect();
    this.db = this.client.db(this.dbName);

    this.collections.Users = this.db.collection("Users");
    this.collections.Analytics = this.db.collection("Analytics");
    this.collections.News = this.db.collection("News");
    this.collections.Events = this.db.collection("Events");
    this.collections.BattlePasses = this.db.collection("BattlePasses");
    this.collections.Skins = this.db.collection("Skins");
    this.collections.Missions = this.db.collection("Missions");
    this.collections.PurchasableItems = this.db.collection("PurchasableItems");
    this.collections.Animations = this.db.collection("Animations");
    this.collections.Emotes = this.db.collection("Emotes");
    this.collections.Footsteps = this.db.collection("Footsteps");
    this.collections.TournamentsX = this.db.collection("TournamentsX");
    this.collections.Anticheat = this.db.collection("Anticheat");
    this.collections.Parties = this.db.collection("Parties");
    this.collections.CreatorCodes = this.db.collection("CreatorCodes");
    
    await this.checkOnlineUsers()
    await this.createIndexes();
    await this.autoPopulateSharedData();


    

    Console.log("Database", "Connected to database");
  }

  async createIndexes() {
    await this.collections.Users.createIndexes([
      { key: { deviceId: 1 }, unique: true, sparse: true },
      { key: { stumbleId: 1 }, unique: true, sparse: true },
      { key: { username: 1 }, unique: true, sparse: true },
      { key: { friends: 1 } },
      { key: { sentFriendRequests: 1 } },
      { key: { receivedFriendRequests: 1 } },
      { key: { "balances.name": 1 } }
    ]);

    await this.collections.Events.createIndex({ StartDateTime: 1, EndDateTime: 1 });
    await this.collections.BattlePasses.createIndex({ PassID: 1 });
    await this.collections.Skins.createIndex({ SkinID: 1 });
  }

  async autoPopulateSharedData() {
    try {
      if (SharedData.Skins_v4?.length > 0) {
        await this.collections.Skins.deleteMany({});
        for (const skin of SharedData.Skins_v4) {
          await this.collections.Skins.insertOne({ ...skin });
        }
      }

      if (SharedData.Animations_v2?.length > 0) {
        await this.collections.Animations.deleteMany({});
        for (const anim of SharedData.Animations_v2) {
          await this.collections.Animations.insertOne({ ...anim });
        }
      }

      if (SharedData.Emotes_v2?.length > 0) {
        await this.collections.Emotes.deleteMany({});
        for (const emote of SharedData.Emotes_v2) {
          await this.collections.Emotes.insertOne({ ...emote });
        }
      }

      if (SharedData.Footsteps?.length > 0) {
        await this.collections.Footsteps.deleteMany({});
        for (const footstep of SharedData.Footsteps_v2) {
          await this.collections.Footsteps.insertOne({ ...footstep });
        }
      }
    } catch (error) {
      Console.error("Populate", "Erro ao popular coleções:", error);
    }
  }

  async autoPopulateTournaments() {
    try {
      const exists = await this.collections.TournamentsX.findOne({ id: 400 });
      if (!exists) {
        await this.collections.TournamentsX.insertOne({
          id: 1,
          type: 1,
          isEnabled: true,
          minVersion: "0.56",
          startTime: new Date("2025-07-24T10:00:00Z"),
          endTime: new Date("2025-08-07T10:00:00Z"),
          nameKey: "BD 1V1 (.gg/sgleague)",
          descriptionKey: "RANKED_TOURNAMENT_DESC",
          listItemBackgroundImage: "Ranked_Background_Image_Tournaments_Card",
          detailsPanelBackgroundImage: "Ranked_Background_Image_Tournaments",
          prizeBannerColour: "#ff8800",
          headerColour: "#ff8800",
          mapListGradientColourTop: "#ff8800",
          mapListGradientColourBottom: "#ff8800",
          listPriority: 0,
          minPlayers: 2,
          maxPlayers: 2,
          maxRounds: 1,
          minMatchmakingSeconds: 0,
          entryCurrencyType: "gems",
          entryCurrencyCost: 30,
          entryCurrencyType2: "tournament_ticket_rare",
          entryCurrencyCost2: 0,
          areEmotesRestricted: false,
          prohibitedEmotes: [],
          detailsPanelBorderColourTop: "#ff8800",
          detailsPanelBorderColourBottom: "#ff8800",
          colourData: {
            detailsPanelMainColour: "#ff8800",
            detailsPanelBorderColour: "#ff8800",
            headerGradientRight: "#ff8800",
            headerGradientLeft: "#ff6600",
            infoWidgetsGradientRight: "#ff8800",
            infoWidgetsGradientLeft: "#ff8800",
            infoWidgetsBorderColour: "#ff8800"
          },
          rounds: [
            {
              roundOrder: 1,
              maxPlayersToProgress: 1,
              minPlayersPerMatch: 2,
              maxPlayersPerMatch: 2,
              areLevelsRestricted: true,
              permittedLevels: ["level19_block"]
            }
          ],
          awards: [
            { placementRangeLowest: 1, placementRangeHighest: 1, awardId: 1, type: "XP", amount: 200 },
            { placementRangeLowest: 1, placementRangeHighest: 1, awardId: 2, type: "TROPHIES", amount: 15 },
            { placementRangeLowest: 1, placementRangeHighest: 1, awardId: 3, type: "TOURNAMENTXP", amount: 50 },
            { placementRangeLowest: 1, placementRangeHighest: 1, awardId: 4, type: "CROWNS", amount: 1 }
          ],
          players: []
        });
      }
    } catch (err) {
      Console.error("TournamentX", "Erro ao criar torneio padrão:", err);
    }
  }

  async checkOnlineUsers() {
  const minuto = 15 * 60 * 1000
  const now = new Date()

  try {
    const onlineUsers = await this.collections.Users.find({
      lastLogin: { $gte: new Date(now - minuto) }
    }).toArray()

    if (!onlineUsers.length) return

    const userCount = onlineUsers.length

    const webhookUrl = process.env.WebhookUrl
    if (!webhookUrl) return

    const embed = {
      title: "🟢 Usuários Online",
      description: `Há **${userCount}** usuarios online nos últimos 15 minutos.`,
      color: 0x00ff00,
      footer: { text: "Boss - Status Online" },
      timestamp: new Date().toISOString()
    }

    await axios.post(webhookUrl, {
      embeds: [embed]
    })

  } catch (err) {
    console.error("Erro ao enviar webhook de usuários online:", err)
  }
}


  async getUserByQuery(query) {
    return await this.collections.Users.findOne(query);
  }

  

  async updateUser(query, updates) {
    await this.collections.Users.updateOne(query, { $set: updates });
    return await this.getUserByQuery(query);
  }

  async addToUserArray(query, arrayField, value) {
    return await this.collections.Users.updateOne(query, { $addToSet: { [arrayField]: value } });
  }

  async incrementUserBalance(query, currency, amount) {
    const user = await this.getUserByQuery(query);
    if (!user) {
        throw new Error("User not found");
    }

    const currentBalance = user.balances.find(b => b.name === currency);
    const currentAmount = currentBalance ? currentBalance.amount : 0;
    
    const newAmount = currentAmount + amount;
    const finalAmount = Math.max(0, newAmount);

    if (currentBalance) {
        const result = await this.collections.Users.updateOne(
            { ...query, "balances.name": currency },
            { $set: { "balances.$.amount": finalAmount } }
        );

        return result;
    } else if (amount > 0) {
        await this.collections.Users.updateOne(query, {
            $push: { balances: { name: currency, amount: finalAmount } }
        });
        
        return { matchedCount: 1, modifiedCount: 1 };
    } else {
        return { matchedCount: 0, modifiedCount: 0 };
    }
}

  async createUser(userData) {
    const result = await this.collections.Users.insertOne(userData);
    return { ...userData, _id: result.insertedId };
  }

  async getActiveEvents() {
    const now = new Date();
    return await this.collections.Events.find({
      StartDateTime: { $lte: now },
      EndDateTime: { $gte: now }
    }).toArray();
  }

  async getBattlePass(passId) {
    return await this.collections.BattlePasses.findOne({ PassID: passId });
  }

  async getSkinInfo(skinId) {
    return await this.collections.Skins.findOne({ SkinID: skinId });
  }

  async getMissionInfo(missionId) {
    return await this.collections.Missions.findOne({ Id: missionId });
  }

  async getPurchasableItem(itemId) {
    return await this.collections.PurchasableItems.findOne({ Name: itemId });
  }
}

const database = new Database();
database.connect().catch(err => {
  console.error('Database connection error:', err);
  process.exit(1);
});
module.exports = { Database, database };
