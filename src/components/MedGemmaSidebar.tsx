import React, { useState } from 'react';
import { Sparkles, Loader2, Search, BookOpen } from 'lucide-react';

export const MedGemmaSidebar: React.FC = () => {
    const [query, setQuery] = useState('');
    const [answer, setAnswer] = useState<{ text: string, citations: string[] }>({ text: '', citations: [] });
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'search' | 'citations'>('search');

    const handleQuery = async () => {
        if (!query.trim()) return;
        setLoading(true);
        try {
            const response = await fetch('/api/medgemma', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query })
            });
            const data = await response.json();
            setAnswer({ text: data.text || 'No information found.', citations: data.citations || [] });
            setActiveTab('search');
        } catch (e) {
            setAnswer({ text: 'Error fetching knowledge.', citations: [] });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col h-[600px] text-slate-100 shadow-xl">
            <h2 className="flex items-center gap-2 font-bold text-sm mb-5 text-emerald-400 uppercase tracking-wider">
                <Sparkles className="w-5 h-5" /> MedGemma AI
            </h2>

            <div className="flex gap-2 mb-4 border-b border-slate-700">
                <button 
                    onClick={() => setActiveTab('search')}
                    className={`pb-2 text-xs font-medium ${activeTab === 'search' ? 'text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    Search
                </button>
                <button 
                    onClick={() => setActiveTab('citations')}
                    className={`pb-2 text-xs font-medium ${activeTab === 'citations' ? 'text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    Citations ({answer.citations.length})
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto mb-5 text-xs bg-slate-950/50 p-4 rounded-xl border border-slate-800/50 font-sans leading-relaxed text-slate-300">
                {loading ? (
                  <div className="flex justify-center items-center h-full">
                    <Loader2 className="animate-spin w-8 h-8 text-emerald-500" />
                  </div>
                ) : activeTab === 'search' ? (
                  answer.text ? <div className="whitespace-pre-wrap animate-in fade-in duration-300">{answer.text}</div> : <div className="text-slate-500 italic">Enter a clinical term to query MedGemma...</div>
                ) : (
                  answer.citations.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-2 animate-in fade-in duration-300">
                        {answer.citations.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  ) : (
                    <div className="text-slate-500 italic">No citations found.</div>
                  )
                )}
            </div>
            
            <div className="relative">
                <input 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
                    placeholder="Search clinical guidelines..."
                    onKeyPress={(e) => e.key === 'Enter' && handleQuery()}
                />
                <button 
                    onClick={handleQuery} 
                    className="absolute right-2 top-2 p-1.5 bg-emerald-700 rounded text-white hover:bg-emerald-600 transition-colors"
                >
                    <Search className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
};
