import mongoose from 'mongoose';
import { APPLICATION_STATUSES, FIELD_LIMITS, JOB_TYPES } from '../constants/application.js';

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: {
      type: String,
      required: [true, 'Company is required.'],
      trim: true,
      maxlength: FIELD_LIMITS.company,
    },
    role: {
      type: String,
      required: [true, 'Role is required.'],
      trim: true,
      maxlength: FIELD_LIMITS.role,
    },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'applied' },
    jobType: { type: String, enum: JOB_TYPES, default: 'full-time' },
    location: { type: String, trim: true, maxlength: FIELD_LIMITS.location, default: '' },
    salaryMin: { type: Number, min: 0, max: FIELD_LIMITS.salary, default: null },
    salaryMax: { type: Number, min: 0, max: FIELD_LIMITS.salary, default: null },
    appliedDate: { type: Date, default: null },
    followUpDate: { type: Date, default: null },
    jobUrl: { type: String, trim: true, maxlength: FIELD_LIMITS.jobUrl, default: '' },
    notes: { type: String, trim: true, maxlength: FIELD_LIMITS.notes, default: '' },
    statusHistory: {
      type: [
        {
          _id: false,
          status: { type: String, enum: APPLICATION_STATUSES, required: true },
          changedAt: { type: Date, required: true },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        ret.user = String(ret.user);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

applicationSchema.pre('validate', function checkSalaryRange() {
  if (this.salaryMin != null && this.salaryMax != null && this.salaryMax < this.salaryMin) {
    this.invalidate('salaryMax', 'Maximum salary cannot be lower than minimum salary.');
  }
});

applicationSchema.pre('validate', function recordStatusChange() {
  const last = this.statusHistory.at(-1);
  const isChange = this.isNew ? !last : this.isModified('status');
  if (!isChange || last?.status === this.status) return;

  this.statusHistory.push({ status: this.status, changedAt: new Date() });
  if (this.statusHistory.length > FIELD_LIMITS.statusHistory) {
    this.statusHistory.splice(0, this.statusHistory.length - FIELD_LIMITS.statusHistory);
  }
});

applicationSchema.index({ user: 1, createdAt: -1, _id: -1 });
applicationSchema.index({ user: 1, updatedAt: -1, _id: -1 });
applicationSchema.index({ user: 1, appliedDate: -1, _id: -1 });
applicationSchema.index({ user: 1, company: 1, _id: 1 }, { collation: { locale: 'en', strength: 2 } });
applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, followUpDate: 1 });

export const Application = mongoose.model('Application', applicationSchema);
