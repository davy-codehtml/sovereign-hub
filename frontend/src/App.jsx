import React, { useState, useEffect } from 'react';

const COLORS = {
  black: '#000000',
  red: '#dc2626',
  green: '#16a34a',
  yellow: '#facc15',
  bgPanel: '#111111',
  textMain: '#ffffff'
};

export default function App() {
  // Authentication & Profile states
  const [passcode, setPasscode] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [requestAdmin, setRequestAdmin] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('hub_user_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('hub_secure_session') === 'active';
  });

  const [error, setError] = useState('');

  // Navigation & Content States
  const [contentItems, setContentItems] = useState([]);
  const [shortsFeed, setShortsFeed] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('media'); // 'media', 'lms', 'shorts', 'stream', 'chat', 'admin'
  const [activeVideo, setActiveVideo] = useState(null);

  // Streaming State Simulation
  const [isLive, setIsLive] = useState(false);
  const [streamViewerCount, setStreamViewerCount] = useState(0);

  // Admin Form State
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('video');
  const [newDetail, setNewDetail] = useState('');
  const [newCat, setNewCat] = useState('media');

  // Load Content, Shorts, and Messages
  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);

      // Standard modules
      fetch('http://localhost:5000/api/content')
        .then(res => res.json())
        .then(json => { if (json.success) setContentItems(json.data); })
        .catch(err => console.error(err));

      // TikTok shorts
      fetch('http://localhost:5000/api/shorts')
        .then(res => res.json())
        .then(json => { if (json.success) setShortsFeed(json.data); })
        .catch(err => console.error(err));

      // Global community chat
      fetch('http://localhost:5000/api/chat')
        .then(res => res.json())
        .then(json => { if (json.success) setChatMessages(json.messages); setLoading(false); })
        .catch(err => { console.error(err); setLoading(false); });
    }
  }, [isAuthenticated]);

  // Handle Likes for Shorts
  const handleLikeShort = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/shorts/${id}/like`, { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        setShortsFeed(prev => prev.map(item => item.id === id ? { ...item, likes: data.likes } : item));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Streaming Broadcast (Admin Only feature simulation)
  const toggleLiveBroadcast = () => {
    const nextState = !isLive;
    setIsLive(nextState);
    setStreamViewerCount(nextState ? Math.floor(Math.random() * 250) + 50 : 0);
  };

  // Login Management
  const handleBypassRequest = async (e) => {
    e.preventDefault();
    setError('');
    if (!usernameInput.trim()) return setError('Please choose a display name.');

    try {
      const response = await fetch('http://localhost:5000/api/verify-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode, chosenUsername: usernameInput.trim(), makeAdmin: requestAdmin })
      });
      const data = await response.json();

      if (data && data.success) {
        localStorage.setItem('hub_secure_session', 'active');
        localStorage.setItem('hub_user_profile', JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
      } else {
        setError(data.error || 'Invalid passcode configuration.');
      }
    } catch (err) {
      setError('Network link unavailable. Check backend server configuration.');
    }
  };

  // Standard Chat Submission
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: currentUser?.username, role: currentUser?.role, text: newMessageText.trim() })
      });
      const data = await response.json();
      if (data.success) {
        setChatMessages(data.messages);
        setNewMessageText('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminBroadcast = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDetail.trim()) return alert('Complete all fields.');

    try {
      const response = await fetch('http://localhost:5000/api/content/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim(), type: newType, detail: newDetail.trim(), category: newCat, userRole: currentUser?.role })
      });
      const data = await response.json();
      if (data.success) {
        setContentItems(data.data);
        alert('Module safely committed to secure network!');
        setNewTitle('');
        setNewDetail('');
        setActiveTab(newCat);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTeardownLock = () => {
    localStorage.removeItem('hub_secure_session');
    localStorage.removeItem('hub_user_profile');
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const btnReset = { border: 'none', cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'sans-serif', fontWeight: 'bold' };

  if (isAuthenticated) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: COLORS.black, color: COLORS.textMain, fontFamily: 'sans-serif', position: 'relative' }}>

        {/* Expanded Navigation Sidebar */}
        <aside style={{ width: '280px', backgroundColor: COLORS.bgPanel, padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', borderRight: `3px solid ${COLORS.red}`, position: 'sticky', top: 0, height: '100vh', boxSizing: 'border-box' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '900', textAlign: 'center', color: COLORS.yellow, marginBottom: '1rem', letterSpacing: '2px', borderBottom: `2px solid ${COLORS.green}`, paddingBottom: '0.75rem' }}>
            SOVEREIGN HUB
          </h2>

          <div style={{ backgroundColor: '#1a1a1a', padding: '0.75rem', borderRadius: '0.35rem', border: `1px solid ${COLORS.yellow}`, marginBottom: '1.5rem', textAlign: 'center' }}>
            <p style={{ fontWeight: 'bold', fontSize: '1rem', color: COLORS.textMain, margin: 0 }}>@{currentUser?.username}</p>
            <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem', borderRadius: '0.25rem', backgroundColor: currentUser?.role === 'admin' ? COLORS.red : COLORS.green, color: '#fff', fontWeight: 'bold', display: 'inline-block', marginTop: '0.25rem' }}>
              🛡️ {currentUser?.role?.toUpperCase()} STATUS
            </span>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1 }}>
            <button onClick={() => setActiveTab('media')} style={{ ...btnReset, padding: '0.75rem 1rem', textAlign: 'left', borderRadius: '0.25rem', backgroundColor: activeTab === 'media' ? COLORS.green : 'transparent', color: activeTab === 'media' ? COLORS.black : COLORS.yellow, borderLeft: activeTab === 'media' ? 'none' : `4px solid ${COLORS.red}` }}>
              📺 Media Stream
            </button>

            <button onClick={() => setActiveTab('lms')} style={{ ...btnReset, padding: '0.75rem 1rem', textAlign: 'left', borderRadius: '0.25rem', backgroundColor: activeTab === 'lms' ? COLORS.green : 'transparent', color: activeTab === 'lms' ? COLORS.black : COLORS.yellow, borderLeft: activeTab === 'lms' ? 'none' : `4px solid ${COLORS.yellow}` }}>
              📚 LMS Portal
            </button>

            {/* NEW TIKTOK SHORTS BUTTON */}
            <button onClick={() => setActiveTab('shorts')} style={{ ...btnReset, padding: '0.75rem 1rem', textAlign: 'left', borderRadius: '0.25rem', backgroundColor: activeTab === 'shorts' ? COLORS.yellow : 'transparent', color: activeTab === 'shorts' ? COLORS.black : COLORS.yellow, borderLeft: activeTab === 'shorts' ? 'none' : `4px solid ${COLORS.textMain}` }}>
              🔥 HubShorts Feed
            </button>

            {/* NEW LIVE STREAM VIEWING DECK BUTTON */}
            <button onClick={() => setActiveTab('stream')} style={{ ...btnReset, padding: '0.75rem 1rem', textAlign: 'left', borderRadius: '0.25rem', backgroundColor: activeTab === 'stream' ? COLORS.red : 'transparent', color: activeTab === 'stream' ? '#fff' : COLORS.yellow, borderLeft: activeTab === 'stream' ? 'none' : `4px solid ${COLORS.green}` }}>
              🔴 Secure Live Stream
            </button>

            <button onClick={() => setActiveTab('chat')} style={{ ...btnReset, padding: '0.75rem 1rem', textAlign: 'left', borderRadius: '0.25rem', backgroundColor: activeTab === 'chat' ? COLORS.green : 'transparent', color: activeTab === 'chat' ? COLORS.black : COLORS.yellow, borderLeft: activeTab === 'chat' ? 'none' : `4px solid ${COLORS.green}` }}>
              💬 Chat Space
            </button>

            {currentUser?.role === 'admin' && (
              <button onClick={() => setActiveTab('admin')} style={{ ...btnReset, padding: '0.75rem 1rem', textAlign: 'left', borderRadius: '0.25rem', backgroundColor: activeTab === 'admin' ? COLORS.red : '#1e1b4b', color: '#ffffff', border: `1px dashed ${COLORS.yellow}`, marginTop: '1rem' }}>
                🛡️ Admin Control Panel
              </button>
            )}
          </nav>

          <div style={{ marginTop: 'auto', textAlign: 'center', borderTop: `1px solid ${COLORS.red}`, paddingTop: '1rem' }}>
            <button onClick={handleTeardownLock} style={{ ...btnReset, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', backgroundColor: COLORS.red, color: '#ffffff', fontSize: '0.9rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '1px', padding: '0.75rem 1.25rem', borderRadius: '0.35rem' }}>
              🔒 LOCK PERIMETER
            </button>
          </div>
        </aside>

        {/* Core Workspace Frame */}
        <main style={{ flex: 1, padding: '2.5rem', backgroundColor: COLORS.black, boxSizing: 'border-box', overflowY: 'auto', height: '100vh' }}>

          {/* STANDARD MEDIA FEED AND LMS SUB-SYSTEM VIEWS */}
          {(activeTab === 'media' || activeTab === 'lms') && (
            <>
              <header style={{ borderBottom: `3px solid ${COLORS.yellow}`, paddingBottom: '1rem', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '900', color: COLORS.red, letterSpacing: '1px' }}>
                  {activeTab === 'media' ? '✊ Independent Media Feed' : '🎓 LMS Learning Space'}
                </h1>
              </header>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
                {contentItems.filter(item => item.category === activeTab).map(item => (
                  <div key={item.id} style={{ backgroundColor: COLORS.bgPanel, border: `2px solid ${COLORS.green}`, borderRadius: '0.5rem', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', backgroundColor: COLORS.red, padding: '0.35rem 0.6rem', borderRadius: '0.25rem', color: '#ffffff', fontWeight: 'bold' }}>{item.type.toUpperCase()}</span>
                      <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginTop: '1rem', color: COLORS.textMain }}>{item.title}</h3>
                      <p style={{ color: COLORS.yellow, fontSize: '0.9rem' }}>{item.type === 'video' ? `⏱ ${item.duration}` : `💾 ${item.size}`}</p>
                    </div>
                    <button onClick={() => setActiveVideo(item)} style={{ ...btnReset, marginTop: '1.75rem', padding: '0.75rem', backgroundColor: COLORS.yellow, color: COLORS.black, borderRadius: '0.25rem' }}>ACCESS MODULE</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* NEW TIKTOK FEATURE: HUB SHORTS VERTICAL STREAM FEED */}
          {activeTab === 'shorts' && (
            <div style={{ maxWidth: '420px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem', alignItems: 'center' }}>
              <h2 style={{ color: COLORS.yellow, textAlign: 'center', width: '100%', margin: 0, borderBottom: `2px solid ${COLORS.red}`, paddingBottom: '0.5rem' }}>🔥 HubShorts</h2>
              {shortsFeed.map(short => (
                <div key={short.id} style={{ width: '100%', height: '620px', backgroundColor: COLORS.bgPanel, borderRadius: '1rem', border: `2px solid ${COLORS.green}`, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '1.5rem', boxSizing: 'border-box' }}>

                  {/* Vertical Video Element Simulation Graphic */}
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', backgroundColor: '#070707' }}>
                    <span style={{ fontSize: '4rem' }}>📱</span>
                    <p style={{ color: '#444', fontWeight: 'bold', fontSize: '0.8rem' }}>[ Local Encrypted Short Loop Asset ]</p>
                  </div>

                  {/* TikTok Floating Right Side Action Button Column Bar */}
                  <div style={{ position: 'absolute', right: '1rem', bottom: '6rem', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'center' }}>
                    <button onClick={() => handleLikeShort(short.id)} style={{ ...btnReset, background: 'rgba(0,0,0,0.6)', width: '50px', height: '50px', borderRadius: '50%', color: COLORS.red, fontSize: '1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `1px solid ${COLORS.yellow}` }}>❤️</button>
                    <span style={{ fontSize: '0.85rem', color: COLORS.yellow, fontWeight: 'bold' }}>{short.likes}</span>

                    <button style={{ ...btnReset, background: 'rgba(0,0,0,0.6)', width: '50px', height: '50px', borderRadius: '50%', color: COLORS.green, fontSize: '1.4rem', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `1px solid ${COLORS.green}` }}>💬</button>
                    <span style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 'bold' }}>{short.comments}</span>

                    <button style={{ ...btnReset, background: 'rgba(0,0,0,0.6)', width: '50px', height: '50px', borderRadius: '50%', color: COLORS.yellow, fontSize: '1.3rem', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `1px solid #444` }}>👁️</button>
                    <span style={{ fontSize: '0.75rem', color: '#aaa' }}>{short.views}</span>
                  </div>

                  {/* Text Description Bottom Overlay panel overlay */}
                  <div style={{ position: 'relative', zIndex: 5, background: 'linear-gradient(transparent, rgba(0,0,0,0.9))', padding: '1rem 0.5rem 0 0.5rem', width: '80%' }}>
                    <h4 style={{ color: COLORS.green, margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>@{short.creator}</h4>
                    <p style={{ color: '#ffffff', margin: 0, fontSize: '0.95rem', lineHeight: '1.4' }}>{short.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* NEW SECURE INTERACTIVE LIVE STREAMING INTERFACE VIEWPORT */}
          {activeTab === 'stream' && (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', height: '80vh' }}>

              {/* Left Column: Live Streaming Video Screen Area */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ flex: 1, backgroundColor: '#000', border: `3px solid ${isLive ? COLORS.red : '#333'}`, borderRadius: '0.5rem', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>

                  {/* Status Badges floating inside video */}
                  <div style={{ position: 'absolute', top: '1rem', left: '1rem', display: 'flex', gap: '0.5rem', zIndex: 10 }}>
                    <span style={{ backgroundColor: isLive ? COLORS.red : '#555', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: '0.25rem', fontWeight: 'bold', fontSize: '0.8rem' }}>
                      {isLive ? '🔴 LIVE STREAM ONLINE' : '⚫ STREAM OFFLINE'}
                    </span>
                    {isLive && <span style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: COLORS.yellow, padding: '0.4rem 0.8rem', borderRadius: '0.25rem', fontSize: '0.8rem', fontWeight: 'bold' }}>👥 {streamViewerCount} watching</span>}
                  </div>

                  <span style={{ fontSize: '5rem' }}>{isLive ? '📡' : '💤'}</span>
                  <p style={{ color: isLive ? COLORS.yellow : '#666', fontWeight: 'bold', marginTop: '1rem', textAlign: 'center', padding: '0 1rem' }}>
                    {isLive ? 'Secure Real-time Educational Video Traffic broadcasting to continent...' : 'No current broadcast active from authorized node administrators.'}
                  </p>

                  {/* ADMIN ONLY BROADCAST TOGGLE BUTTON SWITCH PANEL */}
                  {currentUser?.role === 'admin' && (
                    <button onClick={toggleLiveBroadcast} style={{ ...btnReset, position: 'absolute', bottom: '1.5rem', backgroundColor: isLive ? '#333' : COLORS.red, color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '0.25rem', fontSize: '1rem', border: `1px solid ${COLORS.yellow}` }}>
                      {isLive ? '⛔ TERMINATE BROADCAST INFRASTRUCTURE' : '🎙️ INITIALIZE CONTINENTAL STREAM'}
                    </button>
                  )}
                </div>
                <h2 style={{ margin: 0, color: COLORS.textMain }}>Sovereign Classroom Main Channel</h2>
              </div>

              {/* Right Column: Embedded Real-time Streaming Chat Panel */}
              <div style={{ backgroundColor: COLORS.bgPanel, borderRadius: '0.5rem', border: `1px solid ${COLORS.red}`, display: 'flex', flexDirection: 'column', padding: '1.2rem', boxSizing: 'border-box' }}>
                <h4 style={{ color: COLORS.red, margin: '0 0 1rem 0', borderBottom: '1px solid #333', paddingBottom: '0.5rem' }}>⚡ Stream Live Chat</h4>
                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', minHeight: '200px' }}>
                  {chatMessages.slice(-6).map(msg => (
                    <div key={msg.id} style={{ fontSize: '0.85rem', backgroundColor: '#151515', padding: '0.5rem', borderRadius: '0.25rem' }}>
                      <span style={{ fontWeight: 'bold', color: COLORS.yellow }}>@{msg.username}: </span>
                      <span style={{ color: '#fff' }}>{msg.text}</span>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <input type="text" value={newMessageText} onChange={(e) => setNewMessageText(e.target.value)} placeholder="Say something live..." style={{ flex: 1, backgroundColor: '#000', border: `1px solid ${COLORS.yellow}`, color: '#fff', padding: '0.5rem', borderRadius: '0.25rem', fontSize: '0.85rem' }} />
                  <button type="submit" style={{ ...btnReset, backgroundColor: COLORS.green, padding: '0 0.75rem', borderRadius: '0.25rem', fontSize: '0.85rem' }}>SEND</button>
                </form>
              </div>
            </div>
          )}

          {/* TRADITIONAL COMMUNICATION TEXT CHAT ROOM */}
          {activeTab === 'chat' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <header style={{ borderBottom: `3px solid ${COLORS.green}`, paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '900', color: COLORS.yellow }}>💬 Live Community Chat Deck</h1>
              </header>
              <div style={{ flex: 1, backgroundColor: COLORS.bgPanel, border: `1px solid ${COLORS.green}`, borderRadius: '0.5rem', padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '350px' }}>
                {chatMessages.map(msg => (
                  <div key={msg.id}>
                    <span style={{ fontWeight: 'bold', color: msg.role === 'admin' ? COLORS.red : COLORS.yellow }}>@{msg.username}</span>
                    <p style={{ color: COLORS.textMain, margin: '0.25rem 0 0 0' }}>{msg.text}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <input type="text" value={newMessageText} onChange={(e) => setNewMessageText(e.target.value)} placeholder="Type secure message..." style={{ flex: 1, backgroundColor: '#1a1a1a', border: `2px solid ${COLORS.yellow}`, color: '#fff', padding: '1rem', borderRadius: '0.35rem' }} />
                <button type="submit" style={{ ...btnReset, backgroundColor: COLORS.green, padding: '0 2rem', borderRadius: '0.35rem' }}>SEND</button>
              </form>
            </div>
          )}

          {/* ADMIN CONTENT BROADCAST INTERFACE PLATFORM ENTRY */}
          {activeTab === 'admin' && currentUser?.role === 'admin' && (
            <div style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: COLORS.bgPanel, border: `3px dashed ${COLORS.red}`, padding: '2.5rem', borderRadius: '0.5rem' }}>
              <h2 style={{ color: COLORS.yellow, marginBottom: '1rem' }}>🛡️ Educator Broadcast Interface</h2>
              <form onSubmit={handleAdminBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#fff' }}>Target Pipeline Stream</label>
                  <select value={newCat} onChange={(e) => setNewCat(e.target.value)} style={{ width: '100%', padding: '0.75rem', backgroundColor: '#222', color: '#fff', border: '1px solid #444' }}>
                    <option value="media">✊ Independent Media Feed</option>
                    <option value="lms">🎓 LMS Learning Space</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#fff' }}>Resource Title</label>
                  <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g., Economics Manifesto" style={{ width: '100%', padding: '0.75rem', backgroundColor: '#222', color: '#fff', border: '1px solid #444' }} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#fff' }}>Type</label>
                    <select value={newType} onChange={(e) => setNewType(e.target.value)} style={{ width: '100%', padding: '0.75rem', backgroundColor: '#222', color: '#fff', border: '1px solid #444' }}>
                      <option value="video">🎞️ Video File</option>
                      <option value="document">📄 Text PDF</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#fff' }}>Asset Metrics</label>
                    <input type="text" value={newDetail} onChange={(e) => setNewDetail(e.target.value)} placeholder="e.g., 24 mins or 4 MB" style={{ width: '100%', padding: '0.75rem', backgroundColor: '#222', color: '#fff', border: '1px solid #444' }} />
                  </div>
                </div>
                <button type="submit" style={{ ...btnReset, backgroundColor: COLORS.red, color: '#fff', padding: '1rem', borderRadius: '0.25rem' }}>BROADCAST TO SYSTEM</button>
              </form>
            </div>
          )}
        </main>
      </div>
    );
  }

  // SOCIAL ACCOUNT REGISTRATION ENTRY LOGIN GATEWAY (DEFAULT PAGE)
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ backgroundColor: '#ffffff', padding: '2.5rem', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', maxWidth: '450px', width: '100%' }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold', textAlign: 'center', margin: '0 0 0.25rem 0' }}>Sovereign Perimeter</h2>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '2rem', textAlign: 'center' }}>Social Mesh & Streaming Gateway Node</p>

        {error && <p style={{ color: '#dc2626', fontSize: '0.875rem', marginBottom: '1.25rem', backgroundColor: '#fee2e2', padding: '0.5rem', borderRadius: '0.25rem' }}>⚠️ {error}</p>}

        <form onSubmit={handleBypassRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>Mesh Network Username</label>
            <input type="text" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '0.375rem' }} placeholder="e.g., Sankara_Node" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>Secure Passcode Key</label>
            <input type="password" value={passcode} onChange={(e) => setPasscode(e.target.value)} style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '0.375rem' }} placeholder="••••••••" />
          </div>
          <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <input type="checkbox" id="adminCheck" checked={requestAdmin} onChange={(e) => setRequestAdmin(e.target.checked)} style={{ width: '1.1rem', height: '1.1rem' }} />
            <label htmlFor="adminCheck" style={{ fontSize: '0.85rem', color: '#334155', fontWeight: '500' }}>Request Educator/Admin Privileges</label>
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.8rem', backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '0.375rem', fontWeight: 'bold' }}>Verify & Enter Hub</button>
        </form>
      </div>
    </div>
  );
}