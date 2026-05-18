const HotPocket = require('hotpocket-js-client');

async function connect(url, keypair) {
  const pair = keypair || await HotPocket.generateKeys();
  const client = await HotPocket.createClient([url], pair);
  if (!await client.connect()) throw new Error('Connection failed');
  return { client, pair };
}

async function submitRead(client, payload) {
  const buf = await client.submitContractReadRequest(Buffer.from(JSON.stringify(payload)));
  return JSON.parse(buf.toString());
}

async function submitInput(client, payload) {
  await client.submitContractInput(Buffer.from(JSON.stringify(payload)));
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) throw new Error(`Assertion failed: ${message}. Expected ${expected} but got ${actual}`);
}

function assertSuccessResponse(resp) {
  if (!resp || !resp.success) throw new Error(`Expected success response. Got: ${JSON.stringify(resp)}`);
}

function assertErrorResponse(resp, expectedCode) {
  if (!resp || !resp.error) throw new Error(`Expected error response. Got: ${JSON.stringify(resp)}`);
  if (expectedCode && resp.error.code !== expectedCode) throw new Error(`Expected error code ${expectedCode} but got ${resp.error.code}`);
}

module.exports = {
  connect,
  submitRead,
  submitInput,
  assertEqual,
  assertSuccessResponse,
  assertErrorResponse
};
