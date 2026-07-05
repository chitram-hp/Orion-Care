/**
 * API endpoint smoke tests.
 * Run: node tests/api.test.js
 */
import "dotenv/config";

const BASE = process.env.API_URL || "http://localhost:5000/api";
let token = "";

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    return true;
  } catch (e) {
    console.log(`  ❌ ${name}: ${e.message}`);
    return false;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function run() {
  console.log("\n[api-test] Starting API tests...\n");
  let passed = 0;
  let total = 0;

  const run = async (name, fn) => { total++; if (await test(name, fn)) passed++; };

  await run("health", async () => {
    const { status, data } = await req("GET", "/health");
    assert(status === 200, `status ${status}`);
    assert(data.status === "ok", "not ok");
  });

  await run("dashboard", async () => {
    const { status, data } = await req("GET", "/dashboard");
    assert(status === 200, `status ${status}`);
    assert(data.statistics, "no statistics");
  });

  await run("doctors list", async () => {
    const { status, data } = await req("GET", "/doctors?limit=5");
    assert(status === 200, `status ${status}`);
    assert((data.data || []).length > 0, "no doctors");
  });

  await run("login", async () => {
    const { status, data } = await req("POST", "/auth/login", { email: "patient1@test.com", password: "patient123" });
    assert(status === 200, `status ${status}`);
    assert(data.token, "no token");
    assert(data.user?.email === "patient1@test.com", "no user in response");
    token = data.token;
  });

  await run("profile", async () => {
    const { status, data } = await req("GET", "/profile");
    assert(status === 200, `status ${status}`);
    assert(data.user?.email === "patient1@test.com", "profile email mismatch");
    assert(!/user not found/i.test(JSON.stringify(data)), "user not found in profile");
  });

  await run("refresh token", async () => {
    const { status, data } = await req("POST", "/auth/refresh");
    assert(status === 200, `status ${status}`);
    assert(data.token, "no refreshed token");
    token = data.token;
  });

  await run("forgot password demo", async () => {
    const { status, data } = await req("POST", "/auth/forgot-password", { email: "patient1@test.com" });
    assert(status === 200, `status ${status}`);
    assert(data.message, "no message");
  });

  await run("appointment availability", async () => {
    const doctors = await req("GET", "/doctors?limit=1");
    const doctorId = doctors.data?.data?.[0]?._id;
    assert(doctorId, "no doctor for availability test");
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const date = tomorrow.toISOString().slice(0, 10);
    const { status, data } = await req("GET", `/appointments/availability/${doctorId}?date=${date}`);
    assert(status === 200, `status ${status}`);
    assert(Array.isArray(data.availableSlots), "no availableSlots array");
  });

  await run("chat - OPD timings", async () => {
    const { status, data } = await req("POST", "/chat", { message: "What are the OPD timings?" });
    assert(status === 200, `status ${status}`);
    assert(data.answer?.length > 20, "empty answer");
    assert(!/sorry,?\s*something went wrong/i.test(data.answer), "generic error in answer");
  });

  await run("chat - Star Health insurance", async () => {
    const { status, data } = await req("POST", "/chat", { message: "Do you accept Star Health?" });
    assert(status === 200, `status ${status}`);
    assert(/star health/i.test(data.answer), "no Star Health in answer");
    assert(!/sorry,?\s*something went wrong/i.test(data.answer), "generic error");
  });

  await run("chat - O negative blood", async () => {
    const { status, data } = await req("POST", "/chat", { message: "Is O negative blood available?" });
    assert(status === 200, `status ${status}`);
    assert(data.answer?.length > 20, "empty answer");
  });

  await run("chat - lab tests", async () => {
    const { status, data } = await req("POST", "/chat", { message: "What laboratory tests are available?" });
    assert(status === 200, `status ${status}`);
    assert(data.answer?.length > 50, "short answer");
  });

  await run("chat - book appointment", async () => {
    const { status, data } = await req("POST", "/chat", { message: "Book appointment with cardiologist tomorrow" });
    assert(status === 200, `status ${status}`);
    assert(data.answer?.length > 20, "empty answer");
  });

  await run("search", async () => {
    const { status, data } = await req("GET", "/search?q=cardio");
    assert(status === 200, `status ${status}`);
  });

  await run("insurance list", async () => {
    const { status, data } = await req("GET", "/insurance?limit=5");
    assert(status === 200, `status ${status}`);
    assert((data.data || []).length > 0, "no insurance");
  });

  await run("blood bank", async () => {
    const { status, data } = await req("GET", "/blood-bank");
    assert(status === 200, `status ${status}`);
    assert((data.stock || []).length > 0, "no stock");
  });

  console.log(`\n[api-test] ${passed}/${total} passed\n`);
  process.exit(passed === total ? 0 : 1);
}

run().catch((e) => { console.error(e); process.exit(1); });
