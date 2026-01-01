
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Zap, 
  Settings, 
  LogOut, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  MoreVertical,
  Instagram,
  Facebook,
  CheckCircle2,
  Clock,
  UserCheck,
  BarChart3
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Lead, LeadStatus, Platform } from './types';
import { generateFollowUp } from './services/geminiService';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ title, value, icon: Icon, colorClass }: { title: string, value: string | number, icon: any, colorClass: string }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    </div>
    <div className={`p-3 rounded-lg ${colorClass}`}>
      <Icon size={24} />
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'leads' | 'automation' | 'settings'>('dashboard');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlatform, setFilterPlatform] = useState<Platform | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<LeadStatus | 'all'>('all');
  const [isSimulating, setIsSimulating] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  // Initial Mock Data
  useEffect(() => {
    const initialLeads: Lead[] = [
      {
        id: '1',
        name: 'John Smith',
        username: '@jsmith_design',
        platform: Platform.INSTAGRAM,
        message: 'I love your services! Can I get a quote for a new website?',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        status: LeadStatus.NEW
      },
      {
        id: '2',
        name: 'Sarah Parker',
        username: 'Sarah Parker',
        platform: Platform.FACEBOOK,
        message: 'Do you offer monthly maintenance packages?',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        status: LeadStatus.CONTACTED
      },
      {
        id: '3',
        name: 'Alex Rivera',
        username: '@arivera_dev',
        platform: Platform.INSTAGRAM,
        message: 'Interested in a collaboration on our next product launch.',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        status: LeadStatus.CONVERTED
      }
    ];
    setLeads(initialLeads);
  }, []);

  // Notifications timeout
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            lead.message.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPlatform = filterPlatform === 'all' || lead.platform === filterPlatform;
      const matchesStatus = filterStatus === 'all' || lead.status === filterStatus;
      return matchesSearch && matchesPlatform && matchesStatus;
    });
  }, [leads, searchTerm, filterPlatform, filterStatus]);

  const stats = useMemo(() => {
    const total = leads.length;
    const converted = leads.filter(l => l.status === LeadStatus.CONVERTED).length;
    const rate = total > 0 ? (converted / total) * 100 : 0;
    
    // Distribution for pie chart
    const insta = leads.filter(l => l.platform === Platform.INSTAGRAM).length;
    const fb = leads.filter(l => l.platform === Platform.FACEBOOK).length;

    // Daily leads over last 7 days (mock trend)
    const trend = [
      { date: 'Mon', count: 4 },
      { date: 'Tue', count: 7 },
      { date: 'Wed', count: 5 },
      { date: 'Thu', count: 12 },
      { date: 'Fri', count: 9 },
      { date: 'Sat', count: 15 },
      { date: 'Sun', count: total },
    ];

    return { total, rate, insta, fb, trend };
  }, [leads]);

  const simulateNewLead = async () => {
    setIsSimulating(true);
    const platforms = [Platform.INSTAGRAM, Platform.FACEBOOK];
    const names = ['Emma Watson', 'Mike Ross', 'Harvey Specter', 'Donna Paulsen'];
    const messages = [
      "Can you send me your pricing list?",
      "Looking for a demo of your product.",
      "How soon can you guys start on a new project?",
      "Checking in to see if you have any availability this month."
    ];

    const randomLead: Lead = {
      id: Math.random().toString(36).substr(2, 9),
      name: names[Math.floor(Math.random() * names.length)],
      username: `@user_${Math.floor(Math.random() * 1000)}`,
      platform: platforms[Math.floor(Math.random() * platforms.length)],
      message: messages[Math.floor(Math.random() * messages.length)],
      timestamp: new Date().toISOString(),
      status: LeadStatus.NEW
    };

    // AI Follow-up automation
    const aiReply = await generateFollowUp(randomLead.name, randomLead.message, randomLead.platform);
    randomLead.aiSuggestedReply = aiReply;

    setTimeout(() => {
      setLeads(prev => [randomLead, ...prev]);
      setIsSimulating(false);
      setNotification({ message: `New lead from ${randomLead.platform}!`, type: 'info' });
    }, 1500);
  };

  const updateLeadStatus = (id: string, status: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
    setNotification({ message: 'Lead status updated successfully', type: 'success' });
  };

  const exportLeads = () => {
    const headers = ['Name', 'Platform', 'Message', 'Timestamp', 'Status'];
    const csvContent = [
      headers.join(','),
      ...leads.map(l => [l.name, l.platform, `"${l.message.replace(/"/g, '""')}"`, l.timestamp, l.status].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'leads_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col p-6">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Zap className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold text-slate-800">LeadFlow AI</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={Users} 
            label="Leads" 
            active={activeTab === 'leads'} 
            onClick={() => setActiveTab('leads')} 
          />
          <SidebarItem 
            icon={Zap} 
            label="Automation" 
            active={activeTab === 'automation'} 
            onClick={() => setActiveTab('automation')} 
          />
          <SidebarItem 
            icon={Settings} 
            label="Settings" 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
          />
        </nav>

        <div className="pt-6 border-t border-slate-100">
          <button className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 w-full rounded-lg transition-colors">
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-10 relative">
        {/* Top Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            <p className="text-slate-500">Manage and automate your social media leads.</p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={simulateNewLead}
              disabled={isSimulating}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-md shadow-indigo-200 disabled:opacity-50"
            >
              {isSimulating ? <Clock className="animate-spin" size={20} /> : <Plus size={20} />}
              <span>{isSimulating ? 'Capturing...' : 'Capture New Lead'}</span>
            </button>
            <button 
              onClick={exportLeads}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition-all"
            >
              <Download size={18} />
              <span>Export CSV</span>
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard 
                title="Total Leads" 
                value={stats.total} 
                icon={Users} 
                colorClass="bg-blue-100 text-blue-600" 
              />
              <StatCard 
                title="Conversion Rate" 
                value={`${stats.rate.toFixed(1)}%`} 
                icon={BarChart3} 
                colorClass="bg-green-100 text-green-600" 
              />
              <StatCard 
                title="Instagram Leads" 
                value={stats.insta} 
                icon={Instagram} 
                colorClass="bg-pink-100 text-pink-600" 
              />
              <StatCard 
                title="Facebook Leads" 
                value={stats.fb} 
                icon={Facebook} 
                colorClass="bg-indigo-100 text-indigo-600" 
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-6">Leads Trend (Last 7 Days)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.trend}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                      />
                      <Area type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-6">Platform Share</h3>
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Instagram', value: stats.insta },
                          { name: 'Facebook', value: stats.fb }
                        ]}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#ec4899" />
                        <Cell fill="#4f46e5" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-6 mt-4">
                   <div className="flex items-center gap-2">
                     <div className="w-3 h-3 rounded-full bg-pink-500"></div>
                     <span className="text-sm text-slate-500">Instagram</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
                     <span className="text-sm text-slate-500">Facebook</span>
                   </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'leads' && (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm animate-in slide-in-from-bottom-4 duration-500">
            {/* Toolbar */}
            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by name or message..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
                  <Filter size={16} className="text-slate-500" />
                  <select 
                    className="bg-transparent text-sm focus:outline-none text-slate-700"
                    value={filterPlatform}
                    onChange={(e) => setFilterPlatform(e.target.value as any)}
                  >
                    <option value="all">All Platforms</option>
                    <option value={Platform.INSTAGRAM}>Instagram</option>
                    <option value={Platform.FACEBOOK}>Facebook</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
                  <select 
                    className="bg-transparent text-sm focus:outline-none text-slate-700"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                  >
                    <option value="all">All Status</option>
                    <option value={LeadStatus.NEW}>New</option>
                    <option value={LeadStatus.CONTACTED}>Contacted</option>
                    <option value={LeadStatus.CONVERTED}>Converted</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-sm uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Lead Information</th>
                    <th className="px-6 py-4 font-semibold">Platform</th>
                    <th className="px-6 py-4 font-semibold">Message Preview</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-slate-800">{lead.name}</p>
                          <p className="text-sm text-slate-500">{lead.username}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {lead.platform === Platform.INSTAGRAM ? 
                            <Instagram size={18} className="text-pink-500" /> : 
                            <Facebook size={18} className="text-indigo-600" />
                          }
                          <span className="text-sm font-medium capitalize">{lead.platform}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-sm text-slate-600 truncate">{lead.message}</p>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase">{new Date(lead.timestamp).toLocaleDateString()}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          lead.status === LeadStatus.NEW ? 'bg-blue-100 text-blue-700' :
                          lead.status === LeadStatus.CONTACTED ? 'bg-amber-100 text-amber-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {lead.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => updateLeadStatus(lead.id, LeadStatus.CONTACTED)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                            title="Mark as Contacted"
                          >
                            <UserCheck size={18} />
                          </button>
                          <button 
                            onClick={() => updateLeadStatus(lead.id, LeadStatus.CONVERTED)}
                            className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                            title="Mark as Converted"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                            <MoreVertical size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredLeads.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                        No leads found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'automation' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in zoom-in-95 duration-500">
             <div className="bg-white p-8 rounded-xl border border-slate-100 shadow-sm">
                <div className="bg-indigo-50 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                  <Zap className="text-indigo-600" size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Active Workflows</h3>
                <p className="text-slate-500 mb-8">Currently monitoring Meta Graph APIs for new interactions.</p>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-3">
                      <Instagram size={20} className="text-pink-500" />
                      <div>
                        <p className="font-semibold text-slate-800">Instagram Comments</p>
                        <p className="text-xs text-green-600 font-medium flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span> Live Monitoring
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-3">
                      <Facebook size={20} className="text-indigo-600" />
                      <div>
                        <p className="font-semibold text-slate-800">Facebook Messenger</p>
                        <p className="text-xs text-green-600 font-medium flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span> Live Monitoring
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-3">
                      <Zap size={20} className="text-amber-500" />
                      <div>
                        <p className="font-semibold text-slate-800">AI Follow-up Suggestion</p>
                        <p className="text-xs text-slate-500 font-medium italic">Gemini 3 Flash</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>
             </div>

             <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-xl shadow-xl text-white">
                <h3 className="text-xl font-bold mb-4">Webhook Configuration</h3>
                <p className="text-indigo-100 mb-6 text-sm">Use this URL to connect LeadFlow AI to n8n, Zapier, or your own custom integration.</p>
                
                <div className="bg-indigo-900/40 p-4 rounded-lg border border-indigo-400/30 mb-8 font-mono text-xs break-all">
                  https://api.leadflow.ai/webhook/v1/meta/{Math.random().toString(36).substr(2, 12)}
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-indigo-200 text-xs uppercase tracking-widest">Setup Guide</h4>
                  <ul className="space-y-3 text-sm">
                    <li className="flex gap-3">
                      <div className="bg-indigo-500/50 w-6 h-6 rounded-full flex items-center justify-center shrink-0">1</div>
                      <span>Create a Meta Developer app and add Instagram/Facebook Graph API.</span>
                    </li>
                    <li className="flex gap-3">
                      <div className="bg-indigo-500/50 w-6 h-6 rounded-full flex items-center justify-center shrink-0">2</div>
                      <span>Subscribe to "comments" and "messages" webhooks using the URL above.</span>
                    </li>
                    <li className="flex gap-3">
                      <div className="bg-indigo-500/50 w-6 h-6 rounded-full flex items-center justify-center shrink-0">3</div>
                      <span>Leads will automatically appear in your dashboard with AI-generated replies.</span>
                    </li>
                  </ul>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-8 max-w-2xl animate-in fade-in duration-500">
            <h3 className="text-xl font-bold text-slate-800 mb-6">General Settings</h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Company Name</label>
                <input type="text" defaultValue="Creative Labs" className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Admin Email</label>
                <input type="email" defaultValue="admin@creativelabs.com" className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">Email Notifications</p>
                  <p className="text-sm text-slate-500">Get alerted when a new lead is captured</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <div className="pt-4 flex justify-end">
                <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-all">
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Notification */}
        {notification && (
          <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-2xl border-l-4 flex items-center gap-3 animate-in slide-in-from-right-10 duration-300 z-50 ${
            notification.type === 'success' ? 'bg-green-50 border-green-500 text-green-800' : 'bg-blue-50 border-blue-500 text-blue-800'
          }`}>
            {notification.type === 'success' ? <CheckCircle2 size={20} /> : <Zap size={20} />}
            <p className="font-semibold">{notification.message}</p>
          </div>
        )}
      </main>
    </div>
  );
}
