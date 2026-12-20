const app = require('./app');
const config = require('./config');
const { connectDB } = require('./db');

connectDB(config.mongoUri)
  .then(() => {
    app.listen(config.port, () => console.log(`LawFlow API listening on http://localhost:${config.port}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
