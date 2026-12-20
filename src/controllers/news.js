const { database } = require('../database');

class NewsController {

  // GET /news
  static async GetNews(req, res) {
    try {
      const newsList = await database.collections.News
        .find()
        .sort({ timestamp: -1 })
        .toArray();

      const news = newsList.map(news => {
        const ts = news.timestamp;
        const isMs = ts > 9999999999;
        const date = new Date(isMs ? ts : ts * 1000);

        return {
          Header: news.header,
          Message: news.message,
          Date: date.toLocaleString('en-US', {
            timeZone: 'UTC',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
      });

      res.json(news);
    } catch (err) {
      console.error('News Get error:', err);
      res.status(500).json({ message: 'Error fetching news' });
    }
  }

  // POST /news
  static async CreateNews(req, res) {
    try {
      const { header, message } = req.body;

      if (!header || !message) {
        return res.status(400).json({ message: "Header and message required" });
      }

      const news = {
        header,
        message,
        timestamp: Date.now()
      };

      await database.collections.News.insertOne(news);

      res.json({ success: true, news });
    } catch (err) {
      console.error('News Create error:', err);
      res.status(500).json({ message: 'Error creating news' });
    }
  }

}
module.exports = { NewsController };
