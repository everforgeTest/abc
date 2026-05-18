const { UpgradeService } = require('../Services/Common.Services/Upgrade.Service');
const { ENV } = require('../Constants/Config');
const { ContractResponseTypes } = require('../Constants/constants');
const { verifyEd25519Detached } = require('../Utils/Crypto.Helper');

function isMaintainer(userPubKeyHex) {
  const expected = (ENV.MAINTAINER_PUBKEY || '').toLowerCase();
  if (!expected || expected.length === 0) return false;
  return (userPubKeyHex || '').toLowerCase() === expected;
}

class UpgradeController {
  constructor(message, user) {
    this.message = message;
    this.user = user;
    this.service = new UpgradeService(message);
  }

  async handleRequest() {
    try {
      if (this.message.Action !== 'UpgradeContract') {
        return { error: { code: ContractResponseTypes.BAD_REQUEST, message: 'Invalid action.' } };
      }

      const userPubKey = this.user && this.user.pubKey ? this.user.pubKey : '';
      if (!isMaintainer(userPubKey)) {
        return { error: { code: ContractResponseTypes.UNAUTHORIZED, message: 'Unauthorized' } };
      }

      const { zipBase64, zipSignatureHex, version, description } = this.message.data || {};
      if (!zipBase64 || !zipSignatureHex) {
        return { error: { code: ContractResponseTypes.BAD_REQUEST, message: 'Missing zipBase64 or zipSignatureHex' } };
      }

      const zipBuf = Buffer.from(zipBase64, 'base64');
      const verified = verifyEd25519Detached(zipBuf, zipSignatureHex, userPubKey);
      if (!verified) {
        return { error: { code: ContractResponseTypes.UNAUTHORIZED, message: 'Signature verification failed' } };
      }

      // Forward to service after dual auth succeeds
      return await this.service.upgradeContract({ version, description, zipBase64 });
    } catch (e) {
      return { error: { code: ContractResponseTypes.INTERNAL_SERVER_ERROR, message: e.message || 'Failed to process upgrade.' } };
    }
  }
}

module.exports = {
  UpgradeController
};
