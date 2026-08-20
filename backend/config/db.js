import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // Set a short connection timeout so it fails fast if not running
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.isMockDB = false;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('----------------------------------------------------');
    console.log('WARNING: MongoDB is not running or unreachable.');
    console.log('FALLING BACK TO MOCK IN-MEMORY DATABASE FOR DEMO MODE.');
    console.log('----------------------------------------------------');
    global.isMockDB = true;
  }
};
