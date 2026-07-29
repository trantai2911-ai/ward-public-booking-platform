export interface NotificationRecord {
  notification_id: string;
  tenant_id: string;
  event_id: string;
  event_type: string;
  recipient: string;
  channel: string;
  title: string;
  content: string;
  status: string;
  retry_count: number;
  delivered_at: string | null;
}

export interface NotificationTemplateItem {
  template_id: string;
  tenant_id: string;
  event_type: string;
  channel: string;
  title_template: string;
  content_template: string;
  status: string;
}

export interface NotificationStats {
  total_processed: number;
  total_failed: number;
  dlq_count: number;
  worker_status: string;
}
