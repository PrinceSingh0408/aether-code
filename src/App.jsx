import React, { useState } from 'react';

export default function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Welcome to AETHER CODE v0.1! Describe what you want to build.' }
  ]);
  const [input, setInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = input;
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setInput('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { 
          role: 'assistant', 
          content: `[v0.1 Mock Response] Received: "${userMsg}". AI model integration coming in v0.2!` 
        }
      ]);
    }, 500);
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
            AETHER CODE <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'normal' }}>v0.1</span>
          </h1>
        </div>
        <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '4px', backgroundColor: '#1e3a8a', color: '#93c5fd', border: '1px solid #1e40af' }}>
          UI Prototype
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
                  maxWidth: '80%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  lineHeight: '1.4',
                  backgroundColor: msg.role === 'user' ? '#2563eb' : '#1f2937',
                  color: msg.role === 'user' ? '#ffffff' : '#e5e7eb',
                  border: msg.role === 'assistant' ? '1px solid #374151' : 'none'
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

          {/* Input Box */}
          <footer style={{ padding: '12px', borderTop: '1px solid #1f2937', backgroundColor: '#030712', display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Describe what you want to build..."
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
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: '10px 16px',
                fontWeight: 'bold',
                fontSize: '14px',
                cursor: 'pointer'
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
        
