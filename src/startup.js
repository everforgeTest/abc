const HotPocket = require('hotpocket-nodejs-contract');
const { Controller } = require('./controller');
const { DBInitializer } = require('./Data.Deploy/initDB');
const { SharedService } = require('./Services/Common.Services/SharedService');

const contract = async (ctx) => {
  console.log('HelloWorld contract is running.');

  SharedService.context = ctx;

  try {
    await DBInitializer.init();
  } catch (e) {
    console.error('DB init failed:', e);
  }

  const controller = new Controller();

  for (const user of ctx.users.list()) {
    for (const input of user.inputs) {
      const buf = await ctx.users.read(input);
      let message = null;
      try {
        message = JSON.parse(buf);
      } catch (e) {
        try {
          message = JSON.parse(buf.toString('utf8'));
        } catch (_) {
          message = null;
        }
      }

      await controller.handleRequest(user, message, ctx.readonly);
    }
  }
};

const hpc = new HotPocket.Contract();
hpc.init(contract);
