import mongoose from "mongoose"
import { setTimeout as delay } from "node:timers/promises"

// Requests must never wait in Mongoose's queue while the database is offline.
mongoose.set("bufferCommands", false)

export async function connectDatabase(uri, { attempts = 5, retryDelayMS = 5000 } = {}) {
  if (!uri) throw new Error("MONGO_URI is required")

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        heartbeatFrequencyMS: 5000,
      })
      return
    } catch (error) {
      // Mongoose does not automatically retry an initial connection failure.
      // Driver messages can contain credentials, so log the error type only.
      console.error(`MongoDB connection attempt ${attempt}/${attempts} failed (${error.name})`)
      if (attempt === attempts) throw new Error("MongoDB connection failed after retries")
      await delay(retryDelayMS)
    }
  }
}
