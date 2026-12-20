import { isBackendModuleEnabled } from '../config/features.js';

export function checkModuleEnabled(moduleKey) {
  return (req, res, next) => {
    if (!isBackendModuleEnabled(moduleKey)) {
      return res.status(403).json({
        success: false,
        message: `Module "${moduleKey}" is disabled for this deployment.`,
      });
    }
    next();
  };
}

export default checkModuleEnabled;
