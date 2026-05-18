const { success } = require('../Utils/Response.Helper');

class ContractController {
  constructor(message) {
    this.message = message;
  }

  async handleRequest() {
    switch (this.message.Action) {
      case 'SayHello':
        return success({ message: 'Hello World!' });
      default:
        return { error: { code: 400, message: 'Invalid action.' } };
    }
  }
}

module.exports = {
  ContractController
};
