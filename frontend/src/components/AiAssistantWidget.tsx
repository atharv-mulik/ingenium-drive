import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send, X, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse } from '../types';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  products?: { name: string; sku: string; slug: string; categoryName: string; series?: string }[];
}

export default function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Hello! I am the Ingenium Drives Product Assistant. Ask me about our S38, S44, or S58 planetary gearboxes, brushed vs. BLDC motors, or how to submit a custom drive RFQ.',
    },
  ]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.post<
        ApiResponse<{
          reply: string;
          relatedProducts: { name: string; sku: string; slug: string; categoryName: string; series?: string }[];
        }>
      >('/ai/chat', { message: text });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.data.data.reply, products: res.data.data.relatedProducts },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'I could not reach the product assistant API right now. Please browse our catalogue or contact sales@ingeniumdrives.in.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="flex h-[460px] w-[340px] sm:w-[370px] flex-col overflow-hidden rounded-xl border border-navy-700 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-navy-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-brand-400" />
              <div>
                <p className="text-sm font-semibold">Ingenium AI Assistant</p>
                <p className="text-[10px] text-steel-400">Grounded in live product catalogue</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-steel-400 hover:text-white" aria-label="Close assistant">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-steel-50 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[88%] rounded-lg px-3 py-2 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-brand-600 text-white'
                      : 'bg-white border border-steel-200 text-steel-800'
                  }`}
                >
                  {m.text}
                </div>
                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-[90%] space-y-1.5">
                    {m.products.map((p) => (
                      <Link
                        key={p.sku}
                        to={`/products/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between rounded-md border border-steel-200 bg-white px-2.5 py-1.5 text-xs hover:border-brand-500"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy-900">{p.name}</p>
                          <p className="font-mono text-[10px] text-steel-500">{p.sku}</p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="text-xs text-steel-400">Checking catalogue...</div>}
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-steel-200 bg-white p-2.5">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about S38/S44/S58 or BLDC..."
              className="flex-1 rounded-md border border-steel-200 px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-600 text-white hover:bg-brand-500 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-navy-900 border border-brand-500/40 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-brand-600 transition-colors"
        >
          <Bot className="h-5 w-5 text-brand-400" />
          <span className="hidden sm:inline">Ask Engineer AI</span>
        </button>
      )}
    </div>
  );
}
