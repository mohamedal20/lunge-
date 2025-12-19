
import React, { useState, useEffect } from 'react';
import { getAdminPin, setAdminPin } from '../services/storageService';
import { Shield, Lock, Save, Check, AlertCircle, Eye, EyeOff } from 'lucide-react';

const Settings: React.FC = () => {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [message, setMessage] = useState('');
  
  const [showPin, setShowPin] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('IDLE');

    // Validation
    if (!currentPin || !newPin || !confirmPin) {
      setStatus('ERROR');
      setMessage('All fields are required.');
      return;
    }

    // Verify current PIN
    const storedPin = getAdminPin();
    if (currentPin !== storedPin) {
      setStatus('ERROR');
      setMessage('Current PIN is incorrect.');
      return;
    }

    // Verify match
    if (newPin !== confirmPin) {
      setStatus('ERROR');
      setMessage('New PINs do not match.');
      return;
    }

    // Verify complexity (optional, just length)
    if (newPin.length < 4) {
      setStatus('ERROR');
      setMessage('PIN must be at least 4 digits.');
      return;
    }

    // Save
    setAdminPin(newPin);
    setStatus('SUCCESS');
    setMessage('Access PIN updated successfully.');
    
    // Reset form
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
  };

  return (
    <div className="p-4 md:p-12 max-w-4xl mx-auto space-y-8 md:space-y-12 h-full overflow-y-auto">
      <div className="border-b border-gray-100 pb-8">
        <h2 className="text-2xl md:text-3xl font-light text-gray-900 tracking-tight">System Configuration</h2>
        <p className="text-gray-500 text-xs mt-1 uppercase tracking-[0.2em] font-medium">Security & Access Control</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Info Card */}
        <div className="bg-blue-50 p-8 rounded-lg border border-blue-100 space-y-4">
           <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#002D72] shadow-sm">
              <Shield className="w-6 h-6" />
           </div>
           <h3 className="text-lg font-bold text-[#002D72] uppercase tracking-wide">Administrator Security</h3>
           <p className="text-sm text-blue-900/70 leading-relaxed">
             This PIN controls access to the Staff Portal and authorizes exiting the Kiosk mode. 
             Please choose a secure PIN and ensure it is shared only with authorized personnel.
           </p>
           <ul className="text-xs text-blue-800 space-y-2 mt-4 font-medium">
             <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Used for Staff Login</li>
             <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Used for Kiosk Exit</li>
             <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Default is '1234'</li>
           </ul>
        </div>

        {/* Change Password Form */}
        <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <Lock className="w-4 h-4 text-gray-400" />
              Update Access PIN
            </h3>
            <button
              type="button" 
              onClick={() => setShowPin(!showPin)}
              className="text-[10px] font-bold text-[#002D72] uppercase tracking-widest flex items-center gap-1 hover:text-[#003d99]"
            >
              {showPin ? <EyeOff className="w-3 h-3"/> : <Eye className="w-3 h-3"/>}
              {showPin ? 'Hide' : 'Show'}
            </button>
          </div>
          
          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Current PIN</label>
              <input 
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value)}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-[#002D72] transition-colors text-lg tracking-widest text-gray-900"
                placeholder="••••"
              />
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">New PIN</label>
                <input 
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-[#002D72] transition-colors text-lg tracking-widest text-gray-900"
                  placeholder="••••"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Confirm New PIN</label>
                <input 
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-[#002D72] transition-colors text-lg tracking-widest text-gray-900"
                  placeholder="••••"
                />
              </div>
            </div>

            {status === 'ERROR' && (
              <div className="p-3 bg-red-50 text-red-600 rounded text-xs font-bold uppercase flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {message}
              </div>
            )}
            
            {status === 'SUCCESS' && (
              <div className="p-3 bg-green-50 text-green-600 rounded text-xs font-bold uppercase flex items-center gap-2">
                <Check className="w-4 h-4" />
                {message}
              </div>
            )}

            <button 
              type="submit"
              className="w-full py-4 bg-[#002D72] text-white font-bold uppercase tracking-widest text-xs rounded hover:bg-[#003d99] shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save Configuration
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
