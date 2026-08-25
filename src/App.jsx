import React, { useState } from 'react';

export default function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Welcome to AETHER CODE v0.2! Ask me anything or describe what you want to build.' }
  ]);
  const [input, setInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    const updatedMessages = [...messages, { role: 'user', content: userMsg }];
    
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error("API Key missing! Make sure VITE_GEMINI_API_KEY is set in Vercel Environment Variables.");
      }

      // Convert chat history into Gemini API format
      const contents = updatedMessages.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      // Direct REST API request using the standard gemini-2.5-flash endpoint
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents })
        }
      );

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message || 'Error communicating with Gemini API');
      }

      const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';

      setMessages((prev) => [...prev, { role: 'assistant', content: aiText }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `⚠️ ${err.message}` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: '#111827', color: '#f3f4f6', fontFamily: 'sans-serif', flexDirection: 'column', overflow: 'hidden' }}>
      
      {/* Top Header */}
      <header style={{ height: '56px', borderBottom: '1px solid #1f2937', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', backgroundColor: '#111827' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'none', border: 'none', color: '#9ca3af', fontSize: '18px', cursor: 'pointer' }}>
            ☰
          </button>
          <h1 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, color: '#60a5fa' }}>
            AETHER CODE <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'normal' }}>v0.2</span>
          </h1>
        </div>
        <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '4px', backgroundColor: '#065f46', color: '#a7f3d0', border: '1px solid #047857' }}>
          Gemini AI Active
        </span>
      </header>

      {/* Body Layout */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        
        {/* Workspace Sidebar */}
        {sidebarOpen && (
          <aside style={{ width: '200px', backgroundColor: '#030712', borderRight: '1px solid #1f2937', padding: '16px', display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '12px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', marginTop: 0 }}>
              Workspace
            </h2>
            <p style={{ fontSize: '12px', color: '#4b5563', fontStyle: 'italic' }}>
              No files loaded (v0.3 feature)
            </p>
          </aside>
        )}

        {/* Chat Area */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '85%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  lineHeight: '1.5',
                  whiteSpace: 'pre-wrap',
                  backgroundColor: msg.role === 'user' ? '#2563eb' : '#1f2937',
                  color: msg.role === 'user' ? '#ffffff' : '#e5e7eb',
                  border: msg.role === 'assistant' ? '1px solid #374151' : 'none'
                }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '14px', backgroundColor: '#1f2937', color: '#9ca3af', fontStyle: 'italic' }}>
                  AETHER CODE is thinking...
                </div>
              </div>
            )}
          </div>

          {/* Input Box */}
          <footer style={{ padding: '12px', borderTop: '1px solid #1f2937', backgroundColor: '#030712', display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={input}
              disabled={loading}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={loading ? "Waiting for AI..." : "Ask AETHER CODE..."}
              style={{
                flex: 1,
                backgroundColor: '#111827',
                color: '#ffffff',
                border: '1px solid #374151',
                borderRadius: '6px',
                padding: '10px 12px',
                fontSize: '14px',
                outline: 'none'
              }}
            />
            <button
              onClick={handleSend}
              disabled={loading}
              style={{
                backgroundColor: loading ? '#4b5563' : '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: '10px 16px',
                fontWeight: 'bold',
                fontSize: '14px',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              Send
            </button>
          </footer>

        </main>
      </div>

    </div>
  );
            }
                  
