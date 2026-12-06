import mongoose from "mongoose";
import pino from "pino";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });

let isConnected = false;

export async function connectMongo(): Promise<typeof mongoose | null> {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const mongoUri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/paywatch_billing";

  try {
    mongoose.set("strictQuery", false);

    mongoose.connection.on("connected", () => {
      isConnected = true;
      logger.info({ uri: mongoUri.split("@").pop() }, "MongoDB connection established for Billing domain");
    });

    mongoose.connection.on("error", (err) => {
      logger.error({ err: err.message }, "MongoDB connection error in Billing domain");
    });

    mongoose.connection.on("disconnected", () => {
      isConnected = false;
      logger.warn("MongoDB disconnected");
    });

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000,
      autoIndex: true,
    });

    isConnected = true;
    return mongoose;
  } catch (error: any) {
    logger.warn(
      { error: error.message },
      "MongoDB server connection unavailable or timed out; billing repository in-memory fallback active"
    );
    isConnected = false;
    return null;
  }
}

export async function disconnectMongo(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
    logger.info("MongoDB connection closed");
  }
}

export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export default mongoose;
