const STATUSES = ["wishlist", "applied", "interview", "offer", "rejected"];

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company: { company: 1, createdAt: -1 },
  applied_date: { appliedDate: -1, createdAt: -1 },
};

module.exports = { STATUSES, SORT_OPTIONS };
