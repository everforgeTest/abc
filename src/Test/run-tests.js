const { connect, submitRead, assertSuccessResponse, assertEqual } = require('./test-utils');

(async () => {
  try {
    const { client } = await connect('wss://localhost:8081');
    const resp = await submitRead(client, { Service: 'Contract', Action: 'SayHello' });
    assertSuccessResponse(resp);
    assertEqual(resp.success.message, 'Hello World!', 'SayHello should return Hello World!');
    console.log('All tests passed.');
    process.exit(0);
  } catch (e) {
    console.error('Tests failed:', e);
    process.exit(1);
  }
})();
