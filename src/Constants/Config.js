const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  const env = {};
  try {
    const res = fs.readFileSync(envPath, 'utf8');
    res.split('\
').forEach((line) => {
      if (!line || line.trim().length === 0 || line.trim().startsWith('#')) return;
      const [key] = line.split('=');
      const val = line.replace(`${key}=`, '').trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        env[key] = val.slice(1, -1);
      } else {
        env[key] = val;
      }
    });
  } catch (e) {
    // .env might not exist at build-time. It's copied to dist during deploy.
  }
  return env;
}

const ENV = loadEnv();

module.exports = {
  ENV
};
