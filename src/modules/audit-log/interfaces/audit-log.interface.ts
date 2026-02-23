import { AuditActionEnum } from '../enum/audit-action.enum';

export interface AuditLogParams {
  entityName: string;
  entityId: string;
  action: AuditActionEnum;
  performedBy?: string;
  oldValue?: Record<string, any>;
  newValue?: Record<string, any>;
}
