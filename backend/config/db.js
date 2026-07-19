const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const logger = require('./logger');

let mongoServer;

const connectDB = async () => {
  try {
    const connUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smarthire';
    logger.info(`Attempting to connect to MongoDB...`);
    
    try {
      // Connect with a 2-second timeout to quickly fall back if MongoDB isn't running
      const conn = await mongoose.connect(connUri, { serverSelectionTimeoutMS: 2000 });
      logger.info(`MongoDB Connected: ${conn.connection.host}`);
    } catch (connectionError) {
      logger.warn(`Local MongoDB connection failed: ${connectionError.message}`);
      logger.info('Initializing in-memory MongoDB Server (MongoMemoryServer) for zero-setup demo...');
      
      // Start in-memory mongo server
      mongoServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoServer.getUri();
      
      const conn = await mongoose.connect(inMemoryUri);
      logger.info(`In-Memory MongoDB Connected: ${conn.connection.host}`);
      logger.info('💡 TIP: The application is running in zero-setup mode. Data will be saved in memory and reset if you restart the server.');
    }
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
