
import React, { useState } from 'react';
import { Incident, AIAnalysisResult, Agency, AgencyStatus, AgencyType } from '../types';
import { analyzeIncident } from '../services/geminiService';
import { Bot, Loader2, AlertTriangle, CheckCircle, BrainCircuit, X, Radio, ArrowRight } from 'lucide-react';

interface AICoordinatorProps {
  incident: Incident;
  onClose: () => void;
  currentUser: Agency;
  agencies: Agency[];
  onAssign: (agencyId: string) => void;
}

const AICoordinator: React.FC<AICoordinatorProps> = ({ incident, onClose, currentUser, agencies, onAssign }) => {
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAgencyId, setSelectedAgencyId] = useState<string>('');

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeIncident(incident);
      if (result) {
        setAnalysis(result);
      } else {
        setError("AI could not process this request. Check connectivity or API key.");
      }
    } catch (e) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const availableAgencies = agencies.filter(
    a => a.approvalStatus === 'Approved' && 
    a.type !== AgencyType.ADMIN && 
    a.status === AgencyStatus.AVAILABLE
  );

  const assignedAgency = agencies.find(a => a.id === incident.assignedAgencyId);

  return (
    <div className="absolute top-4 right-4 z-[1000] w-96 bg-gray-800/95 backdrop-blur-md border border-gray-600 rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-right-4">
      {/* Header */}
      <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gradient-to-r from-gray-800 to-gray-700">
        <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-600/20 rounded-lg">
                <BrainCircuit className="w-5 h-5 text-purple-400" />
            </div>
            <h2 className="font-bold text-white">Incident Command</h2>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 overflow-y-auto custom-scrollbar">
        <div className="mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Target Incident</h3>
            <div className="bg-gray-700/50 p-3 rounded-lg border border-gray-600">
                <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-gray-200">{incident.title}</h4>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${incident.status === 'Assigned' ? 'bg-blue-900 text-blue-200' : 'bg-red-900 text-red-200'}`}>
                        {incident.status}
                    </span>
                </div>
                <p className="text-sm text-gray-400 mt-1 line-clamp-3">{incident.description}</p>
            </div>
        </div>

        {/* Assignment Section (Admin Only) */}
        {currentUser.role === 'Admin' && (
            <div className="mb-6 border-b border-gray-700 pb-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-2">
                    <Radio className="w-3 h-3" /> Manual Dispatch
                </h3>
                
                {incident.assignedAgencyId ? (
                    <div className="bg-blue-900/20 border border-blue-800 p-3 rounded-lg flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white">
                            {assignedAgency?.name[0] || 'U'}
                         </div>
                         <div className="flex-1">
                             <p className="text-sm font-bold text-white">Assigned: {assignedAgency?.name || 'Unknown Unit'}</p>
                             <p className="text-xs text-blue-300">Unit is currently dispatched</p>
                         </div>
                         <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                ) : (
                    <div className="space-y-2">
                        <select 
                            value={selectedAgencyId}
                            onChange={(e) => setSelectedAgencyId(e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 text-white text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
                        >
                            <option value="">Select Available Unit...</option>
                            {availableAgencies.map(a => (
                                <option key={a.id} value={a.id}>
                                    {a.name} ({a.type}) - {a.resources?.vehicleCount || 0} Vehicles
                                </option>
                            ))}
                        </select>
                        <button 
                            disabled={!selectedAgencyId}
                            onClick={() => {
                                onAssign(selectedAgencyId);
                                setSelectedAgencyId('');
                            }}
                            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                            Assign & Notify Unit <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        )}

        {/* Assignment Status (Agency View) */}
        {currentUser.role === 'Agency' && incident.assignedAgencyId && (
             <div className="mb-6 border-b border-gray-700 pb-4">
                 <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Assignment Status</h3>
                 {incident.assignedAgencyId === currentUser.id ? (
                      <div className="bg-green-900/20 border border-green-800 p-3 rounded-lg flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <p className="text-sm text-green-100">You are assigned to this incident.</p>
                      </div>
                 ) : (
                      <div className="bg-gray-700/30 p-3 rounded-lg">
                          <p className="text-sm text-gray-400">Assigned to: <span className="text-white font-medium">{assignedAgency?.name}</span></p>
                      </div>
                 )}
             </div>
        )}

        {/* AI Analysis Section */}
        {!analysis && !loading && (
            <div className="flex flex-col items-center justify-center py-4 text-center border-t border-gray-700 pt-6">
                <p className="text-gray-400 text-sm mb-4">
                    Run AI analysis to get tactical recommendations.
                </p>
                <button 
                    onClick={handleAnalyze}
                    className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-2.5 rounded-full font-medium transition-all shadow-lg shadow-purple-500/20"
                >
                    <Bot className="w-4 h-4" />
                    AI Analysis
                </button>
            </div>
        )}

        {loading && (
            <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                <Loader2 className="w-8 h-8 animate-spin text-purple-500 mb-3" />
                <p className="text-sm">Analyzing tactical data...</p>
            </div>
        )}

        {error && (
            <div className="p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-300 text-sm flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {error}
            </div>
        )}

        {analysis && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-2">
                <div className="flex gap-2">
                    <div className="flex-1 bg-gray-700/50 p-3 rounded-lg border border-gray-600 text-center">
                        <span className="block text-xs text-gray-500 uppercase">Priority</span>
                        <span className={`font-bold ${analysis.priority === 'Critical' ? 'text-red-500' : 'text-yellow-400'}`}>
                            {analysis.priority}
                        </span>
                    </div>
                    <div className="flex-1 bg-gray-700/50 p-3 rounded-lg border border-gray-600 text-center">
                        <span className="block text-xs text-gray-500 uppercase">Risk Level</span>
                        <span className="font-bold text-orange-400">
                            {analysis.estimatedRisk.split(' ')[0]}
                        </span>
                    </div>
                </div>

                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Required Resources</h3>
                    <div className="flex flex-wrap gap-2">
                        {analysis.requiredResources.map((res, i) => (
                            <span key={i} className="px-2 py-1 bg-blue-900/40 border border-blue-700/50 text-blue-200 text-xs rounded-md">
                                {res}
                            </span>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Action Plan</h3>
                    <ul className="space-y-2">
                        {analysis.actionPlan.map((step, i) => (
                            <li key={i} className="flex gap-2 text-sm text-gray-300">
                                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                <span>{step}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default AICoordinator;
