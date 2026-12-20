const Application = require("../models/Application");
const ApiError = require("../utils/ApiError");
const { STATUSES, SORT_OPTIONS } = require("../constants/statuses");

const todayUTC = () => new Date(new Date().toISOString().slice(0, 10));

// Moving to "applied" with no date on record and none supplied stamps today's date.
const withAutoAppliedDate = (data, current = {}) =>
  data.status === "applied" && data.appliedDate === undefined && !current.appliedDate
    ? { ...data, appliedDate: todayUTC() }
    : data;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function list(userId, { status, q, sort, page, limit }) {
  const filter = { userId };
  if (status) filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ company: rx }, { position: rx }, { location: rx }];
  }
  const [items, total] = await Promise.all([
    Application.find(filter).sort(SORT_OPTIONS[sort]).skip((page - 1) * limit).limit(limit),
    Application.countDocuments(filter),
  ]);
  return { items, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } };
}

async function getById(userId, id) {
  const app = await Application.findOne({ _id: id, userId });
  if (!app) throw ApiError.notFound("Application not found");
  return app;
}

async function create(userId, data) {
  const status = data.status || "applied";
  return Application.create({ ...withAutoAppliedDate({ ...data, status }), userId, statusHistory: [{ status }] });
}

async function update(userId, id, data) {
  const app = await getById(userId, id);
  if (data.status && data.status !== app.status) {
    app.statusHistory.push({ status: data.status });
    data = withAutoAppliedDate(data, app);
  }
  app.set(data);
  return app.save();
}

async function remove(userId, id) {
  const result = await Application.deleteOne({ _id: id, userId });
  if (result.deletedCount === 0) throw ApiError.notFound("Application not found");
}

const pct = (n, d) => (d === 0 ? 0 : Math.round((n / d) * 100));

async function stats(userId) {
  const [facet] = await Application.aggregate([
    { $match: { userId } },
    {
      $project: {
        status: 1,
        reached: { $setUnion: [["$status"], { $map: { input: "$statusHistory", in: "$$this.status" } }] },
      },
    },
    {
      $facet: {
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        // Uses history, so an app that was interviewed and later rejected still counts as interviewed.
        funnel: [{
          $group: {
            _id: null,
            responded: { $sum: { $cond: [{ $gt: [{ $size: { $setIntersection: ["$reached", ["interview", "offer", "rejected"]] } }, 0] }, 1, 0] } },
            interviewed: { $sum: { $cond: [{ $gt: [{ $size: { $setIntersection: ["$reached", ["interview", "offer"]] } }, 0] }, 1, 0] } },
          },
        }],
      },
    },
  ]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  facet.byStatus.forEach((r) => { byStatus[r._id] = r.count; });
  const { responded = 0, interviewed = 0 } = facet.funnel[0] || {};

  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const submitted = total - byStatus.wishlist;
  return {
    total,
    byStatus,
    responseRate: pct(responded, submitted),
    interviewRate: pct(interviewed, submitted),
    offers: byStatus.offer,
  };
}

module.exports = { list, getById, create, update, remove, stats };
