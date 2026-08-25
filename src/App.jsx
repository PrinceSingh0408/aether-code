import React, { useState } from 'react';

export default function App() {
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: 'Welcome to AETHER CODE v0.5! Ask me to build any app or web UI, and I will generate the code with a 1-tap Run & Apply button for you.' 
    }
  ]);
  const [input, setInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'code' | 'preview'
  const [loading, setLoading] = useState(false);

  // Workspace Files State
  const [files, setFiles] = useState([
    { 
      name: 'index.html', 
      content: `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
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
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      width: 100%;
      max-width: 320px;
    }
    button {
      background: #0284c7;
      color: white;
      border: none;
      padding: 12px 20px;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
      margin-top: 12px;
      width: 100%;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>🚀 Mobile Ready</h2>
    <p>AETHER CODE is running your code in full screen sandbox mode.</p>
    <button onclick="alert('Working smoothly!')">Test Output</button>
  </div>
</body>
</html>` 
    }
  ]);

  const [activeFileName, setActiveFileName] = useState('index.html');
  const [newFileName, setNewFileName] = useState('');

  const activeFile = files.find(f => f.name === activeFileName) || files[0];

  const handleContentChange = (newContent) => {
    setFiles(prev => prev.map(f => f.name === activeFileName ? { ...f, content: newContent } : f));
  };

  const handleCreateFile = () => {
    if (!newFileName.trim()) return;
    const cleanName = newFileName.trim();
    if (files.some(f => f.name === cleanName)) {
      alert('File exists!');
      return;
    }
    setFiles([...files, { name: cleanName, content: `<!-- ${cleanName} -->\n` }]);
    setActiveFileName(cleanName);
    setNewFileName('');
  };

  const handleDeleteFile = (fileName) => {
    if (files.length === 1) return alert('Keep at least 1 file.');
    const filtered = files.filter(f => f.name !== fileName);
    setFiles(filtered);
    if (activeFileName === fileName) setActiveFileName(filtered[0].name);
  };

  const handleApplyCode = (fileName, code) => {
    const targetFile = fileName || 'index.html';
    const fileExists = files.some(f => f.name === targetFile);
    if (fileExists) {
      setFiles(prev => prev.map(f => f.name === targetFile ? { ...f, content: code } : f));
    } else {
      setFiles(prev => [...prev, { name: targetFile, content: code }]);
    }
    setActiveFileName(targetFile);
    setActiveTab('preview');
  };

  const getCombinedCodeForPreview = () => {
    const htmlFile = files.find(f => f.name.endsWith('.html')) || files[0];
    const cssFiles = files.filter(f => f.name.endsWith('.css')).map(f => `<style>${f.content}</style>`).join('\n');
    const jsFiles = files.filter(f => f.name.endsWith('.js')).map(f => `<script>${f.content}</script>`).join('\n');

    if (htmlFile && htmlFile.name.endsWith('.html')) {
      let doc = htmlFile.content;
      if (cssFiles) doc = doc.replace('</head>', `${cssFiles}\n</head>`);
      if (jsFiles) doc = doc.replace('</body>', `${jsFiles}\n</body>`);
      return doc;
    }

    return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0">${cssFiles}</head><body>${htmlFile ? htmlFile.content : ''}${jsFiles}</body></html>`;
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

      const workspaceContext = files.map(f => `--- FILE: ${f.name} ---\n${f.content}`).join('\n\n');

      const systemPrompt = `You are AETHER CODE, an expert mobile web developer. 
Current Workspace Files:
${workspaceContext}

CRITICAL: When outputting full HTML/CSS code for index.html, always tag the code block as file:index.html like this:
\`\`\`file:index.html
<!DOCTYPE html>
...
\`\`\`
Make sure code is completely standalone and mobile responsive!`;

      const contents = [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: "Understood. I will tag all code blocks as file:index.html." }] },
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

  // Flexible parser for standard code blocks OR file: tagged blocks
  const renderMessageContent = (content) => {
    const codeBlockRegex = /```(?:file:([^\n]+)|([a-zA-Z0-9]+))?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', text: content.substring(lastIndex, match.index) });
      }
      
      const fileName = match[1] ? match[1].trim() : (match[2] === 'html' ? 'index.html' : 'index.html');
      const code = match[3].trim();

      parts.push({ type: 'code', fileName, code });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) parts.push({ type: 'text', text: content.substring(lastIndex) });
    if (parts.length === 0) return <div>{content}</div>;

    return parts.map((part, idx) => {
      if (part.type === 'text') return <span key={idx}>{part.text}</span>;
      return (
        <div key={idx} style={{ margin: '8px 0', border: '1px solid #0284c7', borderRadius: '6px', overflow: 'hidden', backgroundColor: '#090d16' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1e293b', padding: '6px 10px', fontSize: '12px' }}>
            <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>📄 {part.fileName}</span>
            <button
              onClick={() => handleApplyCode(part.fileName, part.code)}
              style={{ backgroundColor: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '4px 10px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              ⚡ Run & Apply
            </button>
          </div>
          <pre style={{ margin: 0, padding: '10px', fontSize: '11px', color: '#e2e8f0', overflowX: 'auto', fontFamily: 'monospace' }}>
            <code>{part.code}</code>
          </pre>
        </div>
      );
    });
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: '#0f172a', color: '#f8fafc', fontFamily: 'sans-serif', flexDirection: 'column', overflow: 'hidden' }}>
      
      {/* Top Header */}
      <header style={{ height: '48px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', backgroundColor: '#090d16' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}>
            ☰
          </button>
          <h1 style={{ fontSize: '14px', fontWeight: 'bold', margin: 0, color: '#38bdf8' }}>
            AETHER CODE <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 'normal' }}>v0.5</span>
          </h1>
        </div>

        {/* Mobile View Switcher */}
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

      {/* Main Container */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
        
        {/* Sidebar overlay */}
        {sidebarOpen && (
          <aside style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '220px', backgroundColor: '#020617', borderRight: '1px solid #1e293b', padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px', zIndex: 50 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '11px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', margin: 0 }}>Files ({files.length})</h2>
              <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {files.map((file) => (
                <div
                  key={file.name}
                  onClick={() => { setActiveFileName(file.name); setActiveTab('code'); setSidebarOpen(false); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'space-between',
                    padding: '6px 10px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    backgroundColor: activeFileName === file.name ? '#1e293b' : 'transparent',
                    color: activeFileName === file.name ? '#38bdf8' : '#94a3b8'
                  }}
                >
                  <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>📄 {file.name}</span>
                  <button onClick={(e) => { e.stopPropagation(); handleDeleteFile(file.name); }} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', fontSize: '12px' }}>✕</button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '4px' }}>
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="filename.html"
                style={{ flex: 1, backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '4px', padding: '6px', fontSize: '11px', color: '#ffffff', outline: 'none' }}
              />
              <button onClick={handleCreateFile} style={{ backgroundColor: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>+</button>
            </div>
          </aside>
        )}

        {/* TAB 1: CHAT */}
        {activeTab === 'chat' && (
          <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#090d16' }}>
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {messages.map((msg, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '90%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    lineHeight: '1.4',
                    whiteSpace: 'pre-wrap',
                    backgroundColor: msg.role === 'user' ? '#0284c7' : '#1e293b',
                    color: msg.role === 'user' ? '#ffffff' : '#f8fafc',
                    border: msg.role === 'assistant' ? '1px solid #334155' : 'none'
                  }}>
                    {renderMessageContent(msg.content)}
                  </div>
                </div>
              ))}

              {loading && (
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div style={{ padding: '8px 12px', borderRadius: '8px', fontSize: '12px', backgroundColor: '#1e293b', color: '#94a3b8', fontStyle: 'italic' }}>
                    AETHER CODE is generating...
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
                placeholder={loading ? "Waiting..." : "Ask AI to build a project..."}
                style={{ flex: 1, backgroundColor: '#0f172a', color: '#ffffff', border: '1px solid #334155', borderRadius: '6px', padding: '8px 10px', fontSize: '12px', outline: 'none' }}
              />
              <button
                onClick={handleSend}
                disabled={loading}
                style={{ backgroundColor: loading ? '#475569' : '#0284c7', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 14px', fontWeight: 'bold', fontSize: '12px', cursor: loading ? 'not-allowed' : 'pointer' }}
              >
                Send
              </button>
            </footer>
          </main>
        )}

        {/* TAB 2: CODE EDITOR */}
        {activeTab === 'code' && (
          <section style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a' }}>
            <div style={{ height: '32px', backgroundColor: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: '11px', color: '#38bdf8', fontWeight: 'bold' }}>
              📝 Editing: {activeFile.name}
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
                outline: 'none'
              }}
            />
          </section>
        )}

        {/* TAB 3: LIVE PREVIEW */}
        {activeTab === 'preview' && (
          <section style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#ffffff' }}>
            <iframe
              title="AETHER CODE Sandbox"
              srcDoc={getCombinedCodeForPreview()}
              style={{ flex: 1, width: '100%', height: '100%', border: 'none' }}
              sandbox="allow-scripts allow-modals"
            />
          </section>
        )}

      </div>
    </div>
  );
                                                                                                                                       }
                                           
