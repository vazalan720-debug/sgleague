const { Console } = require('../logger');
const { getSharedData } = require('../data/shared');

async function sendShared(req, res) {
  try {
    Console.log("Shared", "Sending shared to someone player");
    return res.json(getSharedData());
  } catch (error) {
    Console.error("Shared", "Error sending shared:", error);
    return res.status(500).json({ error: "Error generating payload" });
  }
}

async function sendADM(req, res) {
  const admins = [1];
  const id = parseInt(req.query.id);

  if (!id) {
    return res.status(400).json("ERROR");
  }

  if (admins.includes(id)) {
    return res.status(200).json("OK");
  } else {
    return res.status(403).json("FORBIDDEN");
  }
}

async function OnlineCheck(req, res) {
  res.status(200).send("OK");
}
module.exports = { sendShared, sendADM, OnlineCheck };
