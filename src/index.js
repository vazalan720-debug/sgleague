const { config } = require('./config');
const { Console } = require('./logger');
const { CryptoUtils } = require('./utils/crypto');
const express = require('express');
const { handlePartyUpdate } = require('./routes/party');

const { UserModel } = require('./models/user');
const { authenticate } = require('./middleware/auth');
const { errorControll } = require('./middleware/errors');
const { VerifyPhoton, getAppId } = require('./services/photon');
const { sendShared, sendADM, OnlineCheck } = require('./handlers/misc');

const { UserController } = require('./controllers/user');
const { RoundController } = require('./controllers/round');
const { BattlePassController } = require('./controllers/battlepass');
const { EconomyController } = require('./controllers/economy');
const { AnalyticsController } = require('./controllers/analytics');
const { FriendsController } = require('./controllers/friends');
const { NewsController } = require('./controllers/news');
const { MissionsController } = require('./controllers/missions');
const { TournamentXController } = require('./controllers/tournamentx');
const { MatchmakingController } = require('./controllers/matchmaking');
const { SocialController } = require('./controllers/social');
const { TournamentController } = require('./controllers/tournament');
const { EventsController } = require('./controllers/events');
const { CheatController } = require('./controllers/cheat');
const { CreatorCodeController } = require('./controllers/creatorcode');

const app = express();
const { port: PORT, maintenance: IsMaintenanceActive } = config;

app.disable('x-powered-by');
app.use(express.text({ type: '*/*' }));
app.use((req, res, next) => {
  if (typeof req.body === 'string') {
    try {
      req.body = JSON.parse(req.body);
    } catch {
    }
  }
  next();
});

app.use((req, res, next) => {
  Console.log('HTTP', `${req.method} ${req.originalUrl} <- ${req.ip}`);
  res.on('finish', () => {
    Console.log('HTTP', `${req.method} ${req.originalUrl} -> ${res.statusCode}`);
  });
  next();
});

app.get('/health', async (req, res) => {
  res.status(200).json({ status: 'ok', app: config.appName, version: config.version });
});

app.get('/debug-env', (req, res) => {
  res.json({
    hasToken: Boolean(process.env.GITHUB_TOKEN),
    length: process.env.GITHUB_TOKEN ? process.env.GITHUB_TOKEN.trim().length : 0
  });
});

