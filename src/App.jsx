import React, { useState } from 'react';

export default function App() {
  // Chat state
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Welcome to AETHER CODE v0.3! I can now read your workspace files. Try creating a file in the sidebar!' }
  ]);
  const [input, setInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  // v0.3 Workspace File Management State
  const [files, setFiles] = useState([
    { name: 'App.jsx', content: '// Main React Application\nexport default function App() {\n  return <h1>Hello AETHER CODE</h1>;\n}' },
    { name: 'index.css', content: '/* Global Styles */\nbody {\n  margin: 0;\n  background-color: #111827;\n}' }
  ]);
  const [activeFileName, setActiveFileName] = useState('App.jsx');
  const [newFileName, setNewFileName] = useState('');

  // Handle adding a new file
  const handleCreateFile = () => {
    if (!newFileName.trim()) return;
    const cleanName = newFileName.trim();
    if (files.some(f => f.name === cleanName)) {
      alert('A file with this name already exists!');
      return;
    }
    const newFile = { name: cleanName, content: `// File: ${cleanName}\n` };
    setFiles([...files, newFile]);
    setActiveFileName(cleanName);
    setNewFileName('');
  };

  // Handle deleting a file
  const handleDeleteFile = (fileName) => {
    if (files.length === 1) {
      alert('You must keep at least one file in the workspace.');
      return;
    }
    const filtered = files.filter(f => f.name !== fileName);
    setFiles(filtered);
    if (activeFileName === fileName) {
      setActiveFileName(filtered[0].name);
    }
  };

  // Send prompt to AI along with Workspace context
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
        throw new Error("API Key missing! Check Vercel Environment Variables.");
      }

      // Attach workspace context into system instructions
      const workspaceContext = files
        .map(f => `--- FILE: ${f.name} ---\n${f.content}`)
        .join('\n\n');

      const systemPrompt = `You are AETHER CODE, an expert AI developer assistant. 
Here is the user's current project workspace:

${workspaceContext}

Help the user write, debug, and build their project based on these files.`;

      // Build payload for Gemini 3.6 Flash
      const contents = [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: "Understood. I have loaded your workspace files." }] },
        ...updatedMessages.map((msg) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        }))
      ];

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents })
        }
      );

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message || 'Error communicating with AI');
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

  const activeFile = files.find(f => f.name === activeFileName);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: '#111827', color: '#f3f4f6', fontFamily: 'sans-serif', flexDirection: 'column', overflow: 'hidden' }}>
      
      {/* Top Header */}
      <header style={{ height: '56px', borderBottom: '1px solid #1f2937', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', backgroundColor: '#111827' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'none', border: 'none', color: '#9ca3af', fontSize: '18px', cursor: 'pointer' }}>
            ☰
          </button>
          <h1 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, color: '#60a5fa' }}>
            AETHER CODE <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'normal' }}>v0.3</span>
          </h1>
        </div>
        <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '4px', backgroundColor: '#065f46', color: '#a7f3d0', border: '1px solid #047857' }}>
          Workspace Active
        </span>
      </header>

      {/* Main Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        
        {/* Workspace File Manager Sidebar */}
        {sidebarOpen && (
          <aside style={{ width: '240px', backgroundColor: '#030712', borderRight: '1px solid #1f2937', padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '12px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', margin: 0 }}>
              Files ({files.length})
            </h2>

            {/* File List */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {files.map((file) => (
                <div
                  key={file.name}
                  onClick={() => setActiveFileName(file.name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'space-between',
                    padding: '6px 10px',
                    borderRadius: '4px',
                    fontSize: '13px',
                    cursor: 'pointer',
                    backgroundColor: activeFileName === file.name ? '#1f2937' : 'transparent',
                    color: activeFileName === file.name ? '#60a5fa' : '#9ca3af',
                    border: activeFileName === file.name ? '1px solid #374151' : '1px solid transparent'
                  }}
                >
                  <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    📄 {file.name}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteFile(file.name); }}
                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '12px' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            {/* Create New File Input */}
            <div style={{ display: 'flex', gap: '4px' }}>
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="newfile.js"
                style={{ flex: 1, backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '4px', padding: '6px', fontSize: '12px', color: '#ffffff', outline: 'none' }}
              />
              <button
                onClick={handleCreateFile}
                style={{ backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                +
              </button>
            </div>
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
                  Analyzing workspace & thinking...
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
              placeholder={loading ? "Waiting for AI..." : "Ask about your workspace files..."}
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
      
