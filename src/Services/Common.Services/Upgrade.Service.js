const fs = require('fs');
const path = require('path');
const { SqliteDatabase } = require('./dbHandler');
const { Tables, ContractResponseTypes } = require('../../Constants/constants');
const settings = require('../../settings.json').settings;

class UpgradeService {
  constructor(message) {
    this.message = message;
    this.db = new SqliteDatabase(settings.dbPath);
  }

  async upgradeContract() {
    const { version, description, zipBase64 } = this.message.data;
    this.db.open();
    try {
      let current = await this.db.getLastRecord(Tables.ContractVersion);
      const currentVersion = current ? current.Version : 1.0;
      if (typeof version !== 'number') {
        const err = new Error('Version must be a number.');
        err.code = ContractResponseTypes.BAD_REQUEST;
        throw err;
      }
      if (version <= currentVersion) {
        const err = new Error('Incoming version must be greater than current version.');
        err.code = ContractResponseTypes.FORBIDDEN;
        throw err;
      }

      const zipBuffer = Buffer.from(zipBase64, 'base64');
      fs.writeFileSync(path.resolve(settings.newContractZipFileName), zipBuffer);

      const script = `#!/bin/bash\
\
! command -v unzip &>/dev/null && apt-get update && apt-get install --no-install-recommends -y unzip\
\
ZIP_FILE=\"${settings.newContractZipFileName}\"\
\
unzip -o -d ./ \"$ZIP_FILE\" >>/dev/null\
rm -f \"$ZIP_FILE\" >>/dev/null\
`;
      fs.writeFileSync(path.resolve(settings.postExecutionScriptName), script, { mode: 0o777 });

      const now = new Date().toISOString();
      await this.db.insertValue(Tables.ContractVersion, {
        Version: version,
        Description: description || '',
        CreatedOn: now,
        LastUpdatedOn: now
      });

      return { success: { message: 'Contract upgraded', version } };
    } catch (e) {
      return { error: { code: e.code || ContractResponseTypes.INTERNAL_SERVER_ERROR, message: e.message || 'Upgrade failed.' } };
    } finally {
      this.db.close();
    }
  }
}

module.exports = {
  UpgradeService
};