app.get('/api/mods', async (req, res) => {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    return res.status(500).json({ error: 'Missing GITHUB_TOKEN' });
  }

  const repoApi = 'https://api.github.com/repos/vazalan720-debug/REPOSGL/contents';
  const headers = {
    'User-Agent': 'StumbleBackend/1.0',
    'Accept': 'application/vnd.github.v3+json',
    'Authorization': `Bearer ${token}`
  };

  try {
    const r = await fetch(repoApi, { headers });
    if (!r.ok) {
      const details = await r.text();
      return res.status(r.status).json({ error: `GitHub API error: ${r.status}`, details });
    }

    const files = await r.json();
    if (!Array.isArray(files)) {
      return res.status(502).json({ error: 'Invalid GitHub response' });
    }

    const out = [];
    for (const f of files) {
      if (!f.name?.toLowerCase().endsWith('.dll') || !f.download_url) continue;

      const dl = await fetch(f.download_url, { headers });
      if (!dl.ok) continue;

      const buf = Buffer.from(await dl.arrayBuffer());
      out.push({ name: f.name, base64: buf.toString('base64') });
    }

    return res.json(out);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/party/update', handlePartyUpdate);
app.use(express.json({ limit: '5mb' }));

app.get('/user/tournaments', async (req, res) => {
  try {
    const userId = parseInt(req.query.userId);
    const deviceId = req.query.deviceId;
    if (!userId && !deviceId) return res.status(400).json({ error: 'userId or deviceId required' });
    const user = userId
      ? await UserModel.findById(userId)
      : await UserModel.findByDeviceId(deviceId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ tournamentsWon: user.tournamentsWon ?? 0 });
  } catch (err) {
    Console.error('Tournaments', 'Fetch error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/game-events/me', EventsController.getActive);
app.get('/game-events/list', EventsController.getActive);
app.get('/game-events/all', EventsController.getActive);
app.get('/game-events/v1/list', EventsController.getActive);
app.get('/game-events/v2/list', EventsController.getActive);
app.post('/game-events/join/', EventsController.join);

app.use((req, res, next) => {
  if (IsMaintenanceActive) {
    return res.status(503).json({
      status: 'Maintenance',
      message: 'servers OFF',
    });
  }
  next();
});

app.get('/version/get', (req, res) => {
  const version = '1.6.1';
  const encrypted = CryptoUtils.Encrypt(version);
  res.json(encrypted);
});

app.use(authenticate);

app.get('/photon/auth', VerifyPhoton);
app.post('/photon/auth', VerifyPhoton);
app.get('/photon/get', getAppId);
app.get('/onlinecheck', OnlineCheck);
app.get('/matchmaking/filter', MatchmakingController.getMatchmakingFilter);
app.get('/collection-events/me', (req, res) => res.json({ collectionEvents: [], events: [], CollectionEvents: [], Events: [], gameEvents: [] }));
app.get('/economy/offers/purchased/', (req, res) => res.json({ offers: [], Offers: [], purchasedOffers: [], PurchasedOffers: [], items: [], Items: [] }));
app.post('/user/login', UserController.login);
app.get('/user/config', sendShared);
app.get('/usersettings', UserController.getSettings);
app.post('/user/updateusername', UserController.updateUsername);
app.post('/user/update', UserController.updateUsername);
app.put('/user/v2/updateusername', UserController.updateUsername);
app.get('/user/deleteaccount', UserController.deleteAccount);
app.post('/user/linkplatform', UserController.linkPlatform);
app.post('/user/unlinkplatform', UserController.unlinkPlatform);
app.get('/shared/:version/:type', sendShared);
app.post('/user/profile', UserController.getProfile);
app.post('/user-equipped-cosmetics/update', UserController.updateCosmetics);
app.post('/user/cosmetics/addskin', UserController.addSkin);
app.post('/user/inventory/selection', UserController.setEquippedCosmetic);
app.get('/round/finish/:round', RoundController.finishRound);
app.get('/round/finishv2/:round', RoundController.finishRound);
app.post('/round/finish/v3/:region/:appid/:jwt', RoundController.finishRound);
app.post('/round/customroundfinish/:region/:appid/:naosei', RoundController.finishCustomRound);
app.post('/round/finish/v4/:round', RoundController.finishRoundV4);
app.post('/round/eventfinish/v4/:round', RoundController.finishRoundV4);
app.post('/round/eventfinish/v3/:region/:appid/:jwt/:eventId', RoundController.finishEventRoundV3);
app.get('/battlepass', BattlePassController.getBattlePass);
app.post('/battlepass/claimv3', BattlePassController.claimReward);
app.get('/battlepass/purchasev2', BattlePassController.purchaseBattlePass);
app.post('/battlepass/complete', BattlePassController.completeBattlePass);
app.get('/economy/purchase/:item', EconomyController.purchase);
app.get('/economy/purchasegacha/:itemId/:count', EconomyController.purchaseGasha);
app.get('/economy/purchaseluckyspin', EconomyController.purchaseLuckySpin);
app.get('/economy/purchasedrop/:itemId/:count', EconomyController.purchaseDrop);
app.post('/economy/purchaseluckyspinwheel', EconomyController.purchaseLuckySpinWheel);
app.post('/economy/:currencyType/give/:amount', EconomyController.giveCurrency);
app.get('/missions', MissionsController.getMissions);
app.post('/missions/:missionId/rewards/claim/v2', MissionsController.claimMissionReward);
app.post('/missions/objective/:objectiveId/:milestoneId/rewards/claim/v2', MissionsController.claimMilestoneReward);
app.post('/friends/request/accept', FriendsController.add);
app.delete('/friends/:UserId', FriendsController.remove);
app.get('/friends', FriendsController.list);
app.post('/friends/search', FriendsController.search);
app.post('/friends/request', FriendsController.request);
app.post('/friends/accept', FriendsController.accept);
app.post('/friends/request/decline', FriendsController.reject);
app.post('/friends/cancel', FriendsController.cancel);
app.get('/friends/request', FriendsController.pending);
app.get('/game-events/me', EventsController.getActive);
app.post('/game-events/join/', EventsController.join);
app.get('/user/news', NewsController.GetNews);
app.post('/news', NewsController.CreateNews);
app.post('/analytics', AnalyticsController.analytic);
app.get('/highscore/:type/list/', UserController.getHighscore);
app.get('/social/interactions', SocialController.getInteractions);
app.post('/user/cheat', CheatController.reportCheat);
app.post('/user/creator-codes', CreatorCodeController.support);
app.get('/user/creator-codes', CreatorCodeController.getCreator);
app.get('/admin/autorizados', sendADM);
app.get('/tournamentx/active', TournamentXController.getActive);
app.get('/tournamentx/active/v2', TournamentXController.getActive);
app.get('/tournamentx/seasons', TournamentXController.getSeasons);
app.get('/tournamentx/season/:seasonId/progress', TournamentXController.getSeasonProgress);
app.post('/tournamentx/season/:seasonId/claim/:awardId', TournamentXController.claimSeasonReward);
app.post('/tournamentx/:tournamentId/join', TournamentXController.join);
app.post('/tournamentx/:tournamentId/join/v2', TournamentXController.join);
app.post('/tournamentx/:tournamentId/leave', TournamentXController.leave);
app.post('/tournamentx/:tournamentId/leave/v2', TournamentXController.leave);
app.post('/round/tournament/finish/v2', TournamentXController.finish);

app.get('/api/v1/ping', async (req, res) => {
  res.status(200).send('OK');
});

app.use(errorControll);

app.listen(PORT, () => {
  const currentDate = new Date().toLocaleString().replace(',', ' |');
  console.clear();
  console.clear();
  Console.log(`Server ${config.version}`, `[${config.appName}] | ${currentDate} | ${CryptoUtils.SessionToken()}`);
  Console.log(`Server ${config.version}`, `Current port ${PORT}`);
});
