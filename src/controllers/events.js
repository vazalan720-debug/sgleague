const { Console } = require('../logger');
const { getSharedData, SharedData } = require('../data/shared');

class EventsController {
  static async getActive(req, res) {
    try {
      const now = new Date();
      const past = new Date(now.getTime() - 86400000);
      const future = new Date(now.getTime() + 86400000 * 30);

      const customEvent = {
        Id: "disco_fever_event",
        Name: "Disco Fever: MrBeast",
        Description: "Dance for your life in Disco Drop! Be the last one standing!",
        DescriptionTitle: "Disco Fever",
        StartDateTime: past.toISOString(),
        EndDateTime: future.toISOString(),
        CollectRewardsEndDateTime: future.toISOString(),
        PreviewDateTime: past.toISOString(),
        Visible: true,
        Type: "PLAYABLE",
        BotsDisabled: true,
        CustomPartyAllowed: true,
        Players: 1,
        TeamPlayers: 1,
        MinMatchmakingSeconds: 15,
        MinVersion: "0.1",
        Platforms: ["ios", "android", "web", "steam"]
      };

      const baseEvents = Array.isArray(SharedData.GameEvents) ? SharedData.GameEvents : [];
      const events = baseEvents.map(e => ({
        ...e,
        StartDateTime: past.toISOString(),
        EndDateTime: future.toISOString(),
        Platforms: ["ios", "android", "web", "steam"],
        Visible: true
      }));

      if (!events.find(e => e.Id === customEvent.Id)) {
        events.unshift(customEvent);
      }

      const response = { 
        gameEvents: events,
        events: events,
        GameEvents: events,
        Events: events
      };

      return res.status(200).json(response); // <-- FALTAVA ISSO

    } catch (err) {
      Console.error("GameEvents", "Error:", err);
      return res.status(500).json({ message: "internal error" });
    }
  } // <-- FECHA getActive

  static async join(req, res) {
    try {
      const { user } = req;
      const { EventId } = req.body || {};

      if (!EventId) {
        Console.log("GameEvents", `User ${user?.username || "Unknown"} missing EventId`);
        return res.status(400).json({ message: "eventid required" });
      }

      const liveData = getSharedData();
      const events = liveData.GameEvents || [];
      const event = events.find(e => e.Id === EventId);

      if (!event) {
        return res.status(404).json({ message: "evento nao encontrado" });
      }

      const now = new Date();
      const start = new Date(event.StartDateTime);
      const end = new Date(event.EndDateTime);

      if (!(start <= now && now <= end)) {
        return res.status(400).json({ message: "evento nao esta ativo" });
      }

      return res.status(200).json({
        EventId,
        status: "joined"
      });

    } catch (err) {
      Console.error("GameEvents", "Error:", err);
      return res.status(500).json({ message: "internal error" });
    }
  }
}
module.exports = { EventsController };
