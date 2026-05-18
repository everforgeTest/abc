const fs = require('fs');
const nacl = require('tweetnacl');
const ContractService = require('./contract-service');

// Usage: node index.js <contractUrl> <zipFilePath> <privateKeyHex> <version> <description>
const contractUrl = process.argv[2];
const filepath = process.argv[3];
const privateKeyHex = process.argv[4];
const version = parseFloat(process.argv[5]);
const description = process.argv[6] || '';

function hexToUint8(hex) {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  const arr = new Uint8Array(clean.length / 2);
  for (let i = 0; i < arr.length; i++) arr[i] = parseInt(clean.substr(i * 2, 2), 16);
  return arr;
}

function deriveKeypairFromHexSecret(secretHex) {
  const raw = hexToUint8(secretHex);
  let keypair;
  if (raw.length === 64) {
    keypair = nacl.sign.keyPair.fromSecretKey(raw);
  } else if (raw.length === 32) {
    keypair = nacl.sign.keyPair.fromSeed(raw);
  } else {
    throw new Error('Invalid Ed25519 private key length. Expected 32-byte seed or 64-byte secret key in hex.');
  }
  return { publicKey: keypair.publicKey, privateKey: keypair.secretKey };
}

(async () => {
  try {
    if (!contractUrl || !filepath || !privateKeyHex || !version) {
      console.log('Usage: node index.js <contractUrl> <zipFilePath> <privateKeyHex> <version> <description>');
      process.exit(1);
    }

    const keypair = deriveKeypairFromHexSecret(privateKeyHex);
    const service = new ContractService([contractUrl], keypair);
    await service.init();

    const zipBuffer = fs.readFileSync(filepath);
    const signature = nacl.sign.detached(new Uint8Array(zipBuffer), keypair.privateKey);

    const toHex = (u8) => Array.from(u8).map(b => b.toString(16).padStart(2, '0')).join('');

    const payload = {
      Service: 'Upgrade',
      Action: 'UpgradeContract',
      data: {
        version,
        description,
        zipBase64: zipBuffer.toString('base64'),
        zipSignatureHex: toHex(signature)
      }
    };

    const res = await service.submitInput(payload);
    console.log('Upgrade response:', res);
    process.exit(0);
  } catch (e) {
    console.error('Upgrade failed:', e);
    process.exit(1);
  }
})();
