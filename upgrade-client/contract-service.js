const HotPocket = require('hotpocket-js-client');

class ContractService {
  constructor(servers, keypair) {
    this.servers = servers;
    this.keypair = keypair; // { publicKey: Uint8Array, privateKey: Uint8Array }
    this.client = null;
    this.promiseMap = new Map();
  }

  async init() {
    if (!this.keypair) throw new Error('Keypair is required.');
    this.client = await HotPocket.createClient(this.servers, this.keypair);

    this.client.on(HotPocket.events.connectionChange, (server, action) => {
      console.log(server + ' ' + action);
    });

    this.client.on(HotPocket.events.disconnect, () => {
      console.log('Disconnected');
    });

    this.client.on(HotPocket.events.contractOutput, (out) => {
      out.outputs.forEach((o) => {
        try {
          const resp = JSON.parse(o);
          const pId = resp.promiseId;
          if (pId && this.promiseMap.has(pId)) {
            const { resolve, reject } = this.promiseMap.get(pId);
            if (resp.error) reject(resp.error);
            else resolve(resp.success);
            this.promiseMap.delete(pId);
          }
        } catch (_) {}
      });
    });

    if (!await this.client.connect()) throw new Error('Connection failed.');
    return true;
  }

  async submitInput(payload) {
    const promiseId = this._uid();
    const msg = JSON.stringify({ promiseId, ...payload });
    const p = new Promise((resolve, reject) => {
      this.promiseMap.set(promiseId, { resolve, reject });
    });
    await this.client.submitContractInput(Buffer.from(msg));
    return p;
  }

  _uid() {
    return Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2);
  }
}

module.exports = ContractService;
