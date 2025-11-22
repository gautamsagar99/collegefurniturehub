
import React, { useState, useEffect } from 'react';
import { FurnitureItem, University, ViewState, Category, User, Conversation } from './types';
import UniversitySelector from './components/UniversitySelector';
import Auth from './components/Auth';
import CreateListing from './components/CreateListing';
import FurnitureDetail from './components/FurnitureDetail';
import ChatSystem from './components/ChatSystem';
import * as db from './services/db';

const App: React.FC = () => {
  // Application State
  const [view, setView] = useState<ViewState>('landing');
  const [universities, setUniversities] = useState<University[]>([]);
  const [university, setUniversity] = useState<University | null>(null);
  const [user, setUser] = useState<User | null>(null);
  
  // Data State
  const [items, setItems] = useState<FurnitureItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<FurnitureItem | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  
  // Filter State
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [isLoading, setIsLoading] = useState(false);
  
  // Load Universities on Mount
  useEffect(() => {
    const loadUniversities = async () => {
      const data = await db.getUniversities();
      setUniversities(data);
    };
    loadUniversities();
  }, []);

  // Load Items when University Changes
  useEffect(() => {
    if (university && view === 'browse') {
      const loadItems = async () => {
        setIsLoading(true);
        const data = await db.getItems(university.id);
        setItems(data);
        setIsLoading(false);
      };
      loadItems();
    }
  }, [university, view]);

  // Load Conversations when entering Chat
  useEffect(() => {
    if (user && view === 'chat') {
      const loadConvs = async () => {
        const data = await db.getConversations(user.id);
        setConversations(data);
      };
      loadConvs();
      
      // Polling for new conversations/messages (Basic Realtime)
      const interval = setInterval(loadConvs, 5000);
      return () => clearInterval(interval);
    }
  }, [user, view]);
  
  // Derived state
  const filteredItems = items.filter(item => {
    const catMatch = categoryFilter === 'All' || item.category === categoryFilter;
    return catMatch;
  });

  // --- Handlers ---

  // University Registration & Selection
  const handleUniversityRegister = async (newUni: University) => {
    const success = await db.registerUniversity(newUni);
    if (success) {
      setUniversities(prev => [...prev, newUni]);
    }
  };

  const handleUniversitySelect = (uni: University) => {
    setUniversity(uni);
    setView('auth');
  };

  // Auth
  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setView('browse');
  };

  const handleLogout = () => {
    setUser(null);
    setView('auth');
  };

  // Items
  const handlePostItem = async (newItem: FurnitureItem) => {
    // Optimistic update
    setItems([newItem, ...items]);
    setView('browse');
    // Background sync
    await db.createItem(newItem);
    // Refresh to get true ID if needed, or rely on UUID
    if (university) {
       const refreshed = await db.getItems(university.id);
       setItems(refreshed);
    }
  };

  // Messaging Logic
  const handleContactOwner = async (item: FurnitureItem) => {
    if (!user) return;

    if (item.userId === user.id) {
      alert("This is your own item!");
      return;
    }

    // Check locally first to avoid DB call if possible (Optional, but safer to fetch)
    const existingConv = conversations.find(c => c.itemId === item.id);
    
    if (existingConv) {
      setActiveConversationId(existingConv.id);
      setSelectedItem(null);
      setView('chat');
    } else {
      // Create conversation in DB
      const newConvId = await db.createConversation(
        item.id, 
        item.title, 
        item.imageUrl, 
        [user.id, item.userId]
      );

      if (newConvId) {
        // Add initial message
        await db.sendMessage(newConvId, user.id, `Hi, is this ${item.title} still available?`);
        
        // Refresh conversation list
        const refreshedConvs = await db.getConversations(user.id);
        setConversations(refreshedConvs);
        setActiveConversationId(newConvId);
        setSelectedItem(null);
        setView('chat');
      } else {
        alert("Failed to start conversation. Please try again.");
      }
    }
  };

  const handleSendMessage = async (conversationId: string, text: string) => {
    if (!user) return;
    // Optimistic UI
    const now = Date.now();
    const optimisticMsg = { id: 'temp-' + now, senderId: user.id, text, timestamp: now };
    
    setConversations(prev => prev.map(conv => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          messages: [...conv.messages, optimisticMsg],
          lastMessageAt: now
        };
      }
      return conv;
    }));

    // DB Send
    await db.sendMessage(conversationId, user.id, text);
    // Polling in useEffect will sync eventually
  };

  // Routing Logic
  if (view === 'landing' || !university) {
    return (
      <UniversitySelector 
        universities={universities}
        onSelect={handleUniversitySelect} 
        onRegister={handleUniversityRegister}
      />
    );
  }

  if (view === 'auth') {
    return (
      <Auth 
        university={university} 
        onLogin={handleLogin} 
        onBack={() => setView('landing')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col font-sans text-surface-900">
      
      {/* Dashboard Navbar */}
      <nav className="sticky top-0 z-40 bg-white border-b border-surface-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div 
              className="flex items-center cursor-pointer group"
              onClick={() => setView('landing')} 
            >
              <div className="text-2xl mr-2">{university.logo}</div>
              <div className="font-bold text-xl tracking-tight text-surface-900 hidden md:block">CollegeFurnitureHub</div>
              <div className="hidden sm:block mx-3 h-4 w-px bg-surface-300"></div>
              <div className="text-sm font-medium text-surface-500">{university.name}</div>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center text-sm text-surface-600">
                   <span className="mr-2">Hi, {user?.name}</span>
                   <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold">
                     {user?.name.charAt(0)}
                   </div>
                </div>

                <button 
                  onClick={() => setView('chat')}
                  className="relative p-2 text-surface-500 hover:text-primary-600 transition-colors"
                  title="Messages"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                  {conversations.length > 0 && (
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-red-500"></span>
                  )}
                </button>

                <button
                  onClick={handleLogout}
                  className="text-sm text-surface-500 hover:text-red-600 hidden md:block"
                >
                  Sign Out
                </button>

                <button
                  onClick={() => setView('create')}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-md hover:shadow-lg flex items-center transform active:scale-95"
                >
                  <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Sell / Donate
                </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 space-y-4 md:space-y-0">
          <div>
            <h1 className="text-3xl font-bold text-surface-900">Marketplace</h1>
            <p className="text-surface-500 mt-1">
              {isLoading ? 'Loading listings...' : `${filteredItems.length} active listings at ${university.name}`}
            </p>
          </div>
          
          <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            <button 
              onClick={() => setCategoryFilter('All')}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${categoryFilter === 'All' ? 'bg-surface-900 text-white shadow-md' : 'bg-white text-surface-600 border border-surface-200 hover:border-primary-500'}`}
            >
              All
            </button>
            {Object.values(Category).map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${categoryFilter === cat ? 'bg-primary-600 text-white shadow-md shadow-primary-200' : 'bg-white text-surface-600 border border-surface-200 hover:border-primary-500'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
           <div className="flex justify-center py-20">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
           </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredItems.map(item => (
              <div 
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="group bg-white rounded-2xl border border-surface-100 overflow-hidden hover:shadow-material-hover transition-all duration-300 cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] relative overflow-hidden bg-surface-100">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-surface-900 shadow-sm uppercase tracking-wider">
                    {item.condition}
                  </div>
                </div>
                
                <div className="p-5 flex flex-col flex-grow">
                  <div className="mb-2">
                    <h3 className="font-bold text-lg text-surface-900 line-clamp-1 group-hover:text-primary-600 transition-colors">{item.title}</h3>
                    <span className="text-xs text-surface-400 uppercase tracking-wide">{item.category}</span>
                  </div>
                  <p className="text-surface-500 text-sm line-clamp-2 mb-4 flex-grow">{item.description}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-surface-50">
                    <div className="flex items-center text-xs font-medium text-surface-500">
                      <div className="w-5 h-5 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center mr-2">
                        {item.ownerName.charAt(0)}
                      </div>
                      {item.ownerName}
                    </div>
                    <span className="text-primary-600 font-bold bg-primary-50 px-2 py-1 rounded">Free</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-surface-200">
            <div className="w-20 h-20 bg-surface-50 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">🍃</div>
            <h3 className="text-xl font-bold text-surface-900 mb-2">No items found</h3>
            <p className="text-surface-500 mb-8">This category is currently empty.</p>
            <button 
              onClick={() => setView('create')}
              className="text-primary-600 font-bold hover:text-primary-700 hover:underline"
            >
              Be the first to list a {categoryFilter !== 'All' ? categoryFilter : ''} item
            </button>
          </div>
        )}
      </main>

      {/* Modals & Overlays */}
      {view === 'create' && user && (
        <CreateListing 
          university={university} 
          user={user}
          onClose={() => setView('browse')} 
          onSubmit={handlePostItem} 
        />
      )}

      {selectedItem && (
        <FurnitureDetail 
          item={selectedItem} 
          onClose={() => setSelectedItem(null)}
          onContactOwner={handleContactOwner}
        />
      )}

      {view === 'chat' && user && (
        <ChatSystem
          currentUser={user}
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={setActiveConversationId}
          onSendMessage={handleSendMessage}
          onClose={() => setView('browse')}
        />
      )}

    </div>
  );
};

export default App;