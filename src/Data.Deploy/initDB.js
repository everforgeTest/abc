const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const settings = require('../settings.json').settings;
const { Tables } = require('../Constants/constants');

class DBInitializer {
  static async init() {
    const dbPath = settings.dbPath;
    const exists = fs.existsSync(dbPath);
    const db = new sqlite3.Database(dbPath);

    function run(db, sql, params = []) {
      return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
          if (err) reject(err);
          else resolve();
        });
      });
    }

    try {
      await run(db, `PRAGMA foreign_keys = ON`);
      await run(db, `CREATE TABLE IF NOT EXISTS ${Tables.ContractVersion} (
        Id INTEGER,
        Version FLOAT NOT NULL,
        Description TEXT,
        CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        LastUpdatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY("Id" AUTOINCREMENT)
      )`);

      await run(db, `CREATE TABLE IF NOT EXISTS ${Tables.ActivityLog} (
        Id INTEGER,
        ActivityType TEXT,
        Message TEXT,
        ExceptionMessage TEXT,
        TimeStamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY("Id" AUTOINCREMENT)
      )`);

      // Prepare dbScripts folder if not exists
      const scriptsDir = path.resolve('./dbScripts');
      if (!fs.existsSync(scriptsDir)) {
        fs.mkdirSync(scriptsDir, { recursive: true });
      }
    } finally {
      db.close();
    }
  }
}

module.exports = {
  DBInitializer
};
