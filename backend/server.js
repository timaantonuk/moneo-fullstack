import "dotenv/config"
import mongoose from "mongoose"
import { connectDatabase } from "./database.js"
import { createApp } from "./app.js"

const PORT = process.env.PORT || 5050

mongoose.connection.on("error", error => {
  console.error(`MongoDB connection error (${error.name})`)
})
mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected; API requests will return 503 until reconnected")
})

try {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required")
  await connectDatabase(process.env.MONGO_URI)
  console.log("✅ MongoDB Connected")
  createApp().listen(PORT, () => console.log(`✅ Server started on port ${PORT}`))
} catch (error) {
  console.error(`❌ Server startup failed: ${error.message}`)
  await mongoose.disconnect()
  process.exitCode = 1
}
