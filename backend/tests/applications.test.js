const { describe, it, before, beforeEach, afterEach, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");
const createApp = require("../src/app");
const ApiError = require("../src/utils/ApiError");
const Application = require("../src/models/Application");

const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017";
const TOKENS = { "token-alice": "user_alice", "token-bob": "user_bob" };

const fakeVerify = async (token) => {
  if (!TOKENS[token]) throw ApiError.unauthorized("Invalid or expired session");
  return { userId: TOKENS[token] };
};

const app = createApp({ verifyToken: fakeVerify, logRequests: false });
const as = (token) => ({ Authorization: `Bearer ${token}` });
const alice = as("token-alice");
const bob = as("token-bob");
const fieldsOf = (res) => res.body.error.details.map((d) => d.field);

before(async () => {
  await mongoose.connect(MONGO_URL, { dbName: "jobtrackr_test" });
});
afterEach(async () => {
  await Application.deleteMany({});
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

const sample = { company: "Acme", position: "Frontend Engineer", location: "Remote", jobUrl: "https://acme.dev/jobs/1" };

describe("health", () => {
  it("reports ok", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
  });
});

describe("auth", () => {
  it("rejects requests without a token", async () => {
    const res = await request(app).get("/api/applications");
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, "UNAUTHORIZED");
  });

  it("rejects invalid tokens", async () => {
    const res = await request(app).get("/api/applications").set(as("nope"));
    assert.equal(res.status, 401);
  });
});

describe("create + validation", () => {
  it("creates an application with default status and history", async () => {
    const res = await request(app).post("/api/applications").set(alice).send(sample);
    assert.equal(res.status, 201);
    assert.equal(res.body.data.company, "Acme");
    assert.equal(res.body.data.status, "applied");
    assert.ok(res.body.data.id);
    assert.equal(res.body.data.userId, undefined);
    assert.equal(res.body.data.statusHistory.length, 1);

    const inDb = await Application.findById(res.body.data.id);
    assert.equal(inDb.userId, "user_alice");
  });

  it("requires company and position", async () => {
    const res = await request(app).post("/api/applications").set(alice).send({ company: "  " });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, "VALIDATION_ERROR");
    assert.ok(fieldsOf(res).includes("company"));
    assert.ok(fieldsOf(res).includes("position"));
  });

  it("rejects bad url, bad status, unknown fields", async () => {
    const res = await request(app).post("/api/applications").set(alice)
      .send({ ...sample, jobUrl: "not-a-url", status: "hired", hacker: true });
    assert.equal(res.status, 400);
    assert.ok(fieldsOf(res).includes("jobUrl"));
    assert.ok(fieldsOf(res).includes("status"));
  });

  it("rejects malformed JSON", async () => {
    const res = await request(app).post("/api/applications").set(alice)
      .set("Content-Type", "application/json").send("{bad json");
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, "INVALID_JSON");
  });
});

