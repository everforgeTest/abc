const nacl = require('tweetnacl');

function hexToUint8(hex) {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  const arr = new Uint8Array(clean.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(clean.substr(i * 2, 2), 16);
  }
  return arr;
}

function verifyEd25519Detached(messageBuffer, signatureHex, publicKeyHex) {
  const sig = hexToUint8(signatureHex);
  const pk = hexToUint8(publicKeyHex);
  return nacl.sign.detached.verify(new Uint8Array(messageBuffer), sig, pk);
}

module.exports = {
  hexToUint8,
  verifyEd25519Detached
};
