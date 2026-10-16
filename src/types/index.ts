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

export interface VulnerabilityItem {
  id: string;
  cve_id: string;
  title: string;
  description: string | null;
  risk_score: number;
  severity: string;
  patch_available: boolean;
  exploited_in_wild: boolean;
  vendor: string;
  affected_product: string;
  affected_assets_count: number;
  is_ignored: boolean;
  published_at: string | null;
}

export interface LifecyclePeriod {
  period: string;
  supported: number;
  end_of_life: number;
  end_of_support: number;
}

export interface DepartmentUserShare {
  department: string;
  count: number;
  percentage: number;
  color: string;
}

export interface DepartmentVulnBar {
  department: string;
  count: number;
  color: string;
}

export interface VendorProductCount {
  vendor: string;
  count: number;
  products: { name: string; count: number }[];
}

export interface AcmeRiskReviewResponse {
  dashboard_title: string;
  total_assets: number;
  assets_trend_pct: number;
  total_software_titles: number;
  software_trend_pct: number;
  total_users: number;
  users_trend_pct: number;
  lifecycle_progression: LifecyclePeriod[];
  users_by_department: DepartmentUserShare[];
  vulnerabilities_by_department: Record<string, DepartmentVulnBar[]>;
  servers_at_risk_by_severity: Record<string, number>;
}

export interface MonthlyVulnTrend {
  month: string;
  critical: number;
  high: number;
  medium: number;
}

export interface VulnerableAssetsOverviewResponse {
  total_vulnerabilities: number;
  new_vulnerabilities: number;
  vulnerable_assets: number;
  cves: VulnerabilityItem[];
  vulnerabilities_by_severity: Record<string, number>;
  vulnerable_assets_over_time: MonthlyVulnTrend[];
  patch_info: Record<string, number>;
  exploited_in_wild: Record<string, number>;
  vendor_affected_products: VendorProductCount[];
}

export interface HardwareWarrantyItem {
  id: string;
  asset_name: string;
  asset_type: string;
  manufacturer: string;
  model: string;
  serial_number: string;
  purchase_date: string | null;
  warranty_expiration: string;
  warranty_status: 'active' | 'expiring_30d' | 'expiring_90d' | 'expired';
  support_tier: string;
  estimated_replacement_cost: number;
  location: string | null;
}

export interface HardwareLifecycleResponse {
  total_tracked_assets: number;
  active_warranty: number;
  expiring_soon_30d: number;
  expiring_soon_90d: number;
  expired_warranty: number;
  total_replacement_budget: number;
  vendor_distribution: Record<string, number>;
  warranty_by_type: Record<string, Record<string, number>>;
  hardware_items: HardwareWarrantyItem[];
}

export interface OSAssetItem {
  id: string;
  hostname: string;
  ip_address: string;
  operating_system: string;
  os_version: string;
  os_family: 'windows' | 'linux' | 'macos';
  support_status: 'supported' | 'extended' | 'end_of_life' | 'end_of_support';
  eol_date: string;
  win11_ready: boolean | null;
  asset_type: string;
}

export interface OSFamilySummary {
  name: string;
  version: string;
  family: string;
  count: number;
  support_status: string;
  eol_date: string;
  percent: number;
}

export interface OSLifecycleResponse {
  total_systems: number;
  fully_supported: number;
  extended_support: number;
  end_of_life: number;
  end_of_support: number;
  win10_eol_countdown_days: number;
  win11_ready_percentage: number;
  os_families: OSFamilySummary[];
  systems: OSAssetItem[];
}

export interface SecurityInsightFinding {
  id: string;
  category: 'exposure' | 'compliance' | 'hygiene' | 'security';
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  affected_count: number;
  recommended_action: string;
  impact: string;
  detected_at: string;
}

export interface SecurityInsightsResponse {
  total_findings: number;
  critical_findings: number;
  high_findings: number;
  compliance_score: number;
  findings: SecurityInsightFinding[];
}
export interface TopologyNode {
  id: string;
  label: string;
  type: string;
  status: string;
  ip?: string | null;
  tier?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  operating_system?: string | null;
  environment?: string | null;
  department?: string | null;
  mac_addresses?: string | null;
  cpu_info?: string | null;
  memory_gb?: number | null;
  storage_gb?: number | null;
  lifecycle_status?: string | null;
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
