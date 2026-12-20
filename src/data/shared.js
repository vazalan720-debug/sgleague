const fs = require('fs');
const path = require('path');

const SharedData = require('../../shared.json');

function getSharedData() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'shared.json'), 'utf8'));
  } catch (e) {
    return SharedData;
  }
}

module.exports = { getSharedData, SharedData };
