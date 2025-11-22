
import React, { useState } from 'react';
import { University } from '../types';

interface Props {
  universities: University[];
  onSelect: (uni: University) => void;
  onRegister: (uni: University) => Promise<void>;
}

const UniversitySelector: React.FC<Props> = ({ universities, onSelect, onRegister }) => {
  const [search, setSearch] = useState('');
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Registration Form State
  const [regName, setRegName] = useState('');
  const [regLocation, setRegLocation] = useState('');
  const [regEmail, setRegEmail] = useState('');

  const filtered = universities.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.location.toLowerCase().includes(search.toLowerCase())
  );

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regLocation || !regEmail) return;
    setIsSubmitting(true);

    const newUni: University = {
      id: regName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: regName,
      location: regLocation,
      logo: '🎓'
    };

    await onRegister(newUni);
    
    setIsSubmitting(false);
    setShowRegisterModal(false);
    setRegName('');
    setRegLocation('');
    setRegEmail('');
    alert("Registration successful! You can now select your university.");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-primary-50 to-white pb-16">
        <nav className="container mx-auto px-6 py-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
            <span className="text-xl font-bold text-surface-900 tracking-tight">CollegeFurnitureHub</span>
          </div>
          <button 
            onClick={() => setShowRegisterModal(true)}
            className="text-sm font-medium text-primary-700 hover:text-primary-900 hover:bg-primary-100 px-4 py-2 rounded-full transition-colors"
          >
            Register your College
          </button>
        </nav>

        <div className="container mx-auto px-6 pt-12 md:pt-20 text-center">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary-100 text-primary-800 text-sm font-semibold mb-6 border border-primary-200">
            <span className="w-2 h-2 rounded-full bg-primary-500 mr-2"></span>
            Join the Eco-Friendly Movement
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-surface-900 mb-6">
            Sustainable Campus Living <br/>
            <span className="text-primary-600">Starts Here.</span>
          </h1>
          <p className="text-xl text-surface-600 max-w-2xl mx-auto mb-12 leading-relaxed">
            The centralized marketplace for students to buy, sell, and donate furniture. 
            Reducing waste, saving money, and building community.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto relative z-10">
            <div className="bg-white p-2 rounded-2xl shadow-material-hover border border-surface-200 flex items-center focus-within:ring-2 focus-within:ring-primary-400 focus-within:border-primary-500 transition-all">
              <div className="pl-4 text-surface-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input 
                type="text"
                placeholder="Find your university..."
                className="w-full px-4 py-4 text-lg text-surface-900 bg-white placeholder-surface-400 focus:outline-none rounded-xl"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            {/* Dropdown Results */}
            {search && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-surface-100 max-h-[300px] overflow-y-auto z-20">
                {filtered.length > 0 ? filtered.map(uni => (
                  <button
                    key={uni.id}
                    onClick={() => onSelect(uni)}
                    className="w-full flex items-center p-4 hover:bg-primary-50 transition-colors text-left border-b border-surface-50 last:border-0 group"
                  >
                    <span className="text-2xl mr-4 group-hover:scale-110 transition-transform">{uni.logo}</span>
                    <div>
                      <div className="font-semibold text-surface-900">{uni.name}</div>
                      <div className="text-xs text-surface-500">{uni.location}</div>
                    </div>
                  </button>
                )) : (
                  <div className="p-4 text-center text-surface-500">No colleges found.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Browse Schools Section (If no search) */}
      {!search && (
        <div className="container mx-auto px-6 py-16 flex-grow">
          <h2 className="text-2xl font-bold text-surface-900 mb-8 text-center">Partner Campuses</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
             {universities.map(uni => (
                <button
                  key={uni.id}
                  onClick={() => onSelect(uni)}
                  className="flex items-center p-6 rounded-xl bg-white border border-surface-200 hover:border-primary-500 hover:shadow-md transition-all group text-left"
                >
                  <div className="w-12 h-12 rounded-full bg-surface-50 flex items-center justify-center text-2xl mr-4 group-hover:scale-110 transition-transform">
                    {uni.logo}
                  </div>
                  <div>
                    <div className="font-semibold text-surface-900 group-hover:text-primary-700 transition-colors">{uni.name}</div>
                    <div className="text-sm text-surface-500">{uni.location}</div>
                  </div>
                </button>
             ))}
          </div>
        </div>
      )}

      {/* College Registration Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8 shadow-2xl relative animate-in zoom-in duration-200 border border-surface-100">
            <button 
              onClick={() => setShowRegisterModal(false)}
              className="absolute top-4 right-4 text-surface-400 hover:text-surface-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            
            <div className="text-center mb-6">
              <div className="mx-auto w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              </div>
              <h2 className="text-2xl font-bold text-surface-900">Register Your Campus</h2>
              <p className="text-surface-500 mt-2">Enable furniture sharing for your students instantly.</p>
            </div>

            <form className="space-y-4" onSubmit={handleRegisterSubmit}>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1">Institution Name</label>
                <input 
                  type="text" 
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-surface-300 bg-white text-surface-900 focus:ring-2 focus:ring-primary-500 outline-none" 
                  placeholder="e.g. University of Springfield"
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1">Location (City, State)</label>
                <input 
                  type="text" 
                  value={regLocation}
                  onChange={(e) => setRegLocation(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-surface-300 bg-white text-surface-900 focus:ring-2 focus:ring-primary-500 outline-none" 
                  placeholder="e.g. Springfield, IL"
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1">Admin Email (.edu)</label>
                <input 
                  type="email" 
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-surface-300 bg-white text-surface-900 focus:ring-2 focus:ring-primary-500 outline-none" 
                  placeholder="admin@university.edu"
                  required 
                />
              </div>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-primary-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Registering...' : 'Complete Registration'}
              </button>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-surface-50 border-t border-surface-200 py-8 mt-auto">
        <div className="container mx-auto text-center text-surface-500 text-sm">
          &copy; {new Date().getFullYear()} CollegeFurnitureHub. Built for a greener future.
        </div>
      </footer>
    </div>
  );
};

export default UniversitySelector;