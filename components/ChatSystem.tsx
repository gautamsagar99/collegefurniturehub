
import React, { useState, useEffect, useRef } from 'react';
import { Conversation, User, Message } from '../types';
import { getMessages } from '../services/db';

interface Props {
  currentUser: User;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onSendMessage: (conversationId: string, text: string) => void;
  onClose: () => void;
}

const ChatSystem: React.FC<Props> = ({ 
  currentUser, 
  conversations, 
  activeConversationId, 
  onSelectConversation, 
  onSendMessage,
  onClose
}) => {
  const [messageText, setMessageText] = useState('');
  const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  // Fetch messages when active conversation changes
  useEffect(() => {
    if (activeConversationId) {
      const fetchMsgs = async () => {
        const msgs = await getMessages(activeConversationId);
        setCurrentMessages(msgs);
      };
      fetchMsgs();
      
      // Poll for new messages
      const interval = setInterval(fetchMsgs, 3000);
      return () => clearInterval(interval);
    }
  }, [activeConversationId]);

  // Optimistic update from props (when user sends)
  useEffect(() => {
    if (activeConversation) {
      // Merge prop messages (which might include optimistic ones) with DB messages
      // For simplicity in this prototype, we'll rely on prop updates for "send" feedback
      // But typically we'd de-dupe. Here we just use the prop messages if they are newer/more complete
      // OR simpler: just use currentMessages from DB + optimistic logic in parent.
      
      // Actually, let's just rely on the polling to be "true" source, and optimistic state in parent
      // if passed down.
      
      // If the parent passes 'conversations' with updated message list, we should use that?
      // The parent `App.tsx` updates `conversations` state optimistically.
      // However, `getMessages` fetches ALL messages.
      
      // Let's check if `activeConversation.messages` has more items than `currentMessages`
      if (activeConversation.messages.length > currentMessages.length) {
        setCurrentMessages(activeConversation.messages);
      }
    }
  }, [activeConversation]);

  // Scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConversationId) return;
    
    onSendMessage(activeConversationId, messageText);
    setMessageText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-900/75 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-5xl h-[80vh] rounded-2xl shadow-2xl overflow-hidden flex animate-in zoom-in duration-200 border border-surface-200">
        
        {/* Sidebar - Conversation List */}
        <div className={`w-full md:w-1/3 border-r border-surface-200 flex flex-col bg-surface-50 ${activeConversationId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-surface-200 flex justify-between items-center bg-white">
            <h2 className="font-bold text-lg text-surface-900">Messages</h2>
            <button onClick={onClose} className="md:hidden p-2 text-surface-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          
          <div className="overflow-y-auto flex-1">
            {conversations.length === 0 ? (
              <div className="p-8 text-center text-surface-500">
                <div className="w-12 h-12 bg-surface-200 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                </div>
                <p>No conversations yet.</p>
                <p className="text-xs mt-2">Find items and click "Message" to start chatting.</p>
              </div>
            ) : (
              conversations.map(conv => {
                const isSelected = conv.id === activeConversationId;
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <div 
                    key={conv.id}
                    onClick={() => onSelectConversation(conv.id)}
                    className={`p-4 border-b border-surface-100 cursor-pointer hover:bg-surface-100 transition-colors ${isSelected ? 'bg-white border-l-4 border-l-primary-500 shadow-sm' : ''}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                       <h3 className="font-semibold text-surface-900 truncate pr-2">{conv.itemTitle}</h3>
                       <span className="text-xs text-surface-400 whitespace-nowrap">
                         {new Date(conv.lastMessageAt).toLocaleDateString()}
                       </span>
                    </div>
                    <p className="text-sm text-surface-500 truncate">
                      {lastMsg ? (lastMsg.senderId === currentUser.id ? 'You: ' : '') + lastMsg.text : 'Started a conversation'}
                    </p>
                  </div>
                );
              })
            )}
          </div>
          
          <div className="p-4 border-t border-surface-200 bg-white md:block hidden">
            <button onClick={onClose} className="w-full py-2 text-surface-600 hover:bg-surface-100 rounded-lg transition-colors text-sm font-medium">
              Back to Browsing
            </button>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className={`w-full md:w-2/3 flex flex-col bg-white ${!activeConversationId ? 'hidden md:flex' : 'flex'}`}>
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-surface-200 flex justify-between items-center shadow-sm z-10">
                 <div className="flex items-center">
                    <button onClick={() => onSelectConversation('')} className="mr-3 md:hidden text-surface-500">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <div className="w-10 h-10 rounded-lg bg-surface-100 mr-3 overflow-hidden border border-surface-200">
                      <img src={activeConversation.itemImage} alt="" className="w-full h-full object-cover"/>
                    </div>
                    <div>
                      <h3 className="font-bold text-surface-900">{activeConversation.itemTitle}</h3>
                      <p className="text-xs text-green-600 font-medium flex items-center">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></span>
                        Chat Active
                      </p>
                    </div>
                 </div>
                 <button onClick={onClose} className="text-surface-400 hover:text-surface-600 p-2">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-50/50">
                {currentMessages.map(msg => {
                  const isMe = msg.senderId === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm text-sm ${isMe ? 'bg-primary-600 text-white rounded-br-none' : 'bg-white text-surface-900 border border-surface-200 rounded-bl-none'}`}>
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <form onSubmit={handleSend} className="p-4 border-t border-surface-200 bg-white">
                <div className="flex items-center space-x-2">
                  <input 
                    type="text" 
                    value={messageText}
                    onChange={e => setMessageText(e.target.value)}
                    placeholder="Type a message..." 
                    className="flex-1 border border-surface-300 rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-surface-900"
                  />
                  <button 
                    type="submit"
                    disabled={!messageText.trim()}
                    className="bg-primary-600 text-white p-3 rounded-full hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                  >
                    <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-surface-400 flex-col">
              <div className="w-24 h-24 bg-surface-50 rounded-full flex items-center justify-center mb-4">
                 <svg className="w-12 h-12 opacity-20" fill="currentColor" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
              </div>
              <p>Select a conversation to start chatting</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ChatSystem;