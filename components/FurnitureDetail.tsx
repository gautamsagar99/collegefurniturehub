
import React from 'react';
import { FurnitureItem } from '../types';

interface Props {
  item: FurnitureItem;
  onClose: () => void;
  onContactOwner: (item: FurnitureItem) => void;
}

const FurnitureDetail: React.FC<Props> = ({ item, onClose, onContactOwner }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-900/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] animate-in zoom-in duration-200 border border-surface-200">
        
        {/* Image Side */}
        <div className="md:w-3/5 bg-surface-100 relative group">
           <img 
            src={item.imageUrl} 
            alt={item.title} 
            className="w-full h-full object-cover absolute inset-0"
           />
           {/* Mobile Close Button */}
           <button 
            onClick={onClose}
            className="absolute top-4 left-4 bg-white/90 p-2 rounded-full shadow-lg md:hidden z-10 text-surface-900 hover:bg-white transition-colors"
           >
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
           </button>
        </div>

        {/* Info Side */}
        <div className="md:w-2/5 p-8 md:p-10 flex flex-col relative bg-white">
           <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-surface-400 hover:text-surface-900 bg-surface-50 hover:bg-surface-200 p-2 rounded-full transition-all hidden md:block"
           >
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
           </button>

           <div className="flex-1">
             <div className="flex flex-wrap items-center gap-2 mb-4">
               <span className="bg-primary-100 text-primary-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                 {item.category}
               </span>
               <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                  item.condition === 'Like New' ? 'bg-green-100 text-green-800' : 
                  item.condition === 'Good' ? 'bg-blue-100 text-blue-800' : 
                  'bg-orange-100 text-orange-800'
               }`}>
                 {item.condition}
               </span>
             </div>

             <h2 className="text-3xl md:text-4xl font-bold text-surface-900 mb-6 leading-tight">{item.title}</h2>
             
             <div className="flex items-center space-x-3 mb-8 pb-8 border-b border-surface-100">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg">
                  {item.ownerName.charAt(0)}
                </div>
                <div>
                  <p className="text-xs text-surface-500 font-medium uppercase tracking-wide">Listed by</p>
                  <p className="text-surface-900 font-semibold">{item.ownerName}</p>
                </div>
             </div>

             <div className="mb-6">
               <h3 className="text-sm font-bold text-surface-900 uppercase tracking-wide mb-2">Description</h3>
               <p className="text-surface-600 text-lg leading-relaxed">
                 {item.description}
               </p>
             </div>
             
             {item.reusedCount > 0 && (
               <div className="inline-flex items-center space-x-2 text-amber-600 bg-amber-50 px-3 py-2 rounded-lg text-sm font-medium mb-6">
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                 <span>This item has been reused {item.reusedCount} times!</span>
               </div>
             )}
           </div>

           <div className="mt-auto">
             <button 
              className="w-full bg-surface-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-primary-600 transition-colors shadow-lg hover:shadow-xl active:scale-[0.98] transform flex items-center justify-center group"
              onClick={() => onContactOwner(item)}
             >
               <svg className="w-5 h-5 mr-2 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
               Message {item.ownerName}
             </button>
             <p className="text-center text-xs text-surface-400 mt-4">
               Safety Tip: Always meet in a designated public campus area.
             </p>
           </div>

        </div>
      </div>
    </div>
  );
};

export default FurnitureDetail;
