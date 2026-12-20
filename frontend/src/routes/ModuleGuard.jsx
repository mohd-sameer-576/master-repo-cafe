import { isModuleEnabled } from '@/config/business/features.config';
import { useAuth } from '@/context/AuthContext';
import { EmptyState } from '@/components/ui/empty-state';
import { Lock } from 'lucide-react';

export function ModuleGuard({ moduleKey, children }) {
  const { backendModules } = useAuth();

  const frontendEnabled = isModuleEnabled(moduleKey);
  const backendEnabled = backendModules ? backendModules[moduleKey] !== false : true;

  if (!frontendEnabled || !backendEnabled) {
    return (
      <div className="p-8">
        <EmptyState
          icon={Lock}
          title="Module Disabled"
          description={`The "${moduleKey}" module is disabled in this client's configuration.`}
        />
      </div>
    );
  }

  return children;
}
