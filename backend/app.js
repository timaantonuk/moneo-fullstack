import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import authRoutes from "./routes/auth.js"
import checkAuth from "./middleware/authMiddleware.js"
import transactionRoutes from "./routes/transactions.js"
import goalRoutes from "./routes/goals.js"
import profileRoutes from "./routes/profile.js"
import errorHandler from "./middleware/errorHandler.js"

export function createApp(connection = mongoose.connection) {
  const app = express()

  app.use(cors())
  app.use(express.json())

  const requireDatabase = (req, res, next) => {
    if (connection.readyState !== 1) {
      res.set("Retry-After", "5")
      return res.status(503).json({ message: "Database temporarily unavailable. Please try again shortly." })
    }
    next()
  }

  app.get("/", requireDatabase, (req, res) => {
    res.send("API is working! 🚀")
  })
  app.get("/healthz", requireDatabase, (req, res) => {
    res.json({ status: "ok", database: "connected" })
  })

  app.use("/api", requireDatabase)
  app.use("/api/auth", authRoutes)
  app.use("/api/transactions", transactionRoutes)
  app.use("/api/goals", goalRoutes)
  app.use("/api/profile", profileRoutes)
  app.get("/api/protected", checkAuth, (req, res) => {
    res.json({ message: "This is a protected route", userId: req.userId })
  })
  app.use(errorHandler)

  return app
}
