
import React, { useState, useRef } from 'react';
import { FurnitureItem, Category, Condition, University, User } from '../types';
import { analyzeFurnitureImage } from '../services/geminiService';
import { uploadImage } from '../services/db';

interface Props {
  university: University;
  user: User;
  onClose: () => void;
  onSubmit: (item: FurnitureItem) => Promise<void>;
}

const CreateListing: React.FC<Props> = ({ university, user, onClose, onSubmit }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<Partial<FurnitureItem>>({
    condition: Condition.GOOD,
    category: Category.MISC,
    title: '',
    description: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreview(objectUrl);

      // Trigger AI Analysis
      setIsAnalyzing(true);
      try {
        const aiData = await analyzeFurnitureImage(selectedFile);
        setFormData(prev => ({
          ...prev,
          title: aiData.title,
          description: aiData.description,
          condition: aiData.condition,
          category: aiData.category
        }));
      } catch (err) {
        console.error("AI analysis failed", err);
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !file) return;

    setIsSubmitting(true);

    // Upload to Supabase
    const publicUrl = await uploadImage(file);
    if (!publicUrl) {
      alert("Failed to upload image");
      setIsSubmitting(false);
      return;
    }

    const newItem: FurnitureItem = {
      id: crypto.randomUUID(), // We generate here, but DB can also auto-gen
      universityId: university.id,
      userId: user.id,
      title: formData.title || 'Untitled',
      description: formData.description || '',
      condition: formData.condition || Condition.GOOD,
      category: formData.category || Category.MISC,
      imageUrl: publicUrl,
      createdAt: Date.now(),
      ownerName: user.name,
      isAvailable: true,
      reusedCount: 0
    };

    await onSubmit(newItem);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-900/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8 flex flex-col animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-white px-6 py-5 border-b border-surface-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-surface-900">Add New Item</h2>
            <p className="text-sm text-surface-500">Share your furniture with {university.name} students</p>
          </div>
          <button onClick={onClose} className="text-surface-400 hover:text-surface-600 hover:bg-surface-50 p-2 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[80vh]">
          
          {/* Image Upload Section */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-surface-700">Item Photo</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group ${preview ? 'border-primary-500' : 'border-surface-300 hover:border-primary-400 hover:bg-primary-50/30'}`}
            >
              {preview ? (
                <>
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="bg-white/90 text-surface-900 px-4 py-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all font-medium text-sm">
                      Change Photo
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center p-4">
                  <div className="w-16 h-16 bg-primary-50 text-primary-500 rounded-full flex items-center justify-center mx-auto mb-3">
                     <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <p className="text-base text-surface-700 font-medium">Click to upload photo</p>
                  <p className="text-sm text-surface-500 mt-1">AI will auto-fill details for you!</p>
                </div>
              )}
              <input 
                ref={fileInputRef} 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </div>
          </div>

          {/* AI Loading State */}
          {isAnalyzing && (
            <div className="flex items-center space-x-3 bg-primary-50 p-4 rounded-xl border border-primary-100">
              <svg className="w-5 h-5 text-primary-600 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <span className="text-sm font-medium text-primary-800">Analyzing image to generate details...</span>
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-surface-700 mb-2">Title</label>
              <input 
                required
                type="text" 
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                placeholder="e.g. Ergonomic Desk Chair"
                className="w-full px-4 py-3 rounded-lg border border-surface-300 bg-white text-surface-900 placeholder-surface-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-surface-700 mb-2">Category</label>
              <select 
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value as Category})}
                className="w-full px-4 py-3 rounded-lg border border-surface-300 bg-white text-surface-900 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none appearance-none shadow-sm"
              >
                {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-surface-700 mb-2">Description</label>
            <textarea 
              required
              rows={4}
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              placeholder="Describe the item's history, quirks, and dimensions..."
              className="w-full px-4 py-3 rounded-lg border border-surface-300 bg-white text-surface-900 placeholder-surface-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none transition-all shadow-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-surface-700 mb-2">Condition</label>
              <select 
                value={formData.condition}
                onChange={e => setFormData({...formData, condition: e.target.value as Condition})}
                className="w-full px-4 py-3 rounded-lg border border-surface-300 bg-white text-surface-900 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none shadow-sm"
              >
                {Object.values(Condition).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
             <div>
               {/* Read only user display */}
              <label className="block text-sm font-semibold text-surface-700 mb-2">Listed By</label>
              <div className="w-full px-4 py-3 rounded-lg bg-surface-50 border border-surface-200 text-surface-700 flex items-center shadow-inner">
                 <div className="w-6 h-6 rounded-full bg-primary-200 text-primary-700 flex items-center justify-center text-xs mr-2 font-bold">
                    {user.name.charAt(0)}
                 </div>
                 {user.name}
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-4 border-t border-surface-100 mt-4">
            <button 
              type="button" 
              onClick={onClose}
              className="px-6 py-3 rounded-lg text-surface-600 font-medium hover:bg-surface-100 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isAnalyzing || isSubmitting || !preview}
              className="px-8 py-3 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-200 hover:shadow-xl transform active:scale-[0.98]"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Listing'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CreateListing;