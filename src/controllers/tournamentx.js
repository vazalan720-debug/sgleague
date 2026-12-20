const { database } = require('../database');
const { UserModel } = require('../models/user');
const { Console } = require('../logger');
const { CryptoUtils } = require('../utils/crypto');

class TournamentXController {
  static tournaments = [
    {
      id: 1,
      type: 1,
      isEnabled: true,
      minVersion: "0.56",
      startTime: new Date(),
      endTime: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000),
      nameKey: "BD 1V1 (.gg/sgleague)",
      descriptionKey: "(.gg/sgnexty) - Compete in free-for-all matches, be the last one standing to win!",
      listItemBackgroundImage: "STPBlockDash_Background_Image_Tournaments_Card",
      detailsPanelBackgroundImage: "STPBlockDash_Background_Image_Tournaments",
prizeBannerColour: "#00ff00",
headerColour: "#00ff15",
mapListGradientColourTop: "#00ff00",
mapListGradientColourBottom: "#00ff00",
      listPriority: 1,
      minPlayers: 2,
      maxPlayers: 2,
      maxRounds: 1,
      minMatchmakingSeconds: 5,
      entryCurrencyType: "gems",
      entryCurrencyCost: 50,
      entryCurrencyType2: "dust",
      entryCurrencyCost2: 1,
      areEmotesRestricted: true,
      prohibitedEmotes: [2, 4, 5, 6],
detailsPanelBorderColourTop: "#00ff00",
detailsPanelBorderColourBottom: "#00ff00",
colourData: {
  detailsPanelMainColour: "#00ff00",
  detailsPanelBorderColour: "#00ff00",
  headerGradientRight: "#00ff00",
  headerGradientLeft: "#00ff15",
  infoWidgetsGradientRight: "#00ff00",
  infoWidgetsGradientLeft: "#00ff00",
  infoWidgetsBorderColour: "#00ff00"
},

      rounds: [
        {
          roundOrder: 1,
          maxPlayersToProgress: 1,
          minPlayersPerMatch: 2,
          maxPlayersPerMatch: 5,
          areLevelsRestricted: true,
          permittedLevels: ["eventlevel13_block_legendary"]
        }
      ],
      awards: [
        {
          placementRangeLowest: 1,
          placementRangeHighest: 1,
          awardId: 4,
          type: "CURRENCY",
          amount: 500,
          awardJson: { name: "gems" }
        },
        {
          placementRangeLowest: 1,
          placementRangeHighest: 1,
          awardId: 2,
          type: "CURRENCY", 
          amount: 15,
          awardJson: { name: "trophies" }
        }
      ]
    },
    {
      id: 2,
      type: 1,
      isEnabled: true,
      minVersion: "0.56",
      startTime: new Date(),
      endTime: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000),
      nameKey: "BD 1V1 (.gg/sgleague)",
      descriptionKey: "(.gg/sgleague) - Fast 1v1 duels. Pure skill. Only victory.",
      listItemBackgroundImage: "Punchapalooza_Background_Image_Tournaments_Card",
      detailsPanelBackgroundImage: "Punchapalooza_Background_Image_Tournaments",
prizeBannerColour: "#00ff00",
headerColour: "#00ff15",
mapListGradientColourTop: "#00ff00",
mapListGradientColourBottom: "#00ff00",
      listPriority: 2,
      minPlayers: 2,
      maxPlayers: 2,
      maxRounds: 1,
      minMatchmakingSeconds: 10,
      entryCurrencyType: "gems",
      entryCurrencyCost: 50,
      entryCurrencyType2: "tournament_ticket_legendary",
      entryCurrencyCost2: 1,
      areEmotesRestricted: true,
      prohibitedEmotes: [2, 4, 5, 6],
detailsPanelBorderColourTop: "#00ff00",
detailsPanelBorderColourBottom: "#00ff00",
colourData: {
  detailsPanelMainColour: "#00ff00",
  detailsPanelBorderColour: "#00ff00",
  headerGradientRight: "#00ff00",
  headerGradientLeft: "#00ff15",
  infoWidgetsGradientRight: "#00ff00",
  infoWidgetsGradientLeft: "#00ff00",
  infoWidgetsBorderColour: "#00ff00"
},

