require('dotenv').config();

const config = {
  appName: 'The Best Backend SG',
  version: process.env.version || '2026/2027',
  port: process.env.PORT || 8080,
  maintenance: false,
};

module.exports = { config };
