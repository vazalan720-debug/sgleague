const { database } = require('../database');
const { UserModel } = require('../models/user');
const { Console } = require('../logger');

class FriendsController {
  static async add(req, res) {
    try {
      const { UserId } = req.body;
      const { user } = req;

      if (!UserId) return res.status(400).json({ message: 'UserId is required' });

      const friend = await UserModel.findById(UserId);
      if (!friend) return res.status(404).json({ message: 'User not found' });

      if (user.friends.includes(friend.stumbleId)) {
        return res.status(409).json({ message: 'Already friends' });
      }

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        { $addToSet: { friends: friend.stumbleId } }
      );

      await database.collections.Users.updateOne(
        { stumbleId: friend.stumbleId },
        { $addToSet: { friends: user.stumbleId } }
      );

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      return res.status(200).json(updatedUser.userProfile);
    } catch (err) {
      console.error('Friends Add error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async request(req, res) {
    try {
      const { UserId } = req.body;
      const { user } = req;

      if (!UserId) return res.status(400).json({ message: 'UserId is required' });

      const toUser = await UserModel.findById(UserId);
      if (!toUser) return res.status(404).json({ message: 'User not found' });

      if (user.sentFriendRequests.includes(toUser.stumbleId)) {
        return res.status(409).json({ message: 'Request already sent' });
      }

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        { $addToSet: { sentFriendRequests: toUser.stumbleId } }
      );

      await database.collections.Users.updateOne(
        { stumbleId: toUser.stumbleId },
        { $addToSet: { receivedFriendRequests: user.stumbleId } }
      );

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      return res.status(200).json(updatedUser.userProfile);
    } catch (err) {
      console.error('Friends Request error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async accept(req, res) {
    try {
      const { UserId } = req.body;
      const { user } = req;

      if (!UserId) return res.status(400).json({ message: 'UserId is required' });

      const fromUser = await UserModel.findById(UserId);
      if (!fromUser) return res.status(404).json({ message: 'User not found' });

      if (!user.receivedFriendRequests.includes(fromUser.stumbleId)) {
        return res.status(404).json({ message: 'No friend request found' });
      }

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        {
          $pull: { receivedFriendRequests: fromUser.stumbleId },
          $addToSet: { friends: fromUser.stumbleId }
        }
      );

      await database.collections.Users.updateOne(
        { stumbleId: fromUser.stumbleId },
        {
          $pull: { sentFriendRequests: user.stumbleId },
          $addToSet: { friends: user.stumbleId }
        }
      );

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      return res.status(200).json(updatedUser.userProfile);
    } catch (err) {
      console.error('Friends Accept error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async reject(req, res) {
    try {
      const { UserId } = req.body;
      const { user } = req;

      if (!UserId) return res.status(400).json({ message: 'UserId is required' });

      const fromUser = await UserModel.findById(UserId);
      if (!fromUser) return res.status(404).json({ message: 'User not found' });

      if (!user.receivedFriendRequests.includes(fromUser.stumbleId)) {
        return res.status(404).json({ message: 'No friend request found' });
      }

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        { $pull: { receivedFriendRequests: fromUser.stumbleId } }
      );

      await database.collections.Users.updateOne(
        { stumbleId: fromUser.stumbleId },
        { $pull: { sentFriendRequests: user.stumbleId } }
      );

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      return res.status(200).json(updatedUser.userProfile);
    } catch (err) {
      console.error('Friends Reject error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async cancel(req, res) {
    try {
      const { UserId } = req.body;
      const { user } = req;

      if (!UserId) return res.status(400).json({ message: 'UserId is required' });

      const toUser = await UserModel.findById(UserId);
      if (!toUser) return res.status(404).json({ message: 'User not found' });

      if (!user.sentFriendRequests.includes(toUser.stumbleId)) {
        return res.status(404).json({ message: 'No friend request found' });
      }

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        { $pull: { sentFriendRequests: toUser.stumbleId } }
      );

      await database.collections.Users.updateOne(
        { stumbleId: toUser.stumbleId },
        { $pull: { receivedFriendRequests: user.stumbleId } }
      );

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      return res.status(200).json(updatedUser.userProfile);
    } catch (err) {
      console.error('Friends Cancel error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

static async list(req, res) {
    try {
      const { user } = req;
      const ONLINE_THRESHOLD = 15 * 60 * 1000; // 15 minutos
      const now = new Date();

      const friends = await database.collections.Users.find({
        stumbleId: { $in: user.friends || [] }
      }).project({
        userProfile: 1,
        lastLogin: 1
      }).toArray();

      const friendsWithOnlineStatus = friends.map(f => {
        const lastLogin = f.lastLogin ? new Date(f.lastLogin) : null;
        const isOnline = lastLogin && (now - lastLogin) < ONLINE_THRESHOLD;
        
        return {
          ...f.userProfile,
          isOnline: isOnline
        };
      });

      return res.status(200).json({friends: friendsWithOnlineStatus});
    } catch (err) {
      console.error('Friends List error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async pending(req, res) {
    try {
      const { user } = req;

      const pendingUsers = await database.collections.Users.find({
        stumbleId: { $in: user.receivedFriendRequests || [] }
      }).project({
        userProfile: 1
      }).toArray();

      return res.status(200).json(pendingUsers.map(u => u.userProfile));
    } catch (err) {
      Console.error('Friends', 'Friends Pending error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async remove(req, res) {
    try {
      const { UserId } = req.params;
      const { user } = req;

      if (!UserId) return res.status(400).json({ message: 'UserId is required' });

      const friend = await UserModel.findById(UserId);
      if (!friend) return res.status(404).json({ message: 'User not found' });

      if (!user.friends.includes(friend.stumbleId)) {
        return res.status(404).json({ message: 'Not friends' });
      }

      await database.collections.Users.updateOne(
        { stumbleId: user.stumbleId },
        { $pull: { friends: friend.stumbleId } }
      );

      await database.collections.Users.updateOne(
        { stumbleId: friend.stumbleId },
        { $pull: { friends: user.stumbleId } }
      );

      const updatedUser = await UserModel.findByStumbleId(user.stumbleId);
      return res.status(200).json(updatedUser.userProfile);
    } catch (err) {
      Console.error('Friends', 'Friends Remove error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  static async search(req, res) {
    try {
      const { UserName } = req.body;

      if (!UserName || UserName.length < 3) {
        Console.log("Friends", `Invalid UserName: ${UserName}`);
        return res.status(400).json({ message: 'UserName must be at least 3 characters' });
      }

      const user = await database.collections.Users.findOne(
        { username: { $regex: UserName, $options: 'i' } },
        { projection: { userProfile: 1 } }
      );

      if (!user) {
        Console.log("Friends", `User not found: ${UserName}`);
        return res.status(404).json({ message: 'User not found' });
      }

      return res.status(200).json(user.userProfile);
    } catch (err) {
      Console.error('Friends', 'Friends Search error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }
}
module.exports = { FriendsController };
