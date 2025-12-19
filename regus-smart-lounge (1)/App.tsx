
import React, { useState } from 'react';
import { AppTab, UserRole } from './types';
import Kiosk from './components/Kiosk';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import SettingsComponent from './components/Settings'; // Renamed to avoid collision with icon
import { getAdminPin } from './services/storageService';
import { LayoutDashboard, Coffee, LogOut, Settings, ShieldCheck, User, Package, Lock, X, ChevronRight, Sliders } from 'lucide-react';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.UNSET);
  const [currentTab, setCurrentTab] = useState<AppTab>(AppTab.KIOSK);

  // Authentication State
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [authTarget, setAuthTarget] = useState<'ADMIN_LOGIN' | 'KIOSK_EXIT' | null>(null);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(false);

  const handleAuthRequest = (target: 'ADMIN_LOGIN' | 'KIOSK_EXIT') => {
    setAuthTarget(target);
    setAuthModalOpen(true);
    setPassword('');
    setAuthError(false);
  };

  const handleAuthSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const currentStoredPin = getAdminPin();
    
    if (password === currentStoredPin) {
      if (authTarget === 'ADMIN_LOGIN') {
        setRole(UserRole.ADMIN);
        setCurrentTab(AppTab.DASHBOARD);
      } else if (authTarget === 'KIOSK_EXIT') {
        setRole(UserRole.UNSET);
      }
      setAuthModalOpen(false);
      setPassword('');
    } else {
      setAuthError(true);
      setPassword('');
    }
  };

  const handleLogout = () => {
    if (role === UserRole.CUSTOMER) {
      handleAuthRequest('KIOSK_EXIT');
    } else {
      setRole(UserRole.UNSET);
    }
  };

  // Splash Screen for Role Selection
  if (role === UserRole.UNSET) {
    return (
      <div className="min-h-screen bg-[#002D72] flex items-center justify-center p-6 relative">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
          <div 
            className="bg-white p-8 md:p-12 rounded-lg shadow-2xl flex flex-col items-center text-center space-y-8 hover:scale-[1.02] transition-transform cursor-pointer" 
            onClick={() => { setRole(UserRole.CUSTOMER); setCurrentTab(AppTab.KIOSK); }}
          >
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
              <User className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-tight">Member Access</h2>
              <p className="text-gray-500 mt-2 text-sm uppercase tracking-widest">Lounge & Refreshments</p>
            </div>
            <button className="w-full py-4 bg-[#002D72] text-white font-bold uppercase tracking-widest text-xs rounded">Enter Lounge</button>
          </div>

          <div 
            className="bg-white/10 p-8 md:p-12 rounded-lg border border-white/20 flex flex-col items-center text-center space-y-8 hover:bg-white/15 transition-all cursor-pointer group" 
            onClick={() => handleAuthRequest('ADMIN_LOGIN')}
          >
            <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center text-white group-hover:bg-[#009CDE]/20 transition-colors">
              <Settings className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white uppercase tracking-tight">Staff Portal</h2>
              <p className="text-white/50 mt-2 text-sm uppercase tracking-widest">Management & Analytics</p>
            </div>
            <button className="w-full py-4 border border-white/30 text-white font-bold uppercase tracking-widest text-xs rounded hover:bg-white hover:text-[#002D72] transition-colors flex items-center justify-center gap-2">
              <Lock className="w-3 h-3" /> Admin Login
            </button>
          </div>
        </div>
        
        {/* Auth Modal (Splash Context) */}
        {isAuthModalOpen && (
          <div className="absolute inset-0 z-50 bg-[#002D72]/90 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-white p-8 rounded-lg shadow-2xl max-w-sm w-full animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-900 uppercase tracking-widest">Security Check</h3>
                  <button onClick={() => setAuthModalOpen(false)}><X className="w-5 h-5 text-gray-400 hover:text-red-500" /></button>
                </div>
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-2">
                       {authTarget === 'ADMIN_LOGIN' ? 'Enter Staff PIN' : 'Enter Admin PIN to Exit'}
                    </label>
                    <input 
                      type="password" 
                      inputMode="numeric"
                      autoFocus
                      className={`w-full text-center text-2xl tracking-[0.5em] py-3 border-b-2 bg-gray-50 focus:outline-none ${authError ? 'border-red-500 text-red-600' : 'border-[#002D72] text-gray-900'}`}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••"
                    />
                    {authError && <p className="text-red-500 text-[10px] font-bold uppercase mt-2 text-center">Invalid Access Code</p>}
                  </div>
                  <button 
                    type="submit"
                    className="w-full py-4 bg-[#002D72] text-white font-bold uppercase tracking-widest text-xs rounded hover:bg-[#003d99] flex items-center justify-center gap-2"
                  >
                    Authenticate <ChevronRight className="w-3 h-3" />
                  </button>
                </form>
             </div>
          </div>
        )}

        <div className="absolute bottom-6 md:bottom-12 left-0 right-0 text-center">
           <span className="text-white/30 text-[10px] uppercase font-bold tracking-[0.5em]">Regus Smart Systems v2.1</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex flex-col-reverse md:flex-row overflow-hidden font-sans relative">
      
      {/* Auth Modal (In-App Context) */}
      {isAuthModalOpen && (
          <div className="absolute inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-white p-8 rounded-lg shadow-2xl max-w-sm w-full animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-900 uppercase tracking-widest">Security Check</h3>
                  <button onClick={() => setAuthModalOpen(false)}><X className="w-5 h-5 text-gray-400 hover:text-red-500" /></button>
                </div>
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  <div className="bg-red-50 p-4 rounded border border-red-100 mb-4 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-red-600 shrink-0" />
                    <p className="text-[10px] font-bold text-red-800 uppercase leading-relaxed">
                      Restricted Action. Please enter administrator credentials to proceed.
                    </p>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-2">
                       Admin PIN
                    </label>
                    <input 
                      type="password" 
                      inputMode="numeric"
                      autoFocus
                      className={`w-full text-center text-2xl tracking-[0.5em] py-3 border-b-2 bg-gray-50 focus:outline-none ${authError ? 'border-red-500 text-red-600' : 'border-[#002D72] text-gray-900'}`}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••"
                    />
                    {authError && <p className="text-red-500 text-[10px] font-bold uppercase mt-2 text-center">Invalid Access Code</p>}
                  </div>
                  <button 
                    type="submit"
                    className="w-full py-4 bg-[#002D72] text-white font-bold uppercase tracking-widest text-xs rounded hover:bg-[#003d99] flex items-center justify-center gap-2"
                  >
                    Verify & Proceed <ChevronRight className="w-3 h-3" />
                  </button>
                </form>
             </div>
          </div>
      )}

      {/* Sidebar / Bottom Navigation - Adaptive to Role */}
      <nav className={`
        md:w-20 w-full h-16 md:h-full
        flex flex-row md:flex-col items-center justify-around md:justify-start 
        p-2 md:p-4 md:py-8 z-50 
        shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] md:shadow-2xl 
        transition-colors duration-500 
        shrink-0
        ${role === UserRole.ADMIN ? 'bg-[#1D1D1B]' : 'bg-[#002D72]'}
      `}>
        <div className="hidden md:flex w-10 h-10 border-2 border-white/20 rounded-md items-center justify-center shrink-0 mb-10 overflow-hidden">
          <span className="text-white font-bold text-xs">{role === UserRole.ADMIN ? 'A' : 'R'}</span>
        </div>
        
        <div className="flex flex-row md:flex-col gap-8 md:gap-12 w-full md:w-auto justify-around md:justify-center items-center h-full md:h-auto">
          {role === UserRole.CUSTOMER ? (
            <button 
              onClick={() => setCurrentTab(AppTab.KIOSK)}
              className={`p-2 transition-all flex flex-col items-center justify-center ${currentTab === AppTab.KIOSK ? 'text-white border-t-2 md:border-t-0 md:border-l-2 border-white' : 'text-white/50 hover:text-white'}`}
            >
              <Coffee className="w-6 h-6" />
              <span className="text-[9px] mt-1 md:mt-2 font-bold tracking-widest uppercase hidden md:block">Lounge</span>
            </button>
          ) : (
            <>
              <button 
                onClick={() => setCurrentTab(AppTab.DASHBOARD)}
                className={`p-2 transition-all flex flex-col items-center justify-center ${currentTab === AppTab.DASHBOARD ? 'text-white border-t-2 md:border-t-0 md:border-l-2 border-white' : 'text-white/50 hover:text-white'}`}
              >
                <LayoutDashboard className="w-6 h-6" />
                <span className="text-[9px] mt-1 md:mt-2 font-bold tracking-widest uppercase hidden md:block">Stats</span>
              </button>
              <button 
                onClick={() => setCurrentTab(AppTab.INVENTORY)}
                className={`p-2 transition-all flex flex-col items-center justify-center ${currentTab === AppTab.INVENTORY ? 'text-white border-t-2 md:border-t-0 md:border-l-2 border-white' : 'text-white/50 hover:text-white'}`}
              >
                <Package className="w-6 h-6" />
                <span className="text-[9px] mt-1 md:mt-2 font-bold tracking-widest uppercase hidden md:block">Stock</span>
              </button>
              <button 
                onClick={() => setCurrentTab(AppTab.SETTINGS)}
                className={`p-2 transition-all flex flex-col items-center justify-center ${currentTab === AppTab.SETTINGS ? 'text-white border-t-2 md:border-t-0 md:border-l-2 border-white' : 'text-white/50 hover:text-white'}`}
              >
                <Sliders className="w-6 h-6" />
                <span className="text-[9px] mt-1 md:mt-2 font-bold tracking-widest uppercase hidden md:block">Config</span>
              </button>
            </>
          )}
           {/* Mobile Only Logout for easy access */}
           <button 
            onClick={handleLogout}
            className="md:hidden p-2 text-white/30 hover:text-white transition-colors"
            title={role === UserRole.CUSTOMER ? "Exit Kiosk Mode (Requires PIN)" : "Sign Out"}
          >
            {role === UserRole.CUSTOMER ? <Lock className="w-5 h-5" /> : <LogOut className="w-5 h-5" />}
          </button>
        </div>

        <div className="hidden md:block md:mt-auto">
          <button 
            onClick={handleLogout}
            className="p-3 text-white/30 hover:text-white transition-colors"
            title={role === UserRole.CUSTOMER ? "Exit Kiosk Mode (Requires PIN)" : "Sign Out"}
          >
            {role === UserRole.CUSTOMER ? <Lock className="w-5 h-5" /> : <LogOut className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden flex flex-col h-[calc(100vh-64px)] md:h-screen">
        <header className="bg-white min-h-14 py-3 md:py-0 border-b border-gray-100 px-4 md:px-8 flex items-center justify-between shrink-0">
          <h2 className="text-[10px] font-bold text-gray-400 tracking-[0.3em] uppercase truncate mr-4">
            {role === UserRole.ADMIN ? 'Administrator Console' : 'Regus Guest Experience'}
          </h2>
          <div className="flex items-center gap-6 shrink-0">
             <div className="flex items-center gap-2">
                <ShieldCheck className={`w-3 h-3 ${role === UserRole.ADMIN ? 'text-blue-500' : 'text-green-500'}`} />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden sm:inline">
                  {role === UserRole.ADMIN ? 'Encrypted Session' : 'Secured Access'}
                </span>
             </div>
          </div>
        </header>
        <div className="flex-1 relative overflow-y-auto">
          {role === UserRole.CUSTOMER ? (
            <Kiosk />
          ) : (
            <>
              {currentTab === AppTab.DASHBOARD && <Dashboard />}
              {currentTab === AppTab.INVENTORY && <Inventory />}
              {currentTab === AppTab.SETTINGS && <SettingsComponent />}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
