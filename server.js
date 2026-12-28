const app = require('./server/app');
const { initDb, resolveDbPath } = require('./server/db');

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  initDb()
    .then(() => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`⚡ Velocart running on http://localhost:${PORT}`);
        console.log(`🗄️  SQLite DB path: ${resolveDbPath()}`);
        console.log(`🔐 Admin login: admin@gmail.com / Admin@123`);
      });
    })
    .catch((err) => {
      console.error('Failed to start Velocart:', err);
      process.exit(1);
    });
}

module.exports = app;
