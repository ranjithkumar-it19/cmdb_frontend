const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');

function getToken(): string | null {
  return localStorage.getItem('atlas_token');
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    ...(options.headers || {}),
  };
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData)) {
    (headers as Record<string, string>)['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
  if (res.status === 204) return undefined as unknown as T;
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('atlas_token');
      localStorage.removeItem('atlas_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `API Error ${res.status}`);
  }
  return res.json();
}

// Auth
export const authApi = {
  login: (username_or_email: string, password: string) =>
    request<import('../types').AuthToken>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username_or_email, password }),
    }),
  me: () => request<import('../types').User>('/auth/me'),
};

// Assets
export const assetsApi = {
  list: (params: Record<string, string | number>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== '' && v !== null) qs.set(k, String(v)); });
    return request<import('../types').PaginatedAssets>(`/assets?${qs}`);
  },
  get: (id: string) => request<import('../types').Asset & { change_events: import('../types').AssetChangeEvent[] }>(`/assets/${id}`),
  create: (data: Record<string, unknown>) => request<import('../types').Asset>('/assets', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) => request<import('../types').Asset>(`/assets/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/assets/${id}`, { method: 'DELETE' }),
  history: (id: string) => request<import('../types').AssetChangeEvent[]>(`/assets/${id}/history`),
  software: (id: string) => request<import('../types').SoftwareInstallation[]>(`/assets/${id}/software`),
  relationships: (id: string) => request<import('../types').RelationshipRecord[]>(`/assets/${id}/relationships`),
  exportCsv: () => `${API_BASE}/assets/export`,
};

// Discovery
export const discoveryApi = {
  listSources: () => request<import('../types').DiscoverySource[]>('/discovery/sources'),
  createSource: (data: Record<string, unknown>) => request<import('../types').DiscoverySource>('/discovery/sources', { method: 'POST', body: JSON.stringify(data) }),
  listJobs: () => request<import('../types').DiscoveryJob[]>('/discovery/jobs'),
  getJob: (id: string) => request<import('../types').DiscoveryJob>(`/discovery/jobs/${id}`),
  createJob: (source_id: string, targets?: string[]) => request<import('../types').DiscoveryJob>('/discovery/jobs', { method: 'POST', body: JSON.stringify({ source_id, targets }) }),
  cancelJob: (id: string) => request<import('../types').DiscoveryJob>(`/discovery/jobs/${id}/cancel`, { method: 'POST' }),
  jobEvents: (id: string) => request<import('../types').DiscoveryJobEvent[]>(`/discovery/jobs/${id}/events`),
};

// Import/Export
export const importApi = {
  previewCsv: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<import('../types').CsvPreview>('/imports/csv/preview', { method: 'POST', body: form });
  },
  executeCsv: async (file: File, dryRun = false) => {
    const form = new FormData();
    form.append('file', file);
    return request<import('../types').CsvImportSummary>(`/imports/csv/execute?dry_run=${dryRun}`, { method: 'POST', body: form });
  },
  downloadTemplate: () => `${API_BASE}/imports/csv/template`,
};

// Dashboard
export const dashboardApi = {
  summary: () => request<import('../types').DashboardSummary>('/dashboard/summary'),
};

// Software
export const softwareApi = {
  list: (q?: string) => request<import('../types').SoftwareProduct[]>(`/software${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  installations: (productId: string) => request<import('../types').SoftwareInstallation[]>(`/software/${productId}/installations`),
};

// Audit Logs
export const auditApi = {
  list: (limit = 100) => request<import('../types').AuditLog[]>(`/audit-logs?limit=${limit}`),
};

// Health
export const healthApi = {
  check: () => request<{ status: string; service: string; database: string; version: string }>('/health'),
};

// Relationships & Topology
export const relationshipsApi = {
  list: () => request<import('../types').RelationshipRecord[]>('/relationships'),
  graph: () => request<import('../types').TopologyGraphResponse>('/relationships/graph'),
  infer: () => request<{ message: string; count: number }>('/relationships/infer', { method: 'POST' }),
  create: (data: { source_asset_id: string; target_asset_id: string; relationship_type: string; confidence?: number }) =>
    request<import('../types').RelationshipRecord>('/relationships', { method: 'POST', body: JSON.stringify(data) }),
};

// Atlas Risk Insights & Telemetry
export const riskInsightsApi = {
  acmeRiskReview: () => request<import('../types').AcmeRiskReviewResponse>('/risk-insights/acme-risk-review'),
  vulnerableAssets: (params?: { search?: string; severity?: string; vendor?: string; show_ignored?: boolean }) => {
    const qs = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '' && v !== null) qs.set(k, String(v));
      });
    }
    return request<import('../types').VulnerableAssetsOverviewResponse>(`/risk-insights/vulnerable-assets?${qs}`);
  },
  ignoreVulnerability: (cveId: string, ignore = true) =>
    request<import('../types').VulnerabilityItem>(`/risk-insights/vulnerabilities/${encodeURIComponent(cveId)}/ignore?ignore=${ignore}`, {
      method: 'POST',
    }),
  hardwareLifecycle: () =>
    request<import('../types').HardwareLifecycleResponse>('/risk-insights/hardware-lifecycle'),
  osLifecycle: () =>
    request<import('../types').OSLifecycleResponse>('/risk-insights/os-lifecycle'),
  securityInsights: () =>
    request<import('../types').SecurityInsightsResponse>('/risk-insights/security-insights'),
};