describe("read, update, delete", () => {
  let id;
  beforeEach(async () => {
    id = (await request(app).post("/api/applications").set(alice).send(sample)).body.data.id;
  });

  it("gets by id and 400s on malformed id", async () => {
    assert.equal((await request(app).get(`/api/applications/${id}`).set(alice)).status, 200);
    assert.equal((await request(app).get("/api/applications/123").set(alice)).status, 400);
  });

  it("updates fields and records status changes once", async () => {
    let res = await request(app).patch(`/api/applications/${id}`).set(alice).send({ notes: "Ping recruiter", status: "interview" });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.notes, "Ping recruiter");
    assert.deepEqual(res.body.data.statusHistory.map((h) => h.status), ["applied", "interview"]);

    res = await request(app).patch(`/api/applications/${id}/status`).set(alice).send({ status: "interview" });
    assert.equal(res.body.data.statusHistory.length, 2);
  });

  it("stores and clears a follow-up date, rejects invalid ones", async () => {
    let res = await request(app).patch(`/api/applications/${id}`).set(alice).send({ followUpDate: "2026-12-24" });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.followUpDate, "2026-12-24T00:00:00.000Z");
    res = await request(app).patch(`/api/applications/${id}`).set(alice).send({ followUpDate: null });
    assert.equal(res.body.data.followUpDate, null);
    res = await request(app).patch(`/api/applications/${id}`).set(alice).send({ followUpDate: "soon" });
    assert.equal(res.status, 400);
    assert.ok(fieldsOf(res).includes("followUpDate"));
  });

  it("auto-fills applied date when added as or moved to Applied", async () => {
    const today = new Date().toISOString().slice(0, 10);
    const created = (await request(app).post("/api/applications").set(alice).send({ company: "A", position: "B" })).body.data;
    assert.equal(created.appliedDate.slice(0, 10), today);

    const wish = (await request(app).post("/api/applications").set(alice).send({ company: "C", position: "D", status: "wishlist" })).body.data;
    assert.equal(wish.appliedDate, null);
    let res = await request(app).patch(`/api/applications/${wish.id}/status`).set(alice).send({ status: "applied", appliedDate: "2026-03-04" });
    assert.equal(res.body.data.appliedDate.slice(0, 10), "2026-03-04");

    const wish2 = (await request(app).post("/api/applications").set(alice).send({ company: "E", position: "F", status: "wishlist" })).body.data;
    res = await request(app).patch(`/api/applications/${wish2.id}/status`).set(alice).send({ status: "applied" });
    assert.equal(res.body.data.appliedDate.slice(0, 10), today);

    const dated = (await request(app).post("/api/applications").set(alice).send({ company: "G", position: "H", appliedDate: "2026-01-02" })).body.data;
    await request(app).patch(`/api/applications/${dated.id}/status`).set(alice).send({ status: "interview" });
    res = await request(app).patch(`/api/applications/${dated.id}/status`).set(alice).send({ status: "applied" });
    assert.equal(res.body.data.appliedDate.slice(0, 10), "2026-01-02");
  });

  it("saves an interview checklist and validates rounds", async () => {
    const interviews = [
      { round: "Phone screen", date: "2026-12-05", questions: "Why us?", thankYouSent: true },
      { round: "Onsite" },
    ];
    let res = await request(app).patch(`/api/applications/${id}`).set(alice).send({ interviews });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.interviews.length, 2);
    assert.equal(res.body.data.interviews[0].thankYouSent, true);
    assert.equal(res.body.data.interviews[1].thankYouSent, false);
    assert.equal(res.body.data.interviews[1].date, null);

    res = await request(app).patch(`/api/applications/${id}`).set(alice).send({ interviews: [{ round: " " }] });
    assert.equal(res.status, 400);
    assert.ok(fieldsOf(res).includes("interviews.0.round"));
    res = await request(app).patch(`/api/applications/${id}`).set(alice).send({ interviews: [{ round: "A", extra: 1 }] });
    assert.equal(res.status, 400);
    res = await request(app).patch(`/api/applications/${id}`).set(alice).send({ interviews: Array(21).fill({ round: "R" }) });
    assert.equal(res.status, 400);
  });

  it("rejects an empty update", async () => {
    const res = await request(app).patch(`/api/applications/${id}`).set(alice).send({});
    assert.equal(res.status, 400);
  });

  it("deletes and then 404s", async () => {
    assert.equal((await request(app).delete(`/api/applications/${id}`).set(alice)).status, 204);
    assert.equal((await request(app).get(`/api/applications/${id}`).set(alice)).status, 404);
    assert.equal((await request(app).delete(`/api/applications/${id}`).set(alice)).status, 404);
  });

  it("isolates data between users", async () => {
    assert.equal((await request(app).get(`/api/applications/${id}`).set(bob)).status, 404);
    assert.equal((await request(app).patch(`/api/applications/${id}`).set(bob).send({ notes: "x" })).status, 404);
    assert.equal((await request(app).delete(`/api/applications/${id}`).set(bob)).status, 404);
    assert.equal((await request(app).get("/api/applications").set(bob)).body.data.length, 0);
  });
});

describe("list + stats", () => {
  beforeEach(async () => {
    const rows = [
      { company: "Acme", position: "Engineer", status: "applied" },
      { company: "Globex", position: "Designer", status: "interview" },
      { company: "Initech", position: "Engineer", status: "offer" },
      { company: "Umbrella", position: "PM", status: "rejected" },
      { company: "Hooli", position: "Engineer", status: "wishlist" },
    ];
    for (const r of rows) await request(app).post("/api/applications").set(alice).send(r);
  });

  it("filters by status and search, paginates", async () => {
    let res = await request(app).get("/api/applications?status=interview").set(alice);
    assert.deepEqual(res.body.data.map((a) => a.company), ["Globex"]);

    res = await request(app).get("/api/applications?q=engin&sort=company").set(alice);
    assert.deepEqual(res.body.data.map((a) => a.company), ["Acme", "Hooli", "Initech"]);

    res = await request(app).get("/api/applications?limit=2&page=2").set(alice);
    assert.equal(res.body.data.length, 2);
    assert.deepEqual(res.body.pagination, { page: 2, limit: 2, total: 5, pages: 3 });
  });

  it("rejects invalid query params", async () => {
    assert.equal((await request(app).get("/api/applications?status=bogus").set(alice)).status, 400);
    assert.equal((await request(app).get("/api/applications?limit=1000").set(alice)).status, 400);
  });

  it("treats regex characters in search literally", async () => {
    const res = await request(app).get("/api/applications?q=.*").set(alice);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 0);
  });

  it("counts interviews from history after a later rejection", async () => {
    const { body } = await request(app).post("/api/applications").set(bob).send({ company: "X", position: "Y" });
    await request(app).patch(`/api/applications/${body.data.id}/status`).set(bob).send({ status: "interview" });
    await request(app).patch(`/api/applications/${body.data.id}/status`).set(bob).send({ status: "rejected" });
    const res = await request(app).get("/api/applications/stats").set(bob);
    assert.equal(res.body.data.interviewRate, 100);
    assert.equal(res.body.data.responseRate, 100);
  });

  it("computes stats", async () => {
    const res = await request(app).get("/api/applications/stats").set(alice);
    assert.deepEqual(res.body.data, {
      total: 5,
      byStatus: { wishlist: 1, applied: 1, interview: 1, offer: 1, rejected: 1 },
      responseRate: 75,
      interviewRate: 50,
      offers: 1,
    });
  });
});

describe("unknown routes", () => {
  it("returns 404 JSON", async () => {
    const res = await request(app).get("/api/nope");
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, "NOT_FOUND");
  });
});
