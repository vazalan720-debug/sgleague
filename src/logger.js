class Console {
  static log(type, ...args) {
    console.log(`\x1b[34m[${type}]\x1b[0m`, ...args);
  }
  static rooms(type, ...args) {
    console.log(`\x1b[35m[${type}]\x1b[0m`, ...args);
  }
  static warn(type, ...args) {
    console.log(`\x1b[33m[${type}]\x1b[0m`, ...args);
  }
  static error(type, ...args) {
    console.log(`\x1b[31m[${type}]\x1b[0m`, ...args);
  }
}

module.exports = { Console };
