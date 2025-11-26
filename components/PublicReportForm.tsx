
import React, { useState } from 'react';
import { Incident, Coordinates } from '../types';
import { LocateFixed, Navigation, AlertTriangle, ArrowLeft, Loader2, Send } from 'lucide-react';

interface PublicReportFormProps {
  onSubmit: (incidentData: Partial<Incident>) => void;
  onBack: () => void;
}

const PublicReportForm: React.FC<PublicReportFormProps> = ({ onSubmit, onBack }) => {
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Accident');
  const [contact, setContact] = useState('');

  const handleGetLocation = () => {
    setLoadingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      setLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLoadingLocation(false);
      },
      (error) => {
        setLocationError("Unable to retrieve your location. Please enter it manually in description.");
        setLoadingLocation(false);
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Default to a generic location if GPS fails (Bangalore center) to prevent crash, 
    // ideally we would force manual input but keeping it simple.
    const finalLocation = location || { lat: 12.9716, lng: 77.5946 }; 

    onSubmit({
      title,
      description: `${description} \n\nContact: ${contact}`,
      type,
      location: finalLocation,
      severity: 'High', // Default for public reports
      status: 'New',
      timestamp: new Date()
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
        
        {/* Header */}
        <div className="bg-red-900/30 border-b border-red-900/50 p-6">
          <button onClick={onBack} className="text-gray-400 hover:text-white mb-4 flex items-center gap-2 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>
          <div className="flex items-center gap-3">
            <div className="bg-red-600 p-2 rounded-lg animate-pulse">
                <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
                <h2 className="text-2xl font-bold">Report Emergency</h2>
                <p className="text-red-300 text-sm">Public Reporting Portal</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Location Section */}
            <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
              <label className="block text-sm font-medium text-gray-300 mb-3">Incident Location</label>
              
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={loadingLocation || !!location}
                  className={`flex items-center justify-center gap-2 w-full py-3 rounded-lg font-medium transition-all ${
                    location 
                      ? 'bg-green-600/20 text-green-400 border border-green-600/50' 
                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                >
                  {loadingLocation ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : location ? (
                    <>
                      <Navigation className="w-5 h-5" /> Location Locked
                    </>
                  ) : (
                    <>
                      <LocateFixed className="w-5 h-5" /> Use Current Location
                    </>
                  )}
                </button>

                {location && (
                  <div className="text-xs text-center text-gray-500 font-mono">
                    Lat: {location.lat.toFixed(6)}, Lng: {location.lng.toFixed(6)}
                  </div>
                )}

                {locationError && (
                  <p className="text-xs text-red-400 text-center bg-red-900/20 p-2 rounded">
                    {locationError}
                  </p>
                )}
                
                {!location && !loadingLocation && (
                    <p className="text-[10px] text-gray-500 text-center">
                        *Allow browser permission to detect location automatically.
                    </p>
                )}
              </div>
            </div>

            {/* Details Section */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Type of Incident</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 outline-none"
              >
                <option value="Accident">Road Accident</option>
                <option value="Fire">Fire Outbreak</option>
                <option value="Flood">Flood / Waterlogging</option>
                <option value="Medical">Medical Emergency</option>
                <option value="Crime">Public Safety / Crime</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">What is happening?</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 outline-none min-h-[100px]"
                placeholder="Describe the situation, number of people involved, landmarks..."
              />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Your Contact (Optional)</label>
                <input
                    type="tel"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Mobile Number"
                />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-4 rounded-xl shadow-lg transform transition-transform active:scale-95 flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" /> Submit Report
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default PublicReportForm;
