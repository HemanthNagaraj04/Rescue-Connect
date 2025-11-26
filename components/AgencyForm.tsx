
import React, { useState } from 'react';
import { AgencyType, Agency, Coordinates } from '../types';
import { Shield, Navigation, Lock, Mail, Upload, CheckCircle, Truck, Users, LocateFixed, Loader2 } from 'lucide-react';

interface AuthScreenProps {
    onLogin: (email: string, pass: string) => void;
    onRegister: (data: Partial<Agency>) => void;
    error?: string | null;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onRegister, error }) => {
    const [mode, setMode] = useState<'login' | 'register'>('login');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [type, setType] = useState<AgencyType>(AgencyType.MEDICAL);
    const [contact, setContact] = useState('');
    const [fileName, setFileName] = useState<string>('');

    const [location, setLocation] = useState<Coordinates | null>(null);
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [manualLat, setManualLat] = useState<string>('');
    const [manualLng, setManualLng] = useState<string>('');

    const [vehicleCount, setVehicleCount] = useState<number>(1);
    const [personnelCount, setPersonnelCount] = useState<number>(2);
    const [resourceDesc, setResourceDesc] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (mode === 'login') {
            onLogin(email, password);
        } else {
            let finalLocation: Coordinates | undefined = undefined;

            if (location) {
                finalLocation = location;
            } else if (manualLat && manualLng) {
                const lat = parseFloat(manualLat);
                const lng = parseFloat(manualLng);
                if (!isNaN(lat) && !isNaN(lng)) {
                    finalLocation = { lat, lng };
                }
            }

            onRegister({
                name,
                type,
                contact,
                email,
                password,
                certificate: fileName,
                location: finalLocation,
                resources: {
                    vehicleCount,
                    personnelCount,
                    description: resourceDesc
                }
            });
        }
    };

    const handleGetLocation = () => {
        setLoadingLocation(true);
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser.");
            setLoadingLocation(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const loc = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                setLocation(loc);
                setManualLat(loc.lat.toString());
                setManualLng(loc.lng.toString());
                setLoadingLocation(false);
            },
            () => {
                alert("Unable to retrieve your location. Please try manual entry.");
                setLoadingLocation(false);
            }
        );
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFileName(e.target.files[0].name);
        }
    };

    const getResourceLabels = () => {
        switch (type) {
            case AgencyType.MEDICAL: return { vehicle: 'Number of Ambulances', personnel: 'Medical Staff On-Duty' };
            case AgencyType.FIRE: return { vehicle: 'Fire Tenders/Trucks', personnel: 'Firefighters Available' };
            case AgencyType.POLICE: return { vehicle: 'Patrol Vehicles', personnel: 'Officers Deployed' };
            case AgencyType.MARINE: return { vehicle: 'Boats/Vessels', personnel: 'Crew Members' };
            default: return { vehicle: 'Response Vehicles', personnel: 'Team Members' };
        }
    };

    const labels = getResourceLabels();

    return (
        <div className="flex flex-col items-center justify-start min-h-screen bg-gray-900 p-4 overflow-y-auto">
            <div className="w-full max-w-md my-8">
                <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl border border-gray-700">
                    <div className="flex items-center justify-center mb-6">
                        <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-500/30">
                            <Shield className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-white ml-4 tracking-tight">RescueConnect</h1>
                    </div>

                    <div className="flex border-b border-gray-700 mb-6">
                        <button
                            onClick={() => { setMode('login'); }}
                            className={`flex-1 pb-2 text-sm font-medium ${mode === 'login' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            Agency Login
                        </button>
                        <button
                            onClick={() => { setMode('register'); }}
                            className={`flex-1 pb-2 text-sm font-medium ${mode === 'register' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            New Registration
                        </button>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-300 text-sm text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">

                        {mode === 'register' && (
                            <>
                                <div className="space-y-3 pb-4 border-b border-gray-700">
                                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Basic Details</h3>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-1">Agency Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            placeholder="e.g. Bangalore Fire Dept"
                                        />
                                    </div>

                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-400 mb-1">Type</label>
                                            <select
                                                value={type}
                                                onChange={(e) => setType(e.target.value as AgencyType)}
                                                className="w-full bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            >
                                                {Object.values(AgencyType).filter(t => t !== 'Admin').map((t) => (
                                                    <option key={t} value={t}>{t}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-400 mb-1">Contact</label>
                                            <input
                                                type="text"
                                                required
                                                value={contact}
                                                onChange={(e) => setContact(e.target.value)}
                                                className="w-full bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                placeholder="+91..."
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 pb-4 border-b border-gray-700">
                                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Agency Location</h3>

                                    <button
                                        type="button"
                                        onClick={handleGetLocation}
                                        disabled={loadingLocation}
                                        className={`flex items-center justify-center gap-2 w-full py-2 rounded-lg text-sm font-medium transition-colors ${location ? 'bg-green-600/20 text-green-400 border border-green-600/50' : 'bg-blue-600 hover:bg-blue-500 text-white'
                                            }`}
                                    >
                                        {loadingLocation ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
                                        {location ? 'Location Detected' : 'Detect Live Location'}
                                    </button>

                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <label className="block text-[10px] text-gray-400 mb-1">Latitude</label>
                                            <input
                                                type="number"
                                                step="any"
                                                placeholder="12.9716"
                                                value={manualLat}
                                                onChange={(e) => {
                                                    setManualLat(e.target.value);
                                                    setLocation(null); 
                                                }}
                                                className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-[10px] text-gray-400 mb-1">Longitude</label>
                                            <input
                                                type="number"
                                                step="any"
                                                placeholder="77.5946"
                                                value={manualLng}
                                                onChange={(e) => {
                                                    setManualLng(e.target.value);
                                                    setLocation(null);
                                                }}
                                                className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 pb-4 border-b border-gray-700">
                                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Resource Capability</h3>
                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-400 mb-1 flex items-center gap-1">
                                                <Truck className="w-3 h-3" /> {labels.vehicle}
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                required
                                                value={vehicleCount}
                                                onChange={(e) => setVehicleCount(parseInt(e.target.value) || 0)}
                                                className="w-full bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-400 mb-1 flex items-center gap-1">
                                                <Users className="w-3 h-3" /> {labels.personnel}
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                required
                                                value={personnelCount}
                                                onChange={(e) => setPersonnelCount(parseInt(e.target.value) || 0)}
                                                className="w-full bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-1">Equipment Details (Optional)</label>
                                        <input
                                            type="text"
                                            value={resourceDesc}
                                            onChange={(e) => setResourceDesc(e.target.value)}
                                            className="w-full bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            placeholder="e.g. ALS, Ventilators, Hazmat Suits"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-gray-700 border border-gray-600 text-white pl-10 pr-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="agency@example.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-gray-700 border border-gray-600 text-white pl-10 pr-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        {mode === 'register' && (
                            <div className="bg-gray-700/50 p-4 rounded-lg border border-dashed border-gray-600 text-center">
                                <input
                                    type="file"
                                    id="cert-upload"
                                    className="hidden"
                                    onChange={handleFileChange}
                                    required
                                />
                                <label htmlFor="cert-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                    {fileName ? (
                                        <>
                                            <CheckCircle className="w-8 h-8 text-green-500" />
                                            <span className="text-sm text-green-300 truncate w-full">{fileName}</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="w-8 h-8 text-gray-400" />
                                            <span className="text-xs text-gray-400">Upload Registration Certificate (PDF/JPG)</span>
                                            <span className="text-[10px] text-gray-500">Required for Admin Approval</span>
                                        </>
                                    )}
                                </label>
                            </div>
                        )}

                        {mode === 'register' && !location && !manualLat && (
                            <div className="bg-blue-900/30 border border-blue-800 rounded-lg p-3 flex items-start">
                                <Navigation className="w-5 h-5 text-blue-400 mt-0.5 mr-2 flex-shrink-0" />
                                <p className="text-[10px] text-blue-200">
                                    By registering, you agree to share your real-time GPS location. Your account will be pending until Admin approval.
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold py-3 px-4 rounded-xl shadow-lg transform transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            {mode === 'login' ? 'Login to Network' : 'Submit for Approval'}
                        </button>
                    </form>

                    <div className="mt-4 text-center">
                        <p className="text-xs text-gray-500">
                            Authorized Agencies Only • RescueConnect Karnataka
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthScreen;
