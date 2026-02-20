const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Connexion à MongoDB
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);
    console.log(`📦 Base de données: ${conn.connection.name}`);
    
  } catch (error) {
    console.error(`❌ Erreur de connexion MongoDB: ${error.message}`);
    
    // Messages d'aide selon le type d'erreur
    if (error.message.includes('ECONNREFUSED')) {
      console.error('\n💡 Solution: MongoDB n\'est pas démarré');
      console.error('   → Vérifie que MongoDB tourne localement');
      console.error('   → Ou utilise MongoDB Atlas (cloud)');
    }
    
    if (error.message.includes('authentication')) {
      console.error('\n💡 Solution: Problème d\'authentification');
      console.error('   → Vérifie ton MONGODB_URI dans .env');
      console.error('   → Vérifie username et password');
    }

    if (error.message.includes('MongoServerSelectionError')) {
      console.error('\n💡 Solution: Impossible de joindre MongoDB');
      console.error('   → Vérifie ton URI de connexion');
      console.error('   → Vérifie ta connexion internet (si Atlas)');
      console.error('   → Vérifie que ton IP est whitelistée (Atlas)');
    }
    
    // Arrête le serveur si la connexion échoue
    process.exit(1);
  }
};

// Événements de connexion MongoDB
mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB déconnecté');
});

mongoose.connection.on('error', (err) => {
  console.error(`❌ Erreur MongoDB: ${err}`);
});

mongoose.connection.on('reconnected', () => {
  console.log('🔄 Reconnecté à MongoDB');
});

module.exports = connectDB;