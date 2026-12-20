import mongoose from 'mongoose';

const rolePermissionSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      default: 'default-business',
      index: true,
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'manager', 'cashier', 'kitchen'],
      required: true,
    },
    permissions: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

rolePermissionSchema.index({ businessId: 1, role: 1 }, { unique: true });

const RolePermission = mongoose.model('RolePermission', rolePermissionSchema);
export default RolePermission;
