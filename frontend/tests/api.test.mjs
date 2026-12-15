import assert from "node:assert/strict"
import { after, before, beforeEach, test } from "node:test"
import { createServer } from "vite"

const originalFetch = globalThis.fetch
const originalWindow = globalThis.window
const originalStorage = globalThis.localStorage
const values = new Map()
let server
let client
let mappings

before(async () => {
  globalThis.window = new EventTarget()
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  }
  server = await createServer({
    configFile: false,
    envFile: false,
    appType: "custom",
    server: { middlewareMode: true },
    logLevel: "silent",
  })
  client = await server.ssrLoadModule("/src/services/api.ts")
  mappings = await server.ssrLoadModule("/src/context/MedicationContext.tsx")
})

beforeEach(() => {
  values.clear()
})

after(async () => {
  await server?.close()
  globalThis.fetch = originalFetch
  globalThis.window = originalWindow
  globalThis.localStorage = originalStorage
})

test("authenticated requests send JSON and the saved bearer token", async () => {
  client.saveSession({ token: "test-token", user: { id: 1, name: "Teste", email: "test@example.test" } })
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith("/patients"))
    assert.equal(options.headers.Accept, "application/json")
    assert.equal(options.headers["Content-Type"], "application/json")
    assert.equal(options.headers.Authorization, "Bearer test-token")
    assert.deepEqual(JSON.parse(options.body), { name: "Paciente" })
    return Response.json({ id: 7 }, { status: 201 })
  }
  assert.deepEqual(await client.api("/patients", { method: "POST", body: { name: "Paciente" } }), { id: 7 })
})

test("an authenticated 401 removes the session and notifies the route guard", async () => {
  client.saveSession({ token: "expired", user: { id: 1, name: "Teste", email: "test@example.test" } })
  let expired = 0
  window.addEventListener("dosa:session-expired", () => { expired++ }, { once: true })
  globalThis.fetch = async () => Response.json({ message: "Unauthenticated." }, { status: 401 })
  await assert.rejects(client.api("/patients"), { status: 401 })
  assert.equal(client.getToken(), null)
  assert.equal(localStorage.getItem("dosa-user"), null)
  assert.equal(expired, 1)
})

test("a protected 401 without a saved token also notifies the route guard", async () => {
  let expired = 0
  window.addEventListener("dosa:session-expired", () => { expired++ }, { once: true })
  globalThis.fetch = async () => Response.json({ message: "Unauthenticated." }, { status: 401 })
  await assert.rejects(client.api("/patients"), { status: 401 })
  assert.equal(expired, 1)
})

test("public login errors and stale 401 responses do not erase another session", async () => {
  client.saveSession({ token: "new", user: { id: 2, name: "Outra", email: "other@example.test" } })
  globalThis.fetch = async () => Response.json({ message: "Credenciais inválidas." }, { status: 401 })
  await assert.rejects(client.api("/login", { method: "POST", public: true }), { status: 401 })
  assert.equal(client.getToken(), "new")

  let resolveResponse
  globalThis.fetch = () => new Promise((resolve) => { resolveResponse = resolve })
  const pending = client.api("/patients")
  client.saveSession({ token: "newer", user: { id: 3, name: "Outra", email: "other@example.test" } })
  resolveResponse(Response.json({ message: "Unauthenticated." }, { status: 401 }))
  await assert.rejects(pending, { status: 401 })
  assert.equal(client.getToken(), "newer")
})

test("API response mapping handles optional patient age and medication statuses", () => {
  assert.deepEqual(mappings.mapPatient({ id: 1, name: "Paciente" }), { id: 1, name: "Paciente", age: null, accessCode: null })
  assert.equal(mappings.mapPatient({ id: 2, name: "Com acesso", access_code: "DOSA-ABC123" }).accessCode, "DOSA-ABC123")
  const medication = { id: 2, patient_id: 1, name: "Remédio", dosage: "5mg", schedule_time: "08:00", instructions: null }
  assert.equal(mappings.mapMedication({ ...medication, status: "delayed" }).status, "postponed")
  assert.equal(mappings.mapMedication({ ...medication, status: "confirmed" }).status, "confirmed")
  assert.throws(() => mappings.mapMedication({ ...medication, status: "unknown" }), /inválidos/)
})
