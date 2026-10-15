export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string | null;
  is_active: boolean;
  is_superuser: boolean;
  roles: Role[];
  created_at: string;
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface Asset {
  id: string;
  tenant_id: string | null;
  asset_tag: string | null;
  primary_hostname: string | null;
  display_name: string;
  asset_type: string;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;
  cpu_info: string | null;
  memory_gb: number | null;
  storage_gb: number | null;
  operating_system: string | null;
  operating_system_version: string | null;
  architecture: string | null;
  domain_or_workgroup: string | null;
  environment: string;
  location: string | null;
  owner: string | null;
  primary_ip: string | null;
  mac_addresses: string | null;
  status: string;
  confidence_score: number;
  first_discovered_at: string | null;
  last_discovered_at: string | null;
  created_at: string;
  updated_at: string;
  identifiers: AssetIdentifier[];
}

export interface AssetIdentifier {
  id: string;
  identifier_type: string;
  identifier_value: string;
  source: string;
  confidence: number;
  is_primary: boolean;
}

export interface PaginatedAssets {
  items: Asset[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface AssetChangeEvent {
  id: string;
  asset_id: string;
  field_name: string;
  old_value: string | null;
  new_value: string | null;
  change_source: string;
  actor_or_process: string;
  created_at: string;
}

export interface DiscoverySource {
  id: string;
  name: string;
  source_type: string;
  description: string | null;
  scope_definition: string;
  credentials_ref: string | null;
  is_active: boolean;
  schedule_cron: string | null;
  created_at: string;
  updated_at: string;
}

export interface DiscoveryJob {
  id: string;
  source_id: string;
  status: string;
  total_targets: number;
  processed_targets: number;
  successful_targets: number;
  failed_targets: number;
  error_summary: string | null;
  initiated_by_user_id: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  source: DiscoverySource | null;
}

export interface DiscoveryJobEvent {
  id: string;
  job_id: string;
  target: string | null;
  event_type: string;
  message: string;
  timestamp: string;
}

export interface DashboardSummary {
  total_assets: number;
  active_assets: number;
  offline_assets: number;
  asset_types_distribution: Record<string, number>;
  operating_systems_distribution: Record<string, number>;
  total_software_products: number;
  total_software_installations: number;
  total_discovery_jobs: number;
  recent_jobs_count: number;
  failed_jobs_count: number;
  recent_changes_count: number;
  recent_activities: { type: string; title: string; detail: string; timestamp: string; actor: string }[];
}

export interface SoftwareProduct {
  id: string;
  name: string;
  normalized_name: string;
  publisher: string | null;
  category: string | null;
  installations_count: number;
  created_at: string;
}

export interface SoftwareInstallation {
  id: string;
  asset_id: string;
  asset_display_name: string | null;
  product_id: string;
  product_name: string | null;
  publisher: string | null;
  version: string | null;
  architecture: string | null;
  source: string;
  last_seen_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  user_email: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  status: string;
  ip_address: string | null;
  details: string | null;
  created_at: string;
}

export interface CsvPreviewRow {
  row_number: number;
  data: Record<string, string>;
  is_valid: boolean;
  errors: string[];
  warnings: string[];
  is_duplicate: boolean;
  duplicate_match_info: string | null;
}

export interface CsvPreview {
  total_rows: number;
  valid_rows_count: number;
  invalid_rows_count: number;
  duplicates_detected_count: number;
  detected_headers: string[];
  preview_rows: CsvPreviewRow[];
}

export interface CsvImportSummary {
  total_processed: number;
  created_count: number;
  updated_count: number;
  skipped_count: number;
  error_count: number;
  errors: string[];
  dry_run: boolean;
}

export interface RelationshipRecord {
  id: string;
  source_asset_id: string;
  target_asset_id: string;
  relationship_type: string;
  source: string;
  confidence: number;
  is_active: boolean;
  valid_from: string;
  valid_to: string | null;
  created_at: string;
}

export interface TopologyNode {
  id: string;
  label: string;
  type: string;
  status: string;
  ip: string | null;
}

export interface TopologyEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  confidence: number;
}

export interface TopologyGraphResponse {
  nodes: TopologyNode[];
  edges: TopologyEdge[];
}

