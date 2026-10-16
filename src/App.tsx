import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './utils/auth';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import VulnerableAssetsPage from './pages/VulnerableAssetsPage';
import IgnoredAssetsPage from './pages/IgnoredAssetsPage';
import ActiveVulnerabilitiesPage from './pages/ActiveVulnerabilitiesPage';
import IgnoredVulnerabilitiesPage from './pages/IgnoredVulnerabilitiesPage';
import UsersPage from './pages/UsersPage';
import AssetsPage from './pages/AssetsPage';
import AssetDetailPage from './pages/AssetDetailPage';
import DiscoveryPage from './pages/DiscoveryPage';
import ImportPage from './pages/ImportPage';
import SoftwarePage from './pages/SoftwarePage';
import AuditPage from './pages/AuditPage';
import TopologyPage from './pages/TopologyPage';
import FlowBuilderPage from './pages/FlowBuilderPage';
import HardwareLifecyclePage from './pages/HardwareLifecyclePage';
import OSLifecyclePage from './pages/OSLifecyclePage';
import InsightsPage from './pages/InsightsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <AppLayout>{children}</AppLayout>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        {/* Dashboards (Atlas Acme Risk Review) */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        
        {/* Assets & Software */}
        <Route path="/assets" element={<ProtectedRoute><AssetsPage /></ProtectedRoute>} />
        <Route path="/assets/:id" element={<ProtectedRoute><AssetDetailPage /></ProtectedRoute>} />
        <Route path="/software" element={<ProtectedRoute><SoftwarePage /></ProtectedRoute>} />
        
        {/* Users */}
        <Route path="/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
        
        {/* Risk Insights Sub-routes */}
        <Route path="/risk-insights" element={<Navigate to="/risk-insights/vulnerable-assets" replace />} />
        <Route path="/risk-insights/vulnerable-assets" element={<ProtectedRoute><VulnerableAssetsPage /></ProtectedRoute>} />
        <Route path="/risk-insights/ignored-assets" element={<ProtectedRoute><IgnoredAssetsPage /></ProtectedRoute>} />
        <Route path="/risk-insights/active-vulnerabilities" element={<ProtectedRoute><ActiveVulnerabilitiesPage /></ProtectedRoute>} />
        <Route path="/risk-insights/ignored-vulnerabilities" element={<ProtectedRoute><IgnoredVulnerabilitiesPage /></ProtectedRoute>} />
        <Route path="/risk-insights/hardware-lifecycle" element={<ProtectedRoute><HardwareLifecyclePage /></ProtectedRoute>} />
        <Route path="/risk-insights/os-lifecycle" element={<ProtectedRoute><OSLifecyclePage /></ProtectedRoute>} />
        <Route path="/risk-insights/insights" element={<ProtectedRoute><InsightsPage /></ProtectedRoute>} />
        
        {/* Discovery & Tools */}
        <Route path="/discovery" element={<ProtectedRoute><DiscoveryPage /></ProtectedRoute>} />
        <Route path="/import" element={<ProtectedRoute><ImportPage /></ProtectedRoute>} />
        <Route path="/audit" element={<ProtectedRoute><AuditPage /></ProtectedRoute>} />
        <Route path="/topology" element={<ProtectedRoute><TopologyPage /></ProtectedRoute>} />
        <Route path="/flow-builder" element={<ProtectedRoute><FlowBuilderPage /></ProtectedRoute>} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
