import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Loader2, Sparkles, Image as ImageIcon, Search, Brain, X } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  text: string;
  image?: { data: string; mimeType: string };
}

export const ClinicalChatbot: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hello, I am your Clinical Co-Pilot. How can I assist you with patient data analysis or guideline retrieval today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [useThinking, setUseThinking] = useState(false);
  const [image, setImage] = useState<{ data: string; mimeType: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sendMessage = async () => {
    if (!input.trim() && !image) return;

    const newMessages = [...messages, { role: 'user' as const, text: input, image: image ? { data: image.data, mimeType: image.mimeType } : undefined }];
    setMessages(newMessages);
    setInput('');
    setImage(null);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: newMessages.map(m => ({ role: m.role, text: m.text })),
          grounding: useSearch,
          thinkingLevel: useThinking ? 'HIGH' : 'LOW',
          image: image
        }),
      });
      const data = await response.json();
      setMessages([...newMessages, { role: 'model' as const, text: data.text }]);
    } catch (e) {
      setMessages([...newMessages, { role: 'model' as const, text: 'Error: Could not connect to AI.' }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="fixed bottom-24 right-8 w-96 h-[600px] bg-white border border-slate-200 rounded-3xl shadow-2xl flex flex-col z-50 overflow-hidden">
      <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
        <h3 className="font-bold text-slate-900 flex items-center gap-2"><Sparkles className="w-4 h-4 text-emerald-600" /> Clinical Co-Pilot</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors"><X className="w-5 h-5" /></button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-4 rounded-2xl max-w-[85%] ${m.role === 'user' ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-100 text-slate-800 shadow-sm border border-slate-200'}`}>
                {m.text}
                {m.image && <img src={`data:${m.image.mimeType};base64,${m.image.data}`} className="mt-3 rounded-lg max-w-full" />}
            </div>
          </div>
        ))}
        {loading && <div className="flex justify-start"><Loader2 className="animate-spin text-emerald-600" /></div>}
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <div className="flex gap-2 mb-3">
            <button onClick={() => setUseSearch(!useSearch)} className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors ${useSearch ? 'bg-emerald-100 text-emerald-700' : 'bg-white border border-slate-200 text-slate-600'}`} title="Search Grounding"><Search className="w-3.5 h-3.5" /> Search</button>
            <button onClick={() => setUseThinking(!useThinking)} className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors ${useThinking ? 'bg-indigo-100 text-indigo-700' : 'bg-white border border-slate-200 text-slate-600'}`} title="High Thinking"><Brain className="w-3.5 h-3.5" /> Think</button>
            <input type="file" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = () => setImage({ data: (reader.result as string).split(',')[1], mimeType: file.type });
                    reader.readAsDataURL(file);
                }
            }} className="hidden" id="img-upload" />
            <label htmlFor="img-upload" className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 bg-white border border-slate-200 text-slate-600 cursor-pointer hover:bg-slate-50 transition-colors"><ImageIcon className="w-3.5 h-3.5" /> Image</label>
        </div>
        <div className="flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && sendMessage()} className="flex-1 bg-white border border-slate-200 rounded-full px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="Ask Clinical Co-Pilot..." />
            <button onClick={sendMessage} className="p-2.5 bg-emerald-600 rounded-full text-white hover:bg-emerald-700 transition-colors"><Send className="w-4 h-4" /></button>
        </div>
      </div>
    </motion.div>
  );
};