      rounds: [
        {
          roundOrder: 1,
          maxPlayersToProgress: 1,
          minPlayersPerMatch: 2,
          maxPlayersPerMatch: 5,
          areLevelsRestricted: true,
          permittedLevels: ["level19_block"]
        }
      ],
      awards: [
        {
          placementRangeLowest: 1,
          placementRangeHighest: 1,
          awardId: 4,
          type: "CURRENCY",
          amount: 450,
          awardJson: { name: "gems" }
        },
        {
          placementRangeLowest: 1,
          placementRangeHighest: 1,
          awardId: 2,
          type: "CURRENCY",
          amount: 50,
          awardJson: { name: "trophies" }
        },
        {
          placementRangeLowest: 1,
          placementRangeHighest: 1,
          awardId: 3,
          type: "CURRENCY",
          amount: 5,
          awardJson: { name: "crowns" }
        }
      ]
    },
    {
      id: 54,
      type: 1,
      isEnabled: true,
      minVersion: "0.56",
      startTime: new Date(),
      endTime: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000),
      nameKey: "BD 1V1 (.gg/sgleague)",
      descriptionKey: "(.gg/sgleague) - Win, Farps and be the best",
      listItemBackgroundImage: "IceSki_Background_Image_Tournaments_Card",
      detailsPanelBackgroundImage: "IceSki_Background_Image_Tournaments",
prizeBannerColour: "#00ff00",
headerColour: "#00ff15",
mapListGradientColourTop: "#00ff00",
mapListGradientColourBottom: "#00ff00",
      listPriority: 2,
      minPlayers: 2,
      maxPlayers: 2,
      maxRounds: 1,
      minMatchmakingSeconds: 10,
      entryCurrencyType: "gems",
      entryCurrencyCost: 50,
      entryCurrencyType2: "tournament_ticket_legendary",
      entryCurrencyCost2: 1,
      areEmotesRestricted: true,
      prohibitedEmotes: [1, 2, 3, 4, 6, 7, 8, 9, 10],
