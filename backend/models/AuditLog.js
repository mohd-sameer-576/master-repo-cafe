import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    userName: String,
    action: { type: String, required: true, index: true },
    resource: { type: String, required: true },
    resourceId: String,
    details: mongoose.Schema.Types.Mixed,
    ipAddress: String,
  },
  { timestamps: true }
);

auditLogSchema.index({ businessId: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;
