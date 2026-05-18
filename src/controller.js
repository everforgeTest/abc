const { ServiceTypes } = require('./Constants/constants');
const { ContractController } = require('./Controllers/Contract.Controller');
const { UpgradeController } = require('./Controllers/Upgrade.Controller');

class Controller {
  async handleRequest(user, message, isReadOnly) {
    let result = {};

    if (message && typeof message === 'object') {
      try {
        switch ((message.Service || '').toString()) {
          case ServiceTypes.CONTRACT:
            result = await new ContractController(message).handleRequest();
            break;
          case ServiceTypes.UPGRADE:
            result = await new UpgradeController(message, user).handleRequest();
            break;
          default:
            result = { error: { code: 400, message: 'Unknown service.' } };
            break;
        }
      } catch (e) {
        result = { error: { code: 500, message: e.message || 'Unhandled error.' } };
      }
    } else {
      result = { error: { code: 400, message: 'Invalid message format.' } };
    }

    // Send response back to client
    await this.sendOutput(user, message && message.promiseId ? { promiseId: message.promiseId, ...result } : result);
  }

  async sendOutput(user, response) {
    try {
      await user.send(response);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Failed to send response:', e);
    }
  }
}

module.exports = {
  Controller
};
