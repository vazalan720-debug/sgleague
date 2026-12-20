const { database } = require('../database');
const { Console } = require('../logger');

class SocialController {
  static async getInteractions(req, res) {
    try {
      const { user } = req;

      const friendIds = Array.isArray(user.friends) ? user.friends : [];
      const receivedRequests = Array.isArray(user.receivedFriendRequests) ? user.receivedFriendRequests : [];
      const receivedPartyInvites = Array.isArray(user.receivedPartyInvites) ? user.receivedPartyInvites : [];

      const friends = await database.collections.Users.find({ 
        stumbleId: { $in: friendIds } 
      }).project({ 
        id: 1,
        username: 1, 
        stumbleId: 1, 
        country: 1, 
        skillRating: 1,
        crowns: 1,
        experience: 1,
        equippedCosmetics: 1,
        lastLogin: 1
      }).toArray();

      const friendProfiles = friends.map(friend => ({
        userId: friend.id || 0,
        userName: friend.username || 'Unknown',
        title: "",
        country: friend.country || 'Unknown',
        trophies: friend.skillRating || 0,
        crowns: friend.crowns || 0,
        experience: friend.experience || 0,
        hiddenRating: Math.floor((friend.skillRating || 0) / 10),
        isOnline: true,
        lastSeenDate: friend.lastLogin ? friend.lastLogin.toISOString() : new Date().toISOString(),
        skin: friend.equippedCosmetics?.skin || 'SKIN1',
        nativePlatformName: "android",
        ranked: {
          currentSeasonId: "LIVE_RANKED_SEASON_12",
          currentRankId: 0,
          currentTierIndex: 0
        },
        flags: 0
      }));

      const pendingUsers = await database.collections.Users.find({
        stumbleId: { $in: receivedRequests }
      }).project({
        id: 1,
        username: 1,
        country: 1,
        skillRating: 1,
        crowns: 1,
        experience: 1,
        equippedCosmetics: 1,
        lastLogin: 1
      }).toArray();

      const friendRequestProfiles = pendingUsers.map(u => ({
        userId: u.id || 0,
        userName: u.username || 'Unknown',
        title: "",
        country: u.country || 'Unknown',
        trophies: u.skillRating || 0,
        crowns: u.crowns || 0,
        experience: u.experience || 0,
        hiddenRating: Math.floor((u.skillRating || 0) / 10),
        isOnline: true,
        lastSeenDate: u.lastLogin ? u.lastLogin.toISOString() : new Date().toISOString(),
        skin: u.equippedCosmetics?.skin || 'SKIN1',
        nativePlatformName: "android",
        ranked: {
          currentSeasonId: "LIVE_RANKED_SEASON_12",
          currentRankId: 0,
          currentTierIndex: 0
        },
        flags: 0
      }));

      const excludeIds = [...friendIds, ...receivedRequests, user.stumbleId].filter(id => id);

      const recommendedUsers = await database.collections.Users.aggregate([
        { 
          $match: { 
            stumbleId: { 
              $exists: true,
              $nin: excludeIds.length > 0 ? excludeIds : ['non-existent-id'] 
            },
            country: { $exists: true }
          }
        },
        { $sample: { size: 5 } },
        { $project: {
          id: 1,
          username: 1,
          country: 1,
          skillRating: 1,
          crowns: 1,
          experience: 1,
          equippedCosmetics: 1,
          lastLogin: 1
        }}
      ]).toArray();

      const recommendedProfiles = recommendedUsers.map(u => {
        const tags = [];
        if (u.country === user.country) tags.push("SAME_COUNTRY");
        if (Math.abs((u.skillRating || 0) - (user.skillRating || 0)) < 200) {
          tags.push("SIMILAR_SKILL");
        }

        return {
          tags: tags.length > 0 ? tags : ["SIMILAR_SKILL"],
          userProfile: {
            userId: u.id || 0,
            userName: u.username || 'Unknown',
            title: "",
            country: u.country || 'Unknown',
            trophies: u.skillRating || 0,
            crowns: u.crowns || 0,
            experience: u.experience || 0,
            hiddenRating: Math.floor((u.skillRating || 0) / 10),
            isOnline: true,
            lastSeenDate: u.lastLogin ? u.lastLogin.toISOString() : new Date().toISOString(),
            skin: u.equippedCosmetics?.skin || 'SKIN1',
            nativePlatformName: "android",
            ranked: {
              currentSeasonId: "LIVE_RANKED_SEASON_12",
              currentRankId: 0,
              currentTierIndex: 0
            },
            flags: 0
          }
        };
      });

      const partyInviteDetails = await Promise.all(
        receivedPartyInvites.map(async (invite) => {
          const fromUser = await database.collections.Users.findOne({ stumbleId: invite.fromStumbleId });
          return {
            fromUserId: invite.fromUserId,
            fromUsername: invite.fromUsername,
            fromStumbleId: invite.fromStumbleId,
            sentAt: invite.sentAt,
            fromUserProfile: fromUser ? {
              userId: fromUser.id || 0,
              userName: fromUser.username || 'Unknown',
              title: "",
              country: fromUser.country || 'Unknown',
              trophies: fromUser.skillRating || 0,
              crowns: fromUser.crowns || 0,
              experience: fromUser.experience || 0,
              hiddenRating: Math.floor((fromUser.skillRating || 0) / 10),
              isOnline: true,
              lastSeenDate: fromUser.lastLogin ? fromUser.lastLogin.toISOString() : new Date().toISOString(),
              skin: fromUser.equippedCosmetics?.skin || 'SKIN1',
              nativePlatformName: "android",
              ranked: {
                currentSeasonId: "LIVE_RANKED_SEASON_12",
                currentRankId: 0,
                currentTierIndex: 0
              },
              flags: 0
            } : null
          };
        })
      );

      res.status(200).json({
        friends: friendProfiles,
        friendRequests: friendRequestProfiles,
        partyInvites: partyInviteDetails,
        recommendedFriends: recommendedProfiles
      });

    } catch (err) {
      Console.error('Social', 'Get interactions error:', err);
      Console.log('Social', 'Error details:', err);
      res.status(500).json({
        message: 'erro interno',
        error: err.message 
      });
    }
  }
}
module.exports = { SocialController };