detailsPanelBorderColourTop: "#00ff00",
detailsPanelBorderColourBottom: "#00ff00",
colourData: {
  detailsPanelMainColour: "#00ff00",
  detailsPanelBorderColour: "#00ff00",
  headerGradientRight: "#00ff00",
  headerGradientLeft: "#00ff15",
  infoWidgetsGradientRight: "#00ff00",
  infoWidgetsGradientLeft: "#00ff00",
  infoWidgetsBorderColour: "#00ff00"
},
      rounds: [
        {
          roundOrder: 1,
          maxPlayersToProgress: 1,
          minPlayersPerMatch: 2,
          maxPlayersPerMatch: 2,
          areLevelsRestricted: true,
          permittedLevels: ["level24_streamtiles"]
        }
      ],
      awards: [
        {
          placementRangeLowest: 1,
          placementRangeHighest: 1,
          awardId: 4,
          type: "CURRENCY",
          amount: 400,
          awardJson: { name: "gems" }
        },
        {
          placementRangeLowest: 1,
          placementRangeHighest: 1,
          awardId: 2,
          type: "CURRENCY",
          amount: 50,
          awardJson: { name: "trophies" }
        },
        {
          placementRangeLowest: 1,
          placementRangeHighest: 1,
          awardId: 3,
          type: "CURRENCY",
          amount: 5,
          awardJson: { name: "crowns" }
        }
      ]
    }
  ];

  static seasons = [
    {
      awards: [
        { amount: 1, awardId: 1, awardJson: { id: "SKIN330" }, type: "SKIN", xp: 5 },
        { amount: 100, awardId: 2, awardJson: { name: "gems" }, type: "CURRENCY", xp: 10 },
        { amount: 1, awardId: 3, awardJson: { id: "SKIN438" }, type: "SKIN", xp: 15 },
        { amount: 1, awardId: 4, awardJson: { id: "Emote047_XmasSkull" }, type: "EMOTE", xp: 20 },
        { amount: 50, awardId: 5, awardJson: { name: "dust" }, type: "CURRENCY", xp: 25 },
        { amount: 1, awardId: 6, awardJson: { id: "emote_thumb" }, type: "EMOTE", xp: 30 },
        { amount: 50, awardId: 7, awardJson: { name: "dusy" }, type: "CURRENCY", xp: 35 },
        { amount: 1, awardId: 8, awardJson: { id: "SKIN210" }, type: "SKIN", xp: 40 },
        { amount: 1, awardId: 9, awardJson: { id: "Emote060_HoldingTears" }, type: "EMOTE", xp: 45 },
        { amount: 1, awardId: 10, awardJson: { id: "SKIN123" }, type: "SKIN", xp: 50 },
        { amount: 20, awardId: 11, awardJson: { name: "gems" }, type: "CURRENCY", xp: 55 },
        { amount: 1, awardId: 12, awardJson: { id: "Emote032_RedCard" }, type: "EMOTE", xp: 60 },
        { amount: 50, awardId: 13, awardJson: { name: "dust" }, type: "CURRENCY", xp: 65 },
        { amount: 1, awardId: 14, awardJson: { id: "SKIN148" }, type: "SKIN", xp: 70 },
        { amount: 1, awardId: 15, awardJson: { id: "emote_dab" }, type: "EMOTE", xp: 75 },
        { amount: 75, awardId: 16, awardJson: { name: "dust" }, type: "CURRENCY", xp: 80 },
        { amount: 20, awardId: 17, awardJson: { name: "gems" }, type: "CURRENCY", xp: 85 },
        { amount: 1, awardId: 18, awardJson: { id: "emote_go" }, type: "EMOTE", xp: 90 },
        { amount: 50, awardId: 19, awardJson: { name: "dust" }, type: "CURRENCY", xp: 95 },
        { amount: 1, awardId: 20, awardJson: { id: "SKIN365" }, type: "SKIN", xp: 100 },
        { amount: 10, awardId: 21, awardJson: { name: "gems" }, type: "CURRENCY", xp: 105 },
        { amount: 50, awardId: 22, awardJson: { name: "gems" }, type: "CURRENCY", xp: 110 },
        { amount: 1, awardId: 23, awardJson: { id: "emote_skull" }, type: "EMOTE", xp: 115 },
        { amount: 1, awardId: 24, awardJson: { id: "SKIN195" }, type: "SKIN", xp: 120 },
        { amount: 50, awardId: 25, awardJson: { name: "dust" }, type: "CURRENCY", xp: 125 },
        { amount: 20, awardId: 26, awardJson: { name: "gems" }, type: "CURRENCY", xp: 130 },
        { amount: 1, awardId: 27, awardJson: { id: "SKIN51" }, type: "SKIN", xp: 135 },
        { amount: 1, awardId: 28, awardJson: { id: "Emote057_PartyPop" }, type: "EMOTE", xp: 140 },
        { amount: 50, awardId: 29, awardJson: { name: "dust" }, type: "CURRENCY", xp: 145 },
        { amount: 1, awardId: 30, awardJson: { id: "SKIN444" }, type: "SKIN", xp: 150 },
        { amount: 1, awardId: 999, awardJson: { id: "SKIN375" }, type: "SKIN", xp: 999 }
      ],
      backgroundImageKey: "",
      descriptionKey: "",
      endTime: "2026-04-03T10:00:00",
      id: 1,
      isEnabled: true,
      nameKey: "TOURNAMENTS",
      claimSeasonReward: true,
      startTime: "2024-03-06T10:00:00"
    }
  ];

  static getSeasons(req, res) {
    try {
      res.status(200).json(TournamentXController.seasons);
    } catch (err) {
      res.status(500).json({ message: "erro interno" });
    }
  }

  static generateEncryptedEntry(partyData, userData) {
    const dataToEncrypt = {
      partyId: partyData.partyId,
      tournamentId: partyData.tournamentId,
      userId: userData.id,
      stumbleId: userData.stumbleId,
      username: userData.username,
      timestamp: Date.now(),
      players: partyData.players.map(p => ({
        stumbleId: p.stumbleId,
        username: p.username
      }))
    };

    const jsonString = JSON.stringify(dataToEncrypt);
    return CryptoUtils.Encrypt(jsonString);
  }

  static  getActive(req, res) {
    try {
      const now = new Date();
      res.status(200).json({ AreAdditionalTournamentsVersionRestricted: false, UserActiveTournaments: TournamentXController.tournaments });
    } catch (err) {
      console.error("erro:", err);
      res.status(500).json({ message: "erro interno" });
    }
  }

  static async join(req, res) {
    try {
      const { user } = req;
      const tournamentId = parseInt(req.params.tournamentId);
      const tournament = TournamentXController.tournaments.find(t => t.id === tournamentId);

      if (!tournament) {
        Console.log("League", `Tournament not found: ${tournamentId}`);
        return res.status(404).json({ message: "torneio nao encontrado" });
      }
      if (!tournament.isEnabled) {
        Console.log("League", `Tournament disabled: ${tournamentId}`);
        return res.status(400).json({ message: "torneio desativado" });
      }

      const now = new Date();
      if (now < tournament.startTime || now > tournament.endTime) {
        Console.log("League", `Tournament not active: ${tournamentId}`);
        return res.status(400).json({ message: "torneio nao esta ativo no momento" });
      }

      if (tournament.entryCurrencyCost > 0) {
        const userBalance = UserModel.getBalanceAmount(user, tournament.entryCurrencyType);
        if (userBalance < tournament.entryCurrencyCost) {
          Console.log("League", `Insufficient balance for user ${user.username} to join tournament ${tournamentId}`);
          return res.status(400).json({
            message: `saldo insuficiente de ${tournament.entryCurrencyType}`
          });
        }
        await UserModel.removeBalance(user.deviceId, tournament.entryCurrencyType, tournament.entryCurrencyCost);
      }

      const existingParty = await database.collections.Parties.findOne({
        tournamentId: tournament.id,
        "players.stumbleId": user.stumbleId
      });

      if (existingParty) {
        await database.collections.Parties.deleteOne({ partyId: existingParty.partyId });
      }

      let availableParty = await database.collections.Parties.findOne({
        tournamentId: tournament.id,
        $expr: { $lt: [{ $size: "$players" }, 5] },
        status: "waiting"
      });

      if (!availableParty) {
        availableParty = {
          partyId: Math.floor(111, 999),
          tournamentId: tournament.id,
          tournamentName: tournament.nameKey,
          players: [],
          status: "waiting",
          createdAt: new Date(),
          maxPlayers: 5
        };
        await database.collections.Parties.insertOne(availableParty);
      }

      const playerData = {
        stumbleId: user.stumbleId,
        userId: user.id,
        username: user.username,
        joinedAt: new Date()
      };

      await database.collections.Parties.updateOne(
        { partyId: availableParty.partyId },
        { $push: { players: playerData } }
      );

      const updatedParty = await database.collections.Parties.findOne({ partyId: availableParty.partyId });

      if (updatedParty.players.length >= 2) {
        await database.collections.Parties.updateOne(
          { partyId: availableParty.partyId },
          { $set: { status: "full" } }
        );
      }

      const encryptedEntry = TournamentXController.generateEncryptedEntry(updatedParty, user);

      Console.log("League", `User ${user.username} is joining tournament ${tournamentId} in party ${availableParty.partyId}`);
      const response = {
        entryToken: tournamentId + Date.now().toString() + Math.floor(1000, 9999).toString(),
        MatchmakerTag: availableParty.partyId,
        requestId: user.stumbleId
      };
     Console.log("League", `User ${user.username} joined tournament ${tournamentId} in party ${availableParty.partyId}`);
      res.status(200).json(response);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "erro interno do servidor" });
    }
  }

  static async leave(req, res) {
    try {
      const { user } = req;
      const tournamentId = parseInt(req.params.tournamentId);

      const party = await database.collections.Parties.findOne({
        tournamentId: tournamentId,
        "players.stumbleId": user.stumbleId
      });

      if (party) {
        await database.collections.Parties.deleteOne({ partyId: party.partyId });
      }

      const tournament = TournamentXController.tournaments.find(t => t.id === tournamentId);
      if (tournament && tournament.entryCurrencyCost > 0) {
        await UserModel.addBalance(user.deviceId, tournament.entryCurrencyType, tournament.entryCurrencyCost);
      }
      Console.log("League", `User ${user.username} left tournament ${tournamentId}`);
      res.status(200).json({ message: "left" });
    } catch (err) {
      Console.error(err);
      res.status(500).json({ message: "internal server error" });
    }
  }

  static async finish(req, res) {
  try {
    const { Round, TournamentId, EntryToken, SignedPayload } = req.body;
    const { user } = req;

    if (typeof Round === 'undefined') {
      return res.status(400).json({ mensagem: "precisa do round" });
    }

    if (!user || !user.stumbleId || !user.userProfile) {
      return res.status(400).json({ mensagem: "user invalido" });
    }

    const roundResult = parseInt(Round);
    if (isNaN(roundResult)) {
      return res.status(400).json({ mensagem: "round invalido" });
    }

    let gemsChange = 0;
    let crownsChange = 0;
    let pointsChange = 0;

    if (roundResult === 1) {
      gemsChange = 100;
      crownsChange = 1;
      pointsChange = 10;
    } else if (roundResult === 0) {
      crownsChange = -1;
      pointsChange = -10;
    }

    const currentCrowns = parseInt(user.userProfile.crowns) || 0;
    const currentTrophies = parseInt(user.userProfile.trophies) || 0;
    const currentSkill = parseInt(user.skillRating) || 0;

    const updatedUserProfile = {
      ...user.userProfile,
      crowns: Math.max(0, currentCrowns + crownsChange),
      trophies: Math.max(0, currentTrophies + pointsChange)
    };

    await UserModel.update(user.stumbleId, {
      crowns: Math.max(0, currentCrowns + crownsChange),
      skillRating: Math.max(0, currentSkill + pointsChange),
      userProfile: updatedUserProfile
    });

    if (gemsChange > 0) {
      await UserModel.addBalance(user.deviceId, "gems", gemsChange);
    }

    // ⭐ XP DA SEASON (SÓ SE GANHAR)
    if (roundResult === 1) {
      const seasonId = 1;

      const foundUser = await UserModel.findByStumbleId(user.stumbleId);

      let userSeasonData = foundUser.tournamentSeasons?.find(
        s => s.seasonId === seasonId
      );

      if (!userSeasonData) {
        userSeasonData = {
          seasonId: seasonId,
          xp: 0,
          claimedAwards: []
        };

        if (!foundUser.tournamentSeasons) {
          foundUser.tournamentSeasons = [userSeasonData];
        } else {
          foundUser.tournamentSeasons.push(userSeasonData);
        }
      }

      userSeasonData.xp += 1;

      await UserModel.update(user.stumbleId, {
        tournamentSeasons: foundUser.tournamentSeasons.map(s =>
          s.seasonId === seasonId ? userSeasonData : s
        )
      });
    }

    const updatedUser = await UserModel.findByStumbleId(user.stumbleId);

    console.log("Finalizei o round do " + user.username);

    res.status(200).json({
      TournamentId,
      Round: roundResult,
      EntryToken,
      SignedPayload,
      CollectedCurrencies: gemsChange > 0 ? ["gems", gemsChange] : [],
      User: updatedUser
    });

  } catch (err) {
    console.error("erro ao finalizar round de tourx:", err);
    res.status(500).json({ mensagem: "erro interno do servidor" });
  }
}

