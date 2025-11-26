
import React, { useState, useEffect } from 'react';
import { Agency, AgencyStatus, AgencyType, Coordinates, Incident } from './types';
import MapBoard from './components/MapBoard';
import AuthScreen from './components/AgencyForm'; 
import AICoordinator from './components/AICoordinator';
import LandingPage from './components/LandingPage';
import PublicReportForm from './components/PublicReportForm';
import { generateMockAgencies, generateMockIncidents } from './services/mockData';
import { Radio, AlertCircle, Users, Menu, X, LocateFixed, Clock, ShieldCheck, Ban, Check, Eye, FileText, Truck, Phone, Bell, ArrowLeft } from 'lucide-react';

// Default Center: Bengaluru, Karnataka, India
const DEFAULT_CENTER: Coordinates = { lat: 12.9716, lng: 77.5946 };

type ViewState = 'landing' | 'auth' | 'report' | 'dashboard' | 'public-map';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('landing');
  const [currentUser, setCurrentUser] = useState<Agency | null>(null);
  const [center, setCenter] = useState<Coordinates>(DEFAULT_CENTER);
  
  // Data State
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  
  // UI State
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'incidents' | 'agencies' | 'admin'>('incidents');
  const [authError, setAuthError] = useState<string | null>(null);
  const [viewCertificate, setViewCertificate] = useState<Agency | null>(null);
  const [notifications, setNotifications] = useState<Incident[]>([]);

  // 1. Initial Data Load
  useEffect(() => {
    // Load mock data centered on Bengaluru
    setAgencies(generateMockAgencies(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng));
    setIncidents(generateMockIncidents(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng));
  }, []);

  // 2. Simulate Movement (Real-time updates)
  useEffect(() => {
    if (!currentUser && view !== 'public-map') return;

    const interval = setInterval(() => {
      setAgencies(prev => prev.map(a => {
        // Don't move the user or stationary admin
        if ((currentUser && a.isSelf) || a.type === AgencyType.ADMIN) return a;
        
        const moveFactor = 0.0001; // Small random movement
        return {
          ...a,
          location: {
            lat: a.location.lat + (Math.random() - 0.5) * moveFactor,
            lng: a.location.lng + (Math.random() - 0.5) * moveFactor
          }
        };
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [currentUser, view]);

  // Check for assigned incidents on login or data change
  useEffect(() => {
    if (currentUser && currentUser.role === 'Agency') {
        const myAssignments = incidents.filter(inc => inc.assignedAgencyId === currentUser.id && inc.status === 'Assigned');
        setNotifications(myAssignments);
    } else {
        setNotifications([]);
    }
  }, [currentUser, incidents]);

  // Auth Handlers
  const handleLogin = (email: string, pass: string) => {
    const user = agencies.find(a => a.email === email && a.password === pass);
    if (user) {
        setCurrentUser({ ...user, isSelf: true });
        setAuthError(null);
        setView('dashboard');
        // If Admin, switch tab to admin immediately
        if (user.role === 'Admin') setActiveTab('admin');
    } else {
        setAuthError("Invalid credentials. Please try again.");
    }
  };

  const handleRegister = (data: Partial<Agency>) => {
    if (!data.name || !data.email) return;

    // Check if email exists
    if (agencies.some(a => a.email === data.email)) {
        setAuthError("Email already registered.");
        return;
    }

    const newAgency: Agency = {
      id: `new-${Date.now()}`,
      name: data.name!,
      type: data.type || AgencyType.MEDICAL,
      status: AgencyStatus.OFFLINE,
      location: data.location || DEFAULT_CENTER, // Use provided location from form
      contact: data.contact || '',
      email: data.email,
      password: data.password,
      role: 'Agency',
      approvalStatus: 'Pending',
      certificate: data.certificate,
      isSelf: true,
      resources: data.resources // Pass the resources from form
    };

    setAgencies(prev => [...prev, newAgency]);
    setCurrentUser(newAgency);
    setAuthError(null);
    setView('dashboard'); // Go to dashboard (which will show pending screen)
  };

  const handlePublicIncidentSubmit = (incidentData: Partial<Incident>) => {
    const newIncident: Incident = {
        id: `pub-${Date.now()}`,
        title: incidentData.title || 'Public Report',
        description: incidentData.description || 'Reported via public portal',
        type: incidentData.type || 'Other',
        severity: 'High',
        status: 'New',
        timestamp: new Date(),
        location: incidentData.location || DEFAULT_CENTER
    };

    setIncidents(prev => [newIncident, ...prev]);
    // Optionally show a success alert here
    alert("Incident Reported Successfully. Help is on the way.");
    setView('landing');
  };

  const handleApprove = (id: string, approve: boolean) => {
    setAgencies(prev => prev.map(a => {
        if (a.id === id) {
            return { ...a, approvalStatus: approve ? 'Approved' : 'Rejected', status: approve ? AgencyStatus.AVAILABLE : AgencyStatus.OFFLINE };
        }
        return a;
    }));
  };

  const handleAssignIncident = (agencyId: string) => {
      if (!selectedIncident) return;
      
      // Update Incident Status
      setIncidents(prev => prev.map(inc => {
          if (inc.id === selectedIncident.id) {
              return { ...inc, status: 'Assigned', assignedAgencyId: agencyId };
          }
          return inc;
      }));

      // Update Agency Status to BUSY
      setAgencies(prev => prev.map(a => {
          if (a.id === agencyId) {
              return { ...a, status: AgencyStatus.BUSY };
          }
          return a;
      }));

      // Update the selected incident in local state to reflect changes immediately
      setSelectedIncident(prev => prev ? { ...prev, status: 'Assigned', assignedAgencyId: agencyId } : null);
  };

  const handleStatusUpdate = (newStatus: AgencyStatus) => {
      if (!currentUser) return;
      
      const updatedUser = { ...currentUser, status: newStatus };
      setCurrentUser(updatedUser);

      setAgencies(prev => prev.map(a => {
          if (a.id === currentUser.id) {
              return updatedUser;
          }
          return a;
      }));
  };

  const handleLogout = () => {
      setCurrentUser(null);
      setView('landing');
  };

  // Logic: Only Approved Agencies are visible on map, plus the current user if they are approved
  // Admin sees all approved agencies.
  const visibleAgencies = agencies.filter(a => a.approvalStatus === 'Approved' && a.type !== AgencyType.ADMIN);

  // VIEW ROUTING
  if (view === 'landing') {
      return <LandingPage onLoginClick={() => setView('auth')} onReportClick={() => setView('report')} onMapClick={() => setView('public-map')} />;
  }

  if (view === 'report') {
      return <PublicReportForm onSubmit={handlePublicIncidentSubmit} onBack={() => setView('landing')} />;
  }

  if (view === 'auth') {
      return (
        <div className="relative">
            <button 
                onClick={() => setView('landing')} 
                className="absolute top-4 left-4 z-50 text-gray-400 hover:text-white"
            >
                &larr; Back
            </button>
            <AuthScreen onLogin={handleLogin} onRegister={handleRegister} error={authError} />
        </div>
      );
  }

  if (view === 'public-map') {
      return (
        <div className="flex h-screen bg-gray-900 relative">
            <div className="absolute top-4 left-4 z-[2000]">
                <button 
                    onClick={() => {
                        setView('landing');
                        setSelectedAgency(null);
                    }} 
                    className="bg-gray-800 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 hover:bg-gray-700"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </button>
            </div>

            <MapBoard 
                center={center}
                agencies={visibleAgencies}
                incidents={[]} // Don't show incidents to public
                onIncidentClick={() => {}}
                onAgencyClick={(ag) => setSelectedAgency(ag)}
            />

            {selectedAgency && (
                <div className="absolute bottom-0 left-0 right-0 md:bottom-auto md:top-4 md:right-4 md:left-auto z-[2000] w-full md:w-80 bg-gray-800/95 backdrop-blur-md border-t md:border border-gray-600 rounded-t-xl md:rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4">
                    <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-900/50">
                        <h2 className="font-bold text-white text-sm">{selectedAgency.name}</h2>
                        <button onClick={() => setSelectedAgency(null)} className="text-gray-400 hover:text-white">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="p-5 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white bg-blue-600`}>
                                {selectedAgency.name[0]}
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase">{selectedAgency.type}</p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className={`w-2 h-2 rounded-full ${selectedAgency.status === AgencyStatus.AVAILABLE ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                                    <span className="text-xs text-gray-300">{selectedAgency.status}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="pt-2">
                            <a href={`tel:${selectedAgency.contact}`} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors">
                                <Phone className="w-5 h-5" /> Call {selectedAgency.contact}
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
      );
  }

  // DASHBOARD VIEW (Requires currentUser)
  if (!currentUser) return null; // Should not happen based on flow logic

  // Render Pending Screen
  if (currentUser.approvalStatus === 'Pending') {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4 text-center">
            <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-md w-full border border-gray-700 animate-in zoom-in duration-300">
                <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Clock className="w-8 h-8 text-yellow-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Registration Pending</h2>
                <p className="text-gray-400 mb-6">
                    Your agency registration for <strong>{currentUser.name}</strong> is currently under review by the Central Command Admin.
                </p>
                <div className="bg-gray-700/50 p-4 rounded-lg text-left mb-6">
                    <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Submitted Documents</p>
                    <div className="flex items-center gap-2 text-gray-300">
                        <ShieldCheck className="w-4 h-4 text-green-500" />
                        <span className="text-sm truncate">{currentUser.certificate || 'Certificate.pdf'}</span>
                    </div>
                </div>
                <button 
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-white text-sm underline"
                >
                    Return to Login
                </button>
            </div>
        </div>
    );
  }

  if (currentUser.approvalStatus === 'Rejected') {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4 text-center">
            <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-md w-full border border-red-900">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Ban className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Registration Rejected</h2>
                <p className="text-gray-400 mb-6">
                    Your request has been declined by the administrator. Please contact support.
                </p>
                <button onClick={handleLogout} className="text-blue-400 hover:underline">Back</button>
            </div>
        </div>
      );
  }

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden relative">
      
      {/* Notifications Overlay */}
      {notifications.length > 0 && (
          <div className="absolute top-4 left-0 right-0 z-[2000] flex justify-center pointer-events-none">
              <div className="bg-blue-600 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 pointer-events-auto">
                  <Bell className="w-5 h-5 animate-bounce" />
                  <span className="font-medium text-sm">
                      {notifications.length} New Incident Assignment{notifications.length > 1 ? 's' : ''}!
                  </span>
                  <button 
                    onClick={() => {
                        setSelectedIncident(notifications[0]);
                        setCenter(notifications[0].location);
                        setNotifications([]); // Dismiss visual alert but keep them in sidebar
                    }}
                    className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full text-xs font-bold transition-colors"
                  >
                      View
                  </button>
              </div>
          </div>
      )}

      {/* Sidebar */}
      <div className={`
        absolute md:relative z-20 h-full bg-gray-800 border-r border-gray-700 flex flex-col shadow-2xl
        transition-all duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0 w-80' : '-translate-x-full w-80 md:w-0 md:translate-x-0 md:overflow-hidden'}
      `}>
        {/* Sidebar Header */}
        <div className="p-4 bg-gray-900 border-b border-gray-700 flex items-center justify-between min-w-[20rem]">
            <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-red-500 animate-pulse" />
                <h1 className="font-bold text-lg tracking-wide">RescueConnect <span className="text-xs font-normal text-gray-500 ml-1">KA</span></h1>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
            </button>
        </div>

        {/* User Status Card */}
        <div className="p-4 bg-gray-800 border-b border-gray-700 min-w-[20rem]">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${currentUser.role === 'Admin' ? 'bg-purple-600' : 'bg-blue-600'}`}>
                    {currentUser.role === 'Admin' ? 'AD' : currentUser.name[0]}
                </div>
                <div className="flex-1 overflow-hidden">
                    <p className="font-semibold text-sm truncate">{currentUser.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`w-2 h-2 rounded-full ${
                             currentUser.status === AgencyStatus.AVAILABLE ? 'bg-green-500' : 
                             currentUser.status === AgencyStatus.BUSY ? 'bg-orange-500' : 'bg-gray-500'
                        }`}></span>
                        <span className="text-xs text-gray-400">{currentUser.role} • {currentUser.status}</span>
                    </div>
                </div>
                <button onClick={handleLogout} className="text-xs text-red-400 hover:text-red-300">
                    Logout
                </button>
            </div>

            {/* Status Control for Agencies */}
            {currentUser.role === 'Agency' && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                    <button 
                        onClick={() => handleStatusUpdate(AgencyStatus.AVAILABLE)}
                        className={`text-[10px] py-1.5 px-2 rounded font-medium border transition-colors ${
                            currentUser.status === AgencyStatus.AVAILABLE 
                            ? 'bg-green-900/40 border-green-500 text-green-400' 
                            : 'bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600'
                        }`}
                    >
                        Available
                    </button>
                    <button 
                        onClick={() => handleStatusUpdate(AgencyStatus.BUSY)}
                        className={`text-[10px] py-1.5 px-2 rounded font-medium border transition-colors ${
                            currentUser.status === AgencyStatus.BUSY 
                            ? 'bg-orange-900/40 border-orange-500 text-orange-400' 
                            : 'bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600'
                        }`}
                    >
                        Busy
                    </button>
                    <button 
                        onClick={() => handleStatusUpdate(AgencyStatus.OFFLINE)}
                        className={`text-[10px] py-1.5 px-2 rounded font-medium border transition-colors ${
                            currentUser.status === AgencyStatus.OFFLINE 
                            ? 'bg-gray-600 border-gray-400 text-white' 
                            : 'bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600'
                        }`}
                    >
                        Offline
                    </button>
                </div>
            )}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700 min-w-[20rem]">
            {currentUser.role === 'Admin' ? (
                <button 
                    onClick={() => setActiveTab('admin')}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'admin' ? 'text-purple-400 border-b-2 border-purple-400 bg-gray-700/30' : 'text-gray-400 hover:text-gray-200'}`}
                >
                    <div className="flex items-center justify-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        Requests
                        {agencies.filter(a => a.approvalStatus === 'Pending').length > 0 && (
                            <span className="bg-purple-500 text-white text-[10px] px-1.5 rounded-full">
                                {agencies.filter(a => a.approvalStatus === 'Pending').length}
                            </span>
                        )}
                    </div>
                </button>
            ) : (
                <button 
                    onClick={() => setActiveTab('incidents')}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'incidents' ? 'text-blue-400 border-b-2 border-blue-400 bg-gray-700/30' : 'text-gray-400 hover:text-gray-200'}`}
                >
                    <div className="flex items-center justify-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Incidents
                        {notifications.length > 0 && (
                            <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full">
                                {notifications.length}
                            </span>
                        )}
                    </div>
                </button>
            )}
            
            <button 
                onClick={() => setActiveTab('agencies')}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'agencies' ? 'text-blue-400 border-b-2 border-blue-400 bg-gray-700/30' : 'text-gray-400 hover:text-gray-200'}`}
            >
                <div className="flex items-center justify-center gap-2">
                    <Users className="w-4 h-4" />
                    Active Units
                </div>
            </button>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto min-w-[20rem]">
            {activeTab === 'incidents' && currentUser.role !== 'Admin' && (
                <div className="divide-y divide-gray-700">
                    {incidents.map(inc => {
                        const isAssignedToMe = inc.assignedAgencyId === currentUser.id;
                        return (
                            <div 
                                key={inc.id} 
                                onClick={() => {
                                    handleIncidentClick(inc);
                                    setCenter(inc.location);
                                }}
                                className={`p-4 hover:bg-gray-700/50 cursor-pointer transition-colors border-l-4 relative ${
                                    selectedIncident?.id === inc.id ? 'bg-gray-700/50 border-blue-500' : 
                                    isAssignedToMe ? 'bg-blue-900/10 border-blue-400' : 'border-transparent'
                                }`}
                            >
                                {isAssignedToMe && (
                                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm">
                                        <Bell className="w-3 h-3" /> ASSIGNED
                                    </div>
                                )}
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="font-semibold text-sm text-gray-200 pr-16">{inc.title}</h3>
                                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${inc.severity === 'Critical' ? 'bg-red-900 text-red-200' : 'bg-yellow-900 text-yellow-200'}`}>
                                        {inc.severity}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400 line-clamp-2 mb-2">{inc.description}</p>
                                <div className="flex items-center text-xs text-gray-500">
                                    <span>{new Date(inc.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                    <span className="mx-1">•</span>
                                    <span>{inc.type}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {activeTab === 'agencies' && (
                <div className="divide-y divide-gray-700">
                    {visibleAgencies.map(agent => (
                        <div 
                            key={agent.id}
                            onClick={() => {
                                setSelectedAgency(agent);
                                setCenter(agent.location);
                            }} 
                            className="p-4 hover:bg-gray-700/50 cursor-pointer transition-colors flex items-center justify-between"
                        >
                            <div>
                                <h3 className="font-medium text-sm text-gray-200">{agent.name} {agent.isSelf && '(You)'}</h3>
                                <p className="text-xs text-gray-400 mt-0.5">{agent.type} • {agent.contact}</p>
                            </div>
                            <div className={`w-2 h-2 rounded-full ${agent.status === AgencyStatus.AVAILABLE ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'admin' && currentUser.role === 'Admin' && (
                 <div className="divide-y divide-gray-700">
                    {agencies.filter(a => a.approvalStatus === 'Pending').length === 0 ? (
                        <div className="p-8 text-center text-gray-500 text-sm">No pending requests</div>
                    ) : (
                        agencies.filter(a => a.approvalStatus === 'Pending').map(agent => (
                            <div key={agent.id} className="p-4 bg-gray-800/50">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-sm text-white">{agent.name}</h3>
                                    <span className="text-[10px] bg-yellow-900 text-yellow-200 px-1 rounded">Pending</span>
                                </div>
                                <div className="text-xs text-gray-400 space-y-1 mb-3">
                                    <p>Type: {agent.type}</p>
                                    <p>Email: {agent.email}</p>
                                    <button 
                                        onClick={() => setViewCertificate(agent)}
                                        className="text-xs text-blue-300 hover:text-white underline flex items-center gap-1 mt-1 p-1 -ml-1 rounded hover:bg-blue-900/30 transition-colors"
                                    >
                                        <Eye className="w-3 h-3" /> View Certificate: {agent.certificate || 'doc.pdf'}
                                    </button>
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => handleApprove(agent.id, true)}
                                        className="flex-1 bg-green-600 hover:bg-green-500 text-white text-xs py-1.5 rounded flex items-center justify-center gap-1"
                                    >
                                        <Check className="w-3 h-3" /> Approve
                                    </button>
                                    <button 
                                        onClick={() => handleApprove(agent.id, false)}
                                        className="flex-1 bg-red-600 hover:bg-red-500 text-white text-xs py-1.5 rounded flex items-center justify-center gap-1"
                                    >
                                        <X className="w-3 h-3" /> Reject
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                 </div>
            )}
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 relative h-full">
        {/* Floating Menu Button (Mobile) */}
        {!sidebarOpen && (
            <button 
                onClick={() => setSidebarOpen(true)}
                className="absolute top-4 left-4 z-10 bg-gray-800 p-2 rounded-lg shadow-lg text-white hover:bg-gray-700 transition-colors"
            >
                <Menu className="w-6 h-6" />
            </button>
        )}

        <MapBoard 
            center={center}
            agencies={visibleAgencies}
            incidents={incidents}
            onIncidentClick={(inc) => {
                setSelectedIncident(inc);
                // Only close sidebar on mobile (width < 768px matches Tailwind 'md')
                if (window.innerWidth < 768) {
                    setSidebarOpen(false);
                }
            }}
            onAgencyClick={(ag) => setSelectedAgency(ag)}
        />

        {/* Action Buttons overlay at bottom */}
        <div className="absolute bottom-6 right-6 z-[400] flex flex-col gap-3">
             <button 
                onClick={() => setCenter(DEFAULT_CENTER)}
                className="bg-gray-800 p-3 rounded-full text-white shadow-lg border border-gray-700 hover:bg-gray-700 transition-colors"
                title="Reset View"
             >
                 <LocateFixed className="w-6 h-6" />
             </button>
        </div>

        {/* AI Coordinator Modal (Serves as Incident Detail & Assignment Panel) */}
        {selectedIncident && (
            <AICoordinator 
                incident={selectedIncident} 
                onClose={() => setSelectedIncident(null)}
                currentUser={currentUser}
                agencies={agencies}
                onAssign={handleAssignIncident}
            />
        )}

        {/* Agency Detail Modal (For Active Units) */}
        {selectedAgency && (
            <div className="absolute top-4 left-4 right-4 md:left-auto md:right-4 z-[1000] w-auto md:w-96 bg-gray-800/95 backdrop-blur-md border border-gray-600 rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right-4">
                <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-900/50">
                    <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${selectedAgency.status === 'Available' ? 'bg-green-600' : 'bg-orange-500'}`}>
                            {selectedAgency.name[0]}
                        </span>
                        <div>
                            <h2 className="font-bold text-white text-sm">{selectedAgency.name}</h2>
                            <p className="text-xs text-gray-400">{selectedAgency.type}</p>
                        </div>
                    </div>
                    <button onClick={() => setSelectedAgency(null)} className="text-gray-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    {/* Status & Contact */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-gray-700/50 p-2 rounded border border-gray-600 flex items-center gap-2">
                            <Phone className="w-4 h-4 text-blue-400" />
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase">Contact</p>
                                <p className="text-xs font-medium">{selectedAgency.contact}</p>
                            </div>
                        </div>
                        <div className="bg-gray-700/50 p-2 rounded border border-gray-600 flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${selectedAgency.status === 'Available' ? 'bg-green-500' : 'bg-orange-500'}`} />
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase">Status</p>
                                <p className="text-xs font-medium">{selectedAgency.status}</p>
                            </div>
                        </div>
                    </div>

                    {/* Resources Section */}
                    <div className="border-t border-gray-700 pt-3">
                         <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Resource Inventory</h3>
                         {selectedAgency.resources ? (
                             <div className="grid grid-cols-2 gap-3 mb-3">
                                 <div className="bg-blue-900/20 p-3 rounded-lg border border-blue-800/50 text-center">
                                     <Truck className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                                     <span className="block text-xl font-bold text-white">{selectedAgency.resources.vehicleCount}</span>
                                     <span className="text-[10px] text-blue-300 uppercase">Vehicles</span>
                                 </div>
                                 <div className="bg-blue-900/20 p-3 rounded-lg border border-blue-800/50 text-center">
                                     <Users className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                                     <span className="block text-xl font-bold text-white">{selectedAgency.resources.personnelCount}</span>
                                     <span className="text-[10px] text-blue-300 uppercase">Personnel</span>
                                 </div>
                                 {selectedAgency.resources.description && (
                                     <div className="col-span-2 bg-gray-700/30 p-3 rounded text-xs text-gray-300 italic border border-gray-700">
                                         "{selectedAgency.resources.description}"
                                     </div>
                                 )}
                             </div>
                         ) : (
                             <p className="text-xs text-gray-500 italic text-center py-2">No resource details submitted.</p>
                         )}
                    </div>

                    {/* Admin Only: Certificate View */}
                    {(currentUser.role === 'Admin' || selectedAgency.isSelf) && (
                        <div className="border-t border-gray-700 pt-3">
                            <button 
                                onClick={() => setViewCertificate(selectedAgency)}
                                className="w-full flex items-center justify-center gap-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 py-2 rounded transition-colors"
                            >
                                <FileText className="w-4 h-4" /> View Verified Certificate
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* Certificate Viewer Modal (Reused for both Pending & Active) */}
        {viewCertificate && (
            <div className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white text-gray-900 w-full max-w-lg rounded-lg shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh]">
                    <div className="bg-gray-100 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                        <span className="text-xs font-semibold text-gray-500 flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Document Viewer
                        </span>
                        <button 
                            onClick={() => setViewCertificate(null)}
                            className="text-gray-500 hover:text-red-600 p-1 hover:bg-gray-200 rounded"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    
                    <div className="p-8 overflow-y-auto bg-gray-50 flex-1">
                        <div className="bg-white p-8 shadow-md border border-gray-200 min-h-[400px] flex flex-col items-center text-center relative">
                            {/* Watermark */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                                <ShieldCheck className="w-64 h-64 text-black" />
                            </div>

                            <div className="w-16 h-16 bg-yellow-500 rounded-full mb-6 flex items-center justify-center shadow-lg">
                                <ShieldCheck className="w-10 h-10 text-white" />
                            </div>
                            
                            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-1">Certificate of Registration</h2>
                            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 mb-8">Government of Karnataka • Emergency Response Dept</p>
                            
                            <div className="w-full text-left space-y-6 mb-8 border-t border-b border-gray-200 py-6">
                                <div>
                                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Agency Registered Name</p>
                                    <p className="text-xl font-bold text-gray-800 font-serif">{viewCertificate.name}</p>
                                </div>
                                <div className="flex gap-8">
                                    <div className="flex-1">
                                        <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Type</p>
                                        <p className="text-sm font-semibold">{viewCertificate.type}</p>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Contact</p>
                                        <p className="text-sm font-mono">{viewCertificate.contact}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Submitted Document</p>
                                    <p className="text-sm text-blue-600 flex items-center gap-2 bg-blue-50 p-2 rounded border border-blue-100">
                                        <FileText className="w-4 h-4" />
                                        {viewCertificate.certificate || 'certificate_doc.pdf'}
                                    </p>
                                </div>
                                {viewCertificate.resources && (
                                    <div className="bg-gray-50 p-3 rounded text-xs text-gray-600 border border-gray-200">
                                        <p className="font-semibold mb-1">Declared Resources:</p>
                                        <ul className="list-disc pl-4 space-y-1">
                                            <li>Vehicles: {viewCertificate.resources.vehicleCount}</li>
                                            <li>Personnel: {viewCertificate.resources.personnelCount}</li>
                                            <li>Notes: {viewCertificate.resources.description}</li>
                                        </ul>
                                    </div>
                                )}
                            </div>

                            <div className="mt-auto w-full flex justify-between items-end">
                                <div className="text-left">
                                    <p className="text-[10px] text-gray-400">Date of Application</p>
                                    <p className="text-sm font-medium text-gray-600">{new Date().toLocaleDateString()}</p>
                                </div>
                                <div className="text-right">
                                    <div className={`inline-block border-2 px-3 py-1 text-xs font-bold uppercase rounded transform -rotate-12 opacity-80 tracking-wider ${viewCertificate.approvalStatus === 'Approved' ? 'border-green-600 text-green-600' : 'border-red-500 text-red-500'}`}>
                                        {viewCertificate.approvalStatus === 'Pending' ? 'Pending Review' : viewCertificate.approvalStatus}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Only show Approve/Reject buttons if status is Pending and user is Admin */}
                    {viewCertificate.approvalStatus === 'Pending' && currentUser.role === 'Admin' && (
                        <div className="bg-gray-100 p-4 border-t border-gray-300 flex justify-end gap-3">
                            <button 
                                onClick={() => {
                                    handleApprove(viewCertificate.id, false);
                                    setViewCertificate(null);
                                }}
                                className="px-4 py-2 bg-white border border-gray-300 text-red-600 text-sm font-medium rounded hover:bg-red-50 transition-colors"
                            >
                                Reject
                            </button>
                            <button 
                                onClick={() => {
                                    handleApprove(viewCertificate.id, true);
                                    setViewCertificate(null);
                                }}
                                className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 shadow-sm transition-colors"
                            >
                                Approve & Verify
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );

  function handleIncidentClick(incident: Incident) {
      setSelectedIncident(incident);
  }
};

export default App;
