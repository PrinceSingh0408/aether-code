import React, { useState } from 'react';

export default function App() {
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: "Hey! AETHER CODE v0.5 is set up for your mobile screen. You can talk to me normally, or ask me to build an app like 'Build a calculator'!" 
    }
  ]);
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'code' | 'preview'
  const [loading, setLoading] = useState(false);

  // Workspace File State
  const [files, setFiles] = useState([
    { 
      name: 'index.html', 
      content: `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: system-ui, sans-serif;
      background-color: #0f172a;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 16px;
      box-sizing: border-box;
    }
    .card {
      background: #1e293b;
      padding: 24px;
      border-radius: 12px;
      border: 1px solid #334155;
      text-align: center;
      width: 100%;
      max-width: 320px;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>🚀 AETHER CODE Sandbox</h2>
    <p>Ask the AI in Chat to build your app whenever you are ready!</p>
  </div>
</body>
</html>` 
    }
  ]);

  const activeFile = files[0];

  const handleContentChange = (newContent) => {
    setFiles([{ name: 'index.html', content: newContent }]);
  };

  const handleApplyCode = (code) => {
    // Extract code from HTML tags if surrounded by text
    let cleanCode = code;
    if (code.includes('<!DOCTYPE html>') || code.includes('<html')) {
      const start = code.search(/<!DOCTYPE html>|<html/i);
      const end = code.search(/<\/html>/i);
      if (start !== -1 && end !== -1) {
        cleanCode = code.substring(start, end + 7);
      }
    }

    setFiles([{ name: 'index.html', content: cleanCode }]);
    setActiveTab('preview');
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    const updatedMessages = [...messages, { role: 'user', content: userMsg }];
    
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) throw new Error("API Key missing in Vercel!");

      const systemPrompt = `You are AETHER CODE, a mobile web developer AI companion.
You can chat naturally. 
When asked to create/build UI code, ALWAYS format it cleanly as a complete HTML document with CSS/JS inside <style> and <script> tags inside a \`\`\`html code block. Make it mobile responsive.`;

      const contents = [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: "Understood! I will chat naturally and provide clean mobile-friendly web code blocks." }] },
        ...updatedMessages.map(msg => ({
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
      if (data.error) throw new Error(data.error.message);

      const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
      setMessages((prev) => [...prev, { role: 'assistant', content: aiText }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `⚠️ ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  // Renderer ensuring text wrapping & ALWAYS displaying a Run button when code exists
  const renderMessageContent = (msg) => {
    const text = msg.content;
    const containsCodeBlock = text.includes('```');
    const containsHTML = text.includes('<!DOCTYPE html>') || text.includes('<html') || text.includes('<div');

    if (!containsCodeBlock && !containsHTML) {
      return <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</div>;
    }

    let codeSnippet = '';
    let textParts = [text];

    if (containsCodeBlock) {
      const chunks = text.split(/```/g);
      return chunks.map((chunk, idx) => {
        if (idx % 2 === 0) {
          return <div key={idx} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{chunk}</div>;
        }

        let code = chunk;
        const firstLineEnd = code.indexOf('\n');
        if (firstLineEnd !== -1 && firstLineEnd < 15) {
          const firstLine = code.substring(0, firstLineEnd).trim();
          if (['html', 'javascript', 'js', 'css', 'jsx', 'xml'].includes(firstLine.toLowerCase())) {
            code = code.substring(firstLineEnd + 1);
          }
        }

        return (
          <div key={idx} style={{ margin: '10px 0', border: '1px solid #0284c7', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#020617', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1e293b', padding: '8px 10px' }}>
              <span style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: '11px' }}>📄 index.html</span>
              <button
                onClick={() => handleApplyCode(code)}
                style={{ backgroundColor: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                ⚡ Run & Apply
              </button>
            </div>
            <pre style={{ margin: 0, padding: '10px', fontSize: '11px', color: '#e2e8f0', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'monospace', maxHeight: '200px', overflowY: 'auto' }}>
              <code>{code}</code>
            </pre>
          </div>
        );
      });
    }

    // Fallback: If AI wrote raw HTML without backticks
    return (
      <div style={{ width: '100%' }}>
        <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</div>
        <button
          onClick={() => handleApplyCode(text)}
          style={{ marginTop: '8px', backgroundColor: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 12px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', width: '100%' }}
        >
          ⚡ Run & Apply Code to Preview
        </button>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: '#0f172a', color: '#f8fafc', fontFamily: 'sans-serif', flexDirection: 'column', overflow: 'hidden' }}>
      
      {/* Mobile Top Header */}
      <header style={{ height: '48px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', backgroundColor: '#090d16' }}>
        <h1 style={{ fontSize: '14px', fontWeight: 'bold', margin: 0, color: '#38bdf8' }}>
          AETHER CODE <span style={{ fontSize: '9px', color: '#64748b', fontWeight: 'normal' }}>v0.5</span>
        </h1>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', backgroundColor: '#1e293b', padding: '2px', borderRadius: '6px', border: '1px solid #334155' }}>
          {['chat', 'code', 'preview'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '4px 8px',
                fontSize: '11px',
                fontWeight: 'bold',
                textTransform: 'capitalize',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: activeTab === tab ? '#0284c7' : 'transparent',
                color: activeTab === tab ? '#ffffff' : '#94a3b8'
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {/* Main Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
        
        {/* CHAT TAB */}
        {activeTab === 'chat' && (
          <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#090d16', width: '100%' }}>
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {messages.map((msg, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', width: '100%' }}>
                  <div style={{
                    maxWidth: '100%',
                    width: msg.role === 'assistant' ? '100%' : 'auto',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    lineHeight: '1.4',
                    boxSizing: 'border-box',
                    backgroundColor: msg.role === 'user' ? '#0284c7' : '#1e293b',
                    color: msg.role === 'user' ? '#ffffff' : '#f8fafc',
                    border: msg.role === 'assistant' ? '1px solid #334155' : 'none'
                  }}>
                    {renderMessageContent(msg)}
                  </div>
                </div>
              ))}

              {loading && (
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div style={{ padding: '8px 12px', borderRadius: '8px', fontSize: '12px', backgroundColor: '#1e293b', color: '#94a3b8', fontStyle: 'italic' }}>
                    AETHER CODE is thinking...
                  </div>
                </div>
              )}
            </div>

            <footer style={{ padding: '10px', borderTop: '1px solid #1e293b', backgroundColor: '#020617', display: 'flex', gap: '6px' }}>
              <input
                type="text"
                value={input}
                disabled={loading}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={loading ? "Generating..." : "Chat or ask: 'Build a calculator'..."}
                style={{ flex: 1, backgroundColor: '#0f172a', color: '#ffffff', border: '1px solid #334155', borderRadius: '6px', padding: '8px 10px', fontSize: '12px', outline: 'none' }}
              />
              <button
                onClick={handleSend}
                disabled={loading}
                style={{ backgroundColor: loading ? '#475569' : '#0284c7', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 12px', fontWeight: 'bold', fontSize: '12px', cursor: loading ? 'not-allowed' : 'pointer' }}
              >
                Send
              </button>
            </footer>
          </main>
        )}

        {/* CODE TAB */}
        {activeTab === 'code' && (
          <section style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a', width: '100%' }}>
            <div style={{ height: '32px', backgroundColor: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: '11px', color: '#38bdf8', fontWeight: 'bold' }}>
              📝 Workspace File: index.html
            </div>
            <textarea
              value={activeFile.content}
              onChange={(e) => handleContentChange(e.target.value)}
              style={{
                flex: 1,
                backgroundColor: '#0f172a',
                color: '#e2e8f0',
                border: 'none',
                padding: '12px',
                fontFamily: 'monospace',
                fontSize: '12px',
                lineHeight: '1.5',
                resize: 'none',
                outline: 'none',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}
            />
          </section>
        )}

        {/* PREVIEW TAB */}
        {activeTab === 'preview' && (
          <section style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#ffffff', width: '100%', height: '100%' }}>
            <iframe
              title="AETHER CODE Sandbox"
              srcDoc={activeFile.content}
              style={{ flex: 1, width: '100%', height: '100%', border: 'none' }}
              sandbox="allow-scripts allow-modals"
            />
          </section>
        )}

      </div>
    </div>
  );
  }
          
