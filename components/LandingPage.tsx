
import React from 'react';
import { Shield, AlertTriangle, LogIn, Activity, MapPin, Phone, Search } from 'lucide-react';

interface LandingPageProps {
  onReportClick: () => void;
  onLoginClick: () => void;
  onMapClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onReportClick, onLoginClick, onMapClick }) => {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Navbar */}
      <nav className="p-6 flex justify-between items-center border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">RescueConnect <span className="text-blue-500">KA</span></span>
        </div>
        <button 
          onClick={onLoginClick}
          className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
        >
          <LogIn className="w-4 h-4" /> Agency Access
        </button>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
        
        {/* Background blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl -z-10 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl -z-10"></div>

        <div className="max-w-3xl space-y-8 animate-in zoom-in duration-500">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-800 border border-gray-700 text-sm text-gray-300">
            <Activity className="w-4 h-4 text-green-500 animate-pulse" />
            <span>Live Coordination System Active</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
            Rapid Response <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
              When It Matters Most
            </span>
          </h1>
          
          <p className="text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Karnataka's centralized emergency coordination platform. We connect citizens directly with police, fire, medical, and disaster relief agencies for faster response times using real-time location technology.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <button 
              onClick={onReportClick}
              className="w-full sm:w-auto px-8 py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-red-900/30 flex items-center justify-center gap-3 transform hover:-translate-y-1 transition-all"
            >
              <AlertTriangle className="w-6 h-6" />
              Report Emergency
            </button>
            <button 
              onClick={onMapClick}
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-900/30 flex items-center justify-center gap-3 transform hover:-translate-y-1 transition-all"
            >
              <Search className="w-6 h-6" />
              Find Nearby Help
            </button>
          </div>
          
          <div className="pt-4">
             <button 
                onClick={onLoginClick}
                className="text-sm text-gray-500 hover:text-gray-300 underline"
             >
                Are you a rescue agency? Login here
             </button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full text-left">
            <div className="p-6 bg-gray-800/50 border border-gray-700 rounded-2xl">
                <MapPin className="w-8 h-8 text-blue-500 mb-4" />
                <h3 className="text-lg font-bold mb-2">GPS Tracking</h3>
                <p className="text-sm text-gray-400">Agencies can pinpoint your exact location for immediate dispatch.</p>
            </div>
            <div className="p-6 bg-gray-800/50 border border-gray-700 rounded-2xl">
                <Activity className="w-8 h-8 text-purple-500 mb-4" />
                <h3 className="text-lg font-bold mb-2">AI Analysis</h3>
                <p className="text-sm text-gray-400">Intelligent system analyzes severity to assign the best resources.</p>
            </div>
            <div className="p-6 bg-gray-800/50 border border-gray-700 rounded-2xl">
                <Phone className="w-8 h-8 text-green-500 mb-4" />
                <h3 className="text-lg font-bold mb-2">Direct Contact</h3>
                <p className="text-sm text-gray-400">Connect seamlessly with Police, Fire, and Medical teams.</p>
            </div>
        </div>
      </main>

      <footer className="p-6 text-center text-gray-600 text-sm border-t border-gray-800">
        &copy; 2024 RescueConnect Karnataka. For life-threatening emergencies, always dial 112.
      </footer>
    </div>
  );
};

export default LandingPage;
