// Creates the administrator account from ADMIN_EMAIL / ADMIN_PASSWORD (run once: npm run seed:admin).
const bcrypt = require('bcryptjs');
const config = require('./config');
const { connectDB, disconnectDB } = require('./db');
const { User } = require('./models');

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env');

  await connectDB(config.mongoUri);
  const passwordHash = await bcrypt.hash(password, 10);
  await User.findOneAndUpdate(
    { email },
    { name: 'Administrator', email, passwordHash, role: 'admin' },
    { upsert: true, setDefaultsOnInsert: true }
  );
  console.log(`Administrator ready: ${email}`);
  await disconnectDB();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