static async getSeasonProgress(req, res) {
    try {
      const { seasonId } = req.params;
      const { user } = req;

      const foundUser = await UserModel.findByStumbleId(user.stumbleId);

      if (!foundUser) {
        return res.status(404).json("putz vc n existe");
      }

      let userSeasonData = foundUser.tournamentSeasons?.find(season =>
        season.seasonId === parseInt(seasonId)
      );

      if (!userSeasonData) {
        userSeasonData = {
          seasonId: parseInt(seasonId),
          xp: 0,
          claimedAwards: []
        };

        if (!foundUser.tournamentSeasons) {
          foundUser.tournamentSeasons = [userSeasonData];
        } else {
          foundUser.tournamentSeasons.push(userSeasonData);
        }

        await UserModel.update(user.stumbleId, {
          tournamentSeasons: foundUser.tournamentSeasons
        });
      }

      const seasonProgress = {
        seasonId: parseInt(seasonId),
        userId: foundUser.id,
        xp: userSeasonData.xp,
        claimedAwards: userSeasonData.claimedAwards
      };

      res.status(200).json(seasonProgress);

    } catch (err) {
      Console.error('Tournament', 'Get season progress error:', err);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async claimSeasonReward(req, res) {
    try {
      const { seasonId, awardId } = req.params;
      const { user } = req;

      const foundUser = await UserModel.findByStumbleId(user.stumbleId);
      if (!foundUser) {
        return res.status(404).json({ message: "User not found" });
      }

      const season = TournamentXController.seasons.find(s => s.id === parseInt(seasonId));
      if (!season) {
        return res.status(404).json({ message: "Season not found" });
      }

      const award = season.awards.find(a => a.awardId === parseInt(awardId));
      if (!award) {
        return res.status(404).json({ message: "Award not found" });
      }

      let userSeasonData = foundUser.tournamentSeasons?.find(s => s.seasonId === parseInt(seasonId));

      if (!userSeasonData) {
        userSeasonData = {
          seasonId: parseInt(seasonId),
          xp: 0,
          claimedAwards: []
        };

        if (!foundUser.tournamentSeasons) {
          foundUser.tournamentSeasons = [userSeasonData];
        } else {
          foundUser.tournamentSeasons.push(userSeasonData);
        }

        await UserModel.update(user.stumbleId, {
          tournamentSeasons: foundUser.tournamentSeasons
        });
      }

      if (userSeasonData.xp < award.xp) {
        return res.status(400).json({ message: "Insufficient XP to claim this award" });
      }

      if (userSeasonData.claimedAwards.includes(parseInt(awardId))) {
        return res.status(400).json({ message: "Award already claimed" });
      }

      let rewards = [];

      if (award.type === "CURRENCY") {
        const currencyName = award.awardJson.name;
        const currencyReward = {
          amount: award.amount,
          duplicateCurrencyAmount: 0,
          nestedRewards: [],
          sourceType: "TOURNAMENT_SEASON",
          type: "CURRENCY",
          typeInfo: currencyName
        };
        rewards.push(currencyReward);
        await UserModel.addBalance(user.stumbleId, currencyName, award.amount);
      } else if (award.type === "SKIN") {
        const skinId = award.awardJson.id;
        const wheelReward = {
          amount: 1,
          duplicateCurrencyAmount: 0,
          nestedRewards: [
            {
              amount: 1,
              duplicateCurrencyAmount: 0,
              nestedRewards: [],
              sourceType: "UNKNOWN",
              type: "SKIN",
              typeInfo: skinId
            }
          ],
          sourceType: "TOURNAMENT_SEASON",
          type: "WHEEL",
          typeInfo: "TOURNAMENT_SEASON_WHEEL"
        };
        rewards.push(wheelReward);
        await UserModel.addSkin(user.stumbleId, skinId);
      } else if (award.type === "EMOTE") {
        const emoteId = award.awardJson.id;
        const wheelReward = {
          amount: 1,
          duplicateCurrencyAmount: 0,
          nestedRewards: [
            {
              amount: 1,
              duplicateCurrencyAmount: 0,
              nestedRewards: [],
              sourceType: "UNKNOWN",
              type: "EMOTE",
              typeInfo: emoteId
            }
          ],
          sourceType: "TOURNAMENT_SEASON",
          type: "WHEEL",
          typeInfo: "TOURNAMENT_SEASON_WHEEL"
        };
        rewards.push(wheelReward);
        await database.addToUserArray({ stumbleId: user.stumbleId }, 'emotes', emoteId);
      } else if (award.type === "FOOTSTEPS") {
        const footstepId = award.awardJson.id;
        const wheelReward = {
          amount: 1,
          duplicateCurrencyAmount: 0,
          nestedRewards: [
            {
              amount: 1,
              duplicateCurrencyAmount: 0,
              nestedRewards: [],
              sourceType: "UNKNOWN",
              type: "FOOTSTEPS",
              typeInfo: footstepId
            }
          ],
          sourceType: "TOURNAMENT_SEASON",
          type: "WHEEL",
          typeInfo: "TOURNAMENT_SEASON_WHEEL"
        };
        rewards.push(wheelReward);
        await database.addToUserArray({ stumbleId: user.stumbleId }, 'footsteps', footstepId);
      }

      userSeasonData.claimedAwards.push(parseInt(awardId));
      await UserModel.update(user.stumbleId, {
        tournamentSeasons: foundUser.tournamentSeasons.map(s =>
          s.seasonId === parseInt(seasonId) ? userSeasonData : s
        )
      });

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      res.status(200).json({
        User: updatedUser,
        Rewards: rewards
      });

    } catch (err) {
      Console.error("TournamentX", "Error claiming season reward:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  }
  

  static async getPartyInfo(req, res) {
    try {
      const { user } = req;
      const tournamentId = parseInt(req.params.tournamentId);

      const party = await database.collections.Parties.findOne({
        tournamentId: tournamentId,
        "players.stumbleId": user.stumbleId
      });

      if (!party) {
        Console.log("League", `User ${user.username} is not in any party for tournament ${tournamentId}`);
        return res.status(404).json({ message: "nao esta em nenhuma partida" });
      }

      res.status(200).json({
        partyId: party.partyId,
        tournamentId: party.tournamentId,
        players: party.players,
        status: party.status,
        createdAt: party.createdAt
      });
    } catch (err) {
      Console.error("Boss", "Error fetching party info:", err);
      res.status(500).json({ message: "erro interno do servidor" });
    }
  }

  static async cleanupParties() {
    try {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      await database.collections.Parties.deleteMany({
        createdAt: { $lt: oneHourAgo },
        status: { $in: ["waiting", "finished"] }
      });
Console.log("Boss", "Cleaning up old parties");
    } catch (err) {
      Console.error("Boss", "Error cleaning up parties:", err);
    }
  }
}

setInterval(() => {
  TournamentXController.cleanupParties();
}, 30 * 60 * 1000);
module.exports = { TournamentXController };
