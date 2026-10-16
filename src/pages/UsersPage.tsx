import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users as UsersIcon,
  Search,
  Filter,
  Building,
  Laptop,
  Server,
  Smartphone,
  ShieldCheck,
  Download,
  X,
  ExternalLink,
  KeyRound,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';

interface AssignedAsset {
  id: string;
  name: string;
  assetType: 'Workstation' | 'Laptop' | 'Server' | 'Mobile';
  model: string;
  serialNumber: string;
  os: string;
  ipAddress: string;
  status: 'Active' | 'Offline' | 'Maintenance';
}

interface MockUser {
  id: string;
  name: string;
  email: string;
  username: string;
  department: string;
  role: string;
  phone: string;
  location: string;
  domain: string;
  lastLogon: string;
  passwordLastSet: string;
  mfaEnforced: boolean;
  status: 'Active' | 'On Leave' | 'Deactivated';
  assignedAssets: AssignedAsset[];
  licenses: string[];
}

const mockUsers: MockUser[] = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    email: 's.jenkins@acme.corp',
    username: 'sjenkins',
    department: 'Operations',
    role: 'Director of Ops',
    phone: '+1 (415) 890-1201',
    location: 'San Francisco HQ - 4th Floor',
    domain: 'ACME.CORP',
    lastLogon: 'Today at 08:42 AM',
    passwordLastSet: '2024-01-15',
    mfaEnforced: true,
    status: 'Active',
    assignedAssets: [
      {
        id: 'ast-01',
        name: 'OPS-DIR-MBP16',
        assetType: 'Laptop',
        model: 'Apple MacBook Pro 16" (M2 Max)',
        serialNumber: 'C02F8912MD6',
        os: 'macOS Sonoma 14.4',
        ipAddress: '10.0.14.22',
        status: 'Active',
      },
      {
        id: 'ast-02',
        name: 'OPS-IPHONE-CORP',
        assetType: 'Mobile',
        model: 'Apple iPhone 15 Pro (128GB)',
        serialNumber: 'DN6H7821Q1',
        os: 'iOS 17.4',
        ipAddress: '10.0.14.89',
        status: 'Active',
      },
      {
        id: 'ast-03',
        name: 'OPS-VDI-DEVBOX',
        assetType: 'Workstation',
        model: 'VMware Virtual Platform',
        serialNumber: 'VMW-4890-8812',
        os: 'Windows 11 Enterprise',
        ipAddress: '10.0.28.104',
        status: 'Active',
      },
    ],
    licenses: ['Microsoft 365 E5', 'Zoom Enterprise', 'CrowdStrike Falcon', 'Tableau Desktop'],
  },
  {
    id: '2',
    name: 'Alex Rivera',
    email: 'a.rivera@acme.corp',
    username: 'arivera',
    department: 'Engineering',
    role: 'Lead DevOps Engineer',
    phone: '+1 (512) 330-9941',
    location: 'Austin Tech Hub - Floor 2',
    domain: 'ACME.CORP',
    lastLogon: '10 mins ago',
    passwordLastSet: '2024-02-01',
    mfaEnforced: true,
    status: 'Active',
    assignedAssets: [
      {
        id: 'ast-04',
        name: 'ENG-DEV-THINKPAD',
        assetType: 'Laptop',
        model: 'Lenovo ThinkPad P1 Gen 5',
        serialNumber: 'PF38X991',
        os: 'Ubuntu 22.04 LTS',
        ipAddress: '10.0.12.55',
        status: 'Active',
      },
      {
        id: 'ast-05',
        name: 'AWS-BASTION-TUNNEL',
        assetType: 'Server',
        model: 'AWS EC2 t3.large',
        serialNumber: 'i-08a9c148f9812',
        os: 'Ubuntu 22.04 LTS',
        ipAddress: '10.0.20.14',
        status: 'Active',
      },
      {
        id: 'ast-06',
        name: 'ENG-PIXEL-TEST',
        assetType: 'Mobile',
        model: 'Google Pixel 8 Enterprise',
        serialNumber: '8910AB892',
        os: 'Android 14',
        ipAddress: '10.0.12.92',
        status: 'Active',
      },
      {
        id: 'ast-07',
        name: 'ENG-DESK-RIG01',
        assetType: 'Workstation',
        model: 'Dell Precision 3660 Tower',
        serialNumber: '7KL9921',
        os: 'Windows 11 Enterprise',
        ipAddress: '10.0.12.180',
        status: 'Active',
      },
    ],
    licenses: ['GitHub Enterprise', 'AWS IAM Privileged', 'Datadog Pro', 'JetBrains All Products'],
  },
  {
    id: '3',
    name: 'David Kim',
    email: 'd.kim@acme.corp',
    username: 'dkim',
    department: 'Engineering',
    role: 'Principal Architect',
    phone: '+1 (415) 902-1433',
    location: 'San Francisco HQ - 5th Floor',
    domain: 'ACME.CORP',
    lastLogon: 'Yesterday at 05:14 PM',
    passwordLastSet: '2023-11-20',
    mfaEnforced: true,
    status: 'Active',
    assignedAssets: [
      {
        id: 'ast-08',
        name: 'ARCH-MBP-DKIM',
        assetType: 'Laptop',
        model: 'Apple MacBook Pro 14" (M3 Pro)',
        serialNumber: 'C02H1890KL1',
        os: 'macOS Sonoma 14.4',
        ipAddress: '10.0.12.44',
        status: 'Active',
      },
      {
        id: 'ast-09',
        name: 'DEV-LINUX-SANDBOX',
        assetType: 'Workstation',
        model: 'Dell PowerEdge R640 VM',
        serialNumber: 'VMW-9912-3401',
        os: 'Red Hat Enterprise Linux 9.2',
        ipAddress: '10.0.22.88',
        status: 'Active',
      },
    ],
    licenses: ['Enterprise Architect', 'Microsoft 365 E5', 'Lucidchart Enterprise', 'Docker Business'],
  },
  {
    id: '4',
    name: 'Elena Rostova',
    email: 'e.rostova@acme.corp',
    username: 'erostova',
    department: 'Sales',
    role: 'Enterprise Account Exec',
    phone: '+1 (212) 441-8902',
    location: 'New York Office - Suite 800',
    domain: 'ACME.CORP',
    lastLogon: 'Today at 09:12 AM',
    passwordLastSet: '2024-01-10',
    mfaEnforced: true,
    status: 'Active',
    assignedAssets: [
      {
        id: 'ast-10',
        name: 'SALES-SURFACE-PRO',
        assetType: 'Laptop',
        model: 'Microsoft Surface Pro 9',
        serialNumber: '0891234901',
        os: 'Windows 11 Enterprise',
        ipAddress: '10.0.16.45',
        status: 'Active',
      },
      {
        id: 'ast-11',
        name: 'SALES-IPAD-CLIENT',
        assetType: 'Mobile',
        model: 'Apple iPad Air (5th Gen)',
        serialNumber: 'DMP891204',
        os: 'iPadOS 17.3',
        ipAddress: '10.0.16.89',
        status: 'Active',
      },
    ],
    licenses: ['Salesforce Unlimited', 'Microsoft 365 E5', 'DocuSign Enterprise', 'Zoom Enterprise'],
  },
  {
    id: '5',
    name: 'Marcus Vance',
    email: 'm.vance@acme.corp',
    username: 'mvance',
    department: 'Corp Services',
    role: 'Financial Controller',
    phone: '+1 (415) 301-4491',
    location: 'San Francisco HQ - 3rd Floor',
    domain: 'ACME.CORP',
    lastLogon: 'Today at 07:55 AM',
    passwordLastSet: '2023-12-05',
    mfaEnforced: true,
    status: 'Active',
    assignedAssets: [
      {
        id: 'ast-12',
        name: 'FIN-LAPTOP-01',
        assetType: 'Laptop',
        model: 'Dell Latitude 7440',
        serialNumber: '8KL1092',
        os: 'Windows 11 Enterprise',
        ipAddress: '10.0.14.77',
        status: 'Active',
      },
    ],
    licenses: ['SAP S/4HANA Finance', 'Microsoft 365 E5', 'Workday Enterprise', 'Adobe Acrobat Pro'],
  },
  {
    id: '6',
    name: 'Priya Sharma',
    email: 'p.sharma@acme.corp',
    username: 'psharma',
    department: 'IT',
    role: 'Senior Systems Admin',
    phone: '+1 (415) 882-9014',
    location: 'San Francisco HQ - IT Operations Center',
    domain: 'ACME.CORP',
    lastLogon: 'Currently Active',
    passwordLastSet: '2024-03-01',
    mfaEnforced: true,
    status: 'Active',
    assignedAssets: [
      {
        id: 'ast-13',
        name: 'IT-ADMIN-CONSOLE',
        assetType: 'Workstation',
        model: 'Dell Precision 5820 Workstation',
        serialNumber: '89KL2201',
        os: 'Windows 11 Enterprise (PAW)',
        ipAddress: '10.0.2.15',
        status: 'Active',
      },
      {
        id: 'ast-14',
        name: 'IT-SEC-SURFACE',
        assetType: 'Laptop',
        model: 'Microsoft Surface Laptop Studio 2',
        serialNumber: '99201401A',
        os: 'Windows 11 Enterprise',
        ipAddress: '10.0.2.40',
        status: 'Active',
      },
    ],
    licenses: ['Active Directory Domain Admin', 'Atlas Pro', 'CrowdStrike Admin', 'VMware vCenter Ops'],
  },
  {
    id: '7',
    name: 'Thomas Bradley',
    email: 't.bradley@acme.corp',
    username: 'tbradley',
    department: 'IT',
    role: 'Security Operations Analyst',
    phone: '+1 (415) 882-9015',
    location: 'San Francisco HQ - Cyber Defense Room',
    domain: 'ACME.CORP',
    lastLogon: 'Currently Active',
    passwordLastSet: '2024-02-18',
    mfaEnforced: true,
    status: 'Active',
    assignedAssets: [
      {
        id: 'ast-15',
        name: 'SOC-ANALYST-RIG01',
        assetType: 'Workstation',
        model: 'HP Z4 G5 Workstation',
        serialNumber: 'CZC9812KL1',
        os: 'Windows 11 Enterprise (Hardened)',
        ipAddress: '10.0.4.88',
        status: 'Active',
      },
      {
        id: 'ast-16',
        name: 'SOC-MAC-THOMAS',
        assetType: 'Laptop',
        model: 'Apple MacBook Pro 14"',
        serialNumber: 'C02G9012KA8',
        os: 'macOS Sonoma 14.4',
        ipAddress: '10.0.4.112',
        status: 'Active',
      },
    ],
    licenses: ['Splunk Enterprise Security', 'SentinelOne EDR', 'Wireshark Pro', 'Burp Suite Pro'],
  },
  {
    id: '8',
    name: 'Chloe Dubois',
    email: 'c.dubois@acme.corp',
    username: 'cdubois',
    department: 'Operations',
    role: 'Facilities Coordinator',
    phone: '+1 (415) 301-8910',
    location: 'San Francisco HQ - Building Management',
    domain: 'ACME.CORP',
    lastLogon: '3 hours ago',
    passwordLastSet: '2023-10-14',
    mfaEnforced: true,
    status: 'Active',
    assignedAssets: [
      {
        id: 'ast-17',
        name: 'FAC-DESK-01',
        assetType: 'Workstation',
        model: 'Dell OptiPlex 7000 Micro',
        serialNumber: '44JK891',
        os: 'Windows 11 Enterprise',
        ipAddress: '10.0.18.29',
        status: 'Active',
      },
    ],
    licenses: ['Johnson Controls Metasys', 'Microsoft 365 E3', 'Slack Enterprise'],
  },
];

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState<MockUser | null>(null);

  const filteredUsers = mockUsers.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'All' || u.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const handleExport = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        'Name,Email,Username,Department,Role,Phone,Location,Domain,MFA Enforced,Assigned Assets Count,Status',
        ...filteredUsers.map(
          (u) =>
            `"${u.name}","${u.email}","${u.username}","${u.department}","${u.role}","${u.phone}","${u.location}","${u.domain}","${u.mfaEnforced}","${u.assignedAssets.length}","${u.status}"`
        ),
      ].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `atlas_users_directory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getAssetIcon = (type: string) => {
    switch (type) {
      case 'Server':
        return <Server className="h-4 w-4 text-purple-600" />;
      case 'Mobile':
        return <Smartphone className="h-4 w-4 text-emerald-600" />;
      default:
        return <Laptop className="h-4 w-4 text-blue-600" />;
    }
  };

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-6 font-sans">
      {/* ─── PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#181929]/10 border border-[#181929]/20 flex items-center justify-center text-[#181929] shrink-0">
            <UsersIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                Users &amp; Identity Directory
              </h1>
              <span className="bg-[#181929]/10 text-[#181929] text-[11px] font-semibold px-2 py-0.5 rounded-md">
                Active Directory Correlated
              </span>
            </div>
            <p className="text-[12px] text-slate-500">
              Correlated identities, assigned endpoint hardware, and licensed software entitlements
            </p>
          </div>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-slate-700 bg-white border border-[#e6e8eb] hover:bg-slate-50 rounded-md transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" />
          Export Directory
        </button>
      </div>

      {/* ─── SUMMARY KPI ROW ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Total Users</div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">16,479</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">↑ 1.1% last 30 days</div>
        </div>
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Active Departments</div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">6 Active</div>
          <div className="text-[11px] text-slate-500 mt-1">Operations leading (23.7%)</div>
        </div>
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Assigned Hardware Assets</div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">21,840</div>
          <div className="text-[11px] text-slate-500 mt-1">1.32 devices per active user</div>
        </div>
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs">
          <div className="text-[12px] font-semibold text-slate-500">Privileged Accounts</div>
          <div className="text-[28px] font-bold text-slate-900 mt-1">142</div>
          <div className="text-[11px] text-amber-600 font-medium mt-1">MFA Enforced 100%</div>
        </div>
      </div>

      {/* ─── DIRECTORY TABLE & CONTROLS ─── */}
      <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search user, email, username, or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-2.5 py-1.5 text-[12px] bg-slate-50 border border-slate-200 rounded-md font-medium text-slate-700 focus:outline-none focus:border-[#181929] cursor-pointer"
            >
              <option value="All">All Departments</option>
              <option value="Operations">Operations</option>
              <option value="Engineering">Engineering</option>
              <option value="Sales">Sales</option>
              <option value="Corp Services">Corp Services</option>
              <option value="IT">IT</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-[12px] font-semibold">
              <tr>
                <th className="py-2.5 px-3">User &amp; Identity</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Role / Title</th>
                <th className="py-2.5 px-3 text-center">Assigned Assets</th>
                <th className="py-2.5 px-3">Domain / AD</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr
                  key={u.id}
                  onClick={() => setSelectedUser(u)}
                  className={`hover:bg-[#181929]/5 cursor-pointer transition-colors ${selectedUser?.id === u.id ? 'bg-[#181929]/10' : ''
                    }`}
                >
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[12px] shrink-0 border border-slate-300">
                        {u.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {u.mfaEnforced && (
                            <span title="MFA Enforced">
                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Building className="h-3.5 w-3.5 text-slate-400" />
                      <span>{u.department}</span>
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{u.role}</td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 font-mono font-semibold text-slate-800 text-[11px]">
                      <Laptop className="h-3.5 w-3.5 text-slate-500" />
                      <span>{u.assignedAssets.length} devices</span>
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                    {u.domain}\{u.username}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── ATLAS USER 360° SLIDE-OVER DRAWER ─── */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-slate-900/30 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-lg bg-white h-full shadow-2xl overflow-y-auto border-l border-[#e6e8eb] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div>
              <div className="p-6 border-b border-[#e6e8eb] bg-slate-50 flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-[#181929] text-white font-bold flex items-center justify-center text-[16px] shadow-xs">
                    {selectedUser.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <h2 className="text-[18px] font-bold text-slate-900 leading-tight">
                      {selectedUser.name}
                    </h2>
                    <p className="text-[12px] text-slate-600 font-medium">{selectedUser.role}</p>
                    <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <UserCheck className="h-3 w-3" /> {selectedUser.status} Employee
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Content Body */}
              <div className="p-6 space-y-6 text-[13px]">
                {/* Active Directory & Security Summary */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2.5">
                  <h3 className="text-[12px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5 text-[#181929]" />
                    Active Directory Identity
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Domain &amp; Account</span>
                      <span className="font-mono text-slate-800 font-medium">
                        {selectedUser.domain}\{selectedUser.username}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Last Logon</span>
                      <span className="text-slate-800 font-medium">{selectedUser.lastLogon}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Location</span>
                      <span className="text-slate-800 font-medium">{selectedUser.location}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">MFA Security</span>
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Enforced
                      </span>
                    </div>
                  </div>
                </div>

                {/* Assigned Hardware Assets (Atlas Signature) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[12px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Laptop className="h-3.5 w-3.5 text-[#181929]" />
                      Assigned Endpoints ({selectedUser.assignedAssets.length})
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {selectedUser.assignedAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="bg-white border border-[#e6e8eb] hover:border-[#181929]/30 rounded-lg p-3.5 transition-all shadow-xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getAssetIcon(asset.assetType)}
                            <span className="font-bold text-slate-900 text-[13px]">
                              {asset.name}
                            </span>
                          </div>
                          <Link
                            to={`/assets`}
                            className="text-[11px] font-semibold text-[#181929] hover:underline flex items-center gap-1"
                          >
                            <span>Inspect Asset</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                          <div>
                            <span className="text-slate-400">Model: </span>
                            <span className="font-medium text-slate-800">{asset.model}</span>
                          </div>
                          <div>
                            <span className="text-slate-400">Serial #: </span>
                            <span className="font-mono text-slate-800">{asset.serialNumber}</span>
                          </div>
                          <div>
                            <span className="text-slate-400">OS: </span>
                            <span className="text-slate-800">{asset.os}</span>
                          </div>
                          <div>
                            <span className="text-slate-400">IP: </span>
                            <span className="font-mono text-slate-800">{asset.ipAddress}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Licensed Software & Subscriptions */}
                <div className="space-y-2.5">
                  <h3 className="text-[12px] font-bold text-slate-800 uppercase tracking-wider">
                    Software Entitlements &amp; Subscriptions
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedUser.licenses.map((lic) => (
                      <span
                        key={lic}
                        className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 text-slate-800 border border-slate-200"
                      >
                        {lic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-[#e6e8eb] bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Correlated by Atlas AD Discovery</span>
              <button
                onClick={() => setSelectedUser(null)}
                className="px-3.5 py-1.5 text-[12px] font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-md transition-colors"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
