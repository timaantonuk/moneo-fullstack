import test from "node:test"
import assert from "node:assert/strict"
import { once } from "node:events"
import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import { connectDatabase } from "../database.js"
import { createApp } from "../app.js"
import User from "../models/User.js"

async function serve(t, connection) {
  const server = createApp(connection).listen(0, "127.0.0.1")
  await once(server, "listening")
  t.after(() => new Promise(resolve => server.close(resolve)))
  return `http://127.0.0.1:${server.address().port}`
}

const post = (url, body) => fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
})

test("retries an initial DNS failure and connects when MongoDB recovers", async t => {
  let calls = 0
  t.mock.method(mongoose, "connect", async (uri, options) => {
    assert.equal(uri, "mongodb://example.invalid")
    assert.equal(options.serverSelectionTimeoutMS, 10000)
    if (++calls < 3) throw Object.assign(new Error("DNS unavailable"), { name: "MongoNetworkError" })
  })
  await connectDatabase("mongodb://example.invalid", { retryDelayMS: 0 })
  assert.equal(calls, 3)
  assert.equal(mongoose.get("bufferCommands"), false)
})

test("permanent connection failure rejects after the retry limit", async t => {
  let calls = 0
  t.mock.method(mongoose, "connect", async () => {
    calls++
    throw new Error("unavailable")
  })
  await assert.rejects(connectDatabase("mongodb://example.invalid", { attempts: 2, retryDelayMS: 0 }), /failed after retries/)
  assert.equal(calls, 2)
  await assert.rejects(connectDatabase(""), /MONGO_URI is required/)
})

test("health and API fail promptly during an outage and recover without restart", async t => {
  const connection = { readyState: 0 }
  const base = await serve(t, connection)
  const query = t.mock.method(User, "findOne", () => { throw new Error("must not query an offline database") })
  for (const state of [0, 2, 3]) {
    connection.readyState = state
    for (const path of ["/", "/healthz", "/api/profile", "/api/transactions", "/api/goals"]) {
      const response = await fetch(base + path)
      assert.equal(response.status, 503)
      assert.equal(response.headers.get("retry-after"), "5")
    }
    for (const path of ["/api/auth/login", "/api/auth/register"]) {
      assert.equal((await post(base + path, { email: "test@example.invalid", password: "test" })).status, 503)
    }
  }
  assert.equal(query.mock.callCount(), 0)
  connection.readyState = 1
  assert.deepEqual(await (await fetch(base + "/healthz")).json(), { status: "ok", database: "connected" })
  assert.equal((await fetch(base + "/api/protected")).status, 401)
  assert.equal((await post(base + "/api/auth/register", {})).status, 400)
})

test("an existing user without an avatar can log in", async t => {
  const base = await serve(t, { readyState: 1 })
  const previousSecret = process.env.JWT_SECRET
  process.env.JWT_SECRET = "test-secret-only"
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = previousSecret
  })
  t.mock.method(User, "findOne", async () => ({
    _id: "507f1f77bcf86cd799439011",
    fullName: "Existing user",
    email: "test@example.invalid",
    passwordHash: await bcrypt.hash("test-password", 4),
    avatar: null,
    language: "de",
  }))
  const response = await post(base + "/api/auth/login", { email: "test@example.invalid", password: "test-password" })
  assert.equal(response.status, 200)
  const result = await response.json()
  assert.ok(result.token)
  assert.equal(result.user.avatar, null)
  assert.equal(result.user.language, "de")
  assert.equal(result.user._id, "507f1f77bcf86cd799439011")
})
