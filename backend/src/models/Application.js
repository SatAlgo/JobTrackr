const { Schema, model } = require("mongoose");
const { STATUSES } = require("../constants/statuses");

const statusEventSchema = new Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const interviewSchema = new Schema(
  {
    round: { type: String, required: true, trim: true, maxlength: 80 },
    date: { type: Date, default: null },
    questions: { type: String, maxlength: 2000, default: "" },
    thankYouSent: { type: Boolean, default: false },
  },
  { _id: false }
);

const applicationSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 120, default: "" },
    jobUrl: { type: String, trim: true, maxlength: 500, default: "" },
    status: { type: String, enum: STATUSES, default: "applied" },
    appliedDate: { type: Date, default: null },
    followUpDate: { type: Date, default: null },
    salaryRange: { type: String, trim: true, maxlength: 60, default: "" },
    notes: { type: String, maxlength: 5000, default: "" },
    statusHistory: { type: [statusEventSchema], default: [] },
    interviews: { type: [interviewSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.userId;
        return ret;
      },
    },
  }
);

applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, createdAt: -1 });

module.exports = model("Application", applicationSchema);
