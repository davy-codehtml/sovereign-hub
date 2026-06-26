import React, { useState, useEffect } from 'react';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('media');
  const [contentItems, setContentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for tracking the actively selected module for playback
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/content')
      .then((res) => {
        if (!res.ok) throw new Error('Network response failed');
        return res.json();
      })
      .then((json) => {
        if (json.success) setContentItems(json.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('Failed to sync with local secure node.');
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#000000', color: '#ffffff', fontFamily: 'sans-serif', position: 'relative' }}>

      {/* Sidebar Navigation */}
      <aside style={{ width: '260px', backgroundColor: '#111111', padding: '2rem 1.5rem', borderRight: '3px solid #dc2626' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '900', marginBottom: '2rem', letterSpacing: '2px', color: '#facc15', textAlign: 'center', borderBottom: '2px solid #22c55e', paddingBottom: '0.75rem' }}>
          SOVEREIGN HUB
        </h2>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            onClick={() => setActiveTab('media')}
            style={{
              padding: '0.75rem 1rem', textAlign: 'left', borderRadius: '0.25rem', border: 'none', cursor: 'pointer',
              backgroundColor: activeTab === 'media' ? '#22c55e' : 'transparent',
              color: activeTab === 'media' ? '#000000' : '#facc15',
              fontWeight: 'bold', fontSize: '1rem', transition: 'all 0.2s',
              borderLeft: activeTab === 'media' ? 'none' : '4px solid #dc2626'
            }}>
            📺 Media Stream
          </button>

          <button
            onClick={() => setActiveTab('lms')}
            style={{
              padding: '0.75rem 1rem', textAlign: 'left', borderRadius: '0.25rem', border: 'none', cursor: 'pointer',
              backgroundColor: activeTab === 'lms' ? '#22c55e' : 'transparent',
              color: activeTab === 'lms' ? '#000000' : '#facc15',
              fontWeight: 'bold', fontSize: '1rem', transition: 'all 0.2s',
              borderLeft: activeTab === 'lms' ? 'none' : '4px solid #facc15'
            }}>
            📚 LMS Portal
          </button>
        </nav>
      </aside>

      {/* Main Content Space */}
      <main style={{ flex: 1, padding: '2.5rem', backgroundColor: '#000000' }}>
        <header style={{ borderBottom: '3px solid #facc15', paddingBottom: '1rem', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: '900', color: '#dc2626', letterSpacing: '1px' }}>
            {activeTab === 'media' ? '✊ Independent Media Feed' : '🎓 LMS Learning Space'}
          </h1>
          <p style={{ color: '#facc15', marginTop: '0.5rem', fontWeight: '500' }}>
            Secure regional node platform serving verified African communications traffic.
          </p>
        </header>

        {loading && <p style={{ color: '#facc15', fontWeight: 'bold' }}>⚡ Syncing database nodes...</p>}
        {error && <p style={{ color: '#dc2626', fontWeight: 'bold' }}>⚠️ {error}</p>}

        {/* Content Grid */}
        {!loading && !error && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
            {contentItems
              .filter(item => item.category.toLowerCase() === activeTab.toLowerCase())
              .map(item => (
                <div key={item.id} style={{ backgroundColor: '#111111', border: '2px solid #22c55e', borderRadius: '0.5rem', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', backgroundColor: '#dc2626', padding: '0.35rem 0.6rem', borderRadius: '0.25rem', color: '#ffffff', fontWeight: 'bold', letterSpacing: '1px', display: 'inline-block' }}>
                      {item.type.toUpperCase()}
                    </span>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginTop: '1rem', marginBottom: '0.5rem', color: '#ffffff' }}>
                      {item.title}
                    </h3>
                    <p style={{ color: '#facc15', fontSize: '0.9rem', fontWeight: '500' }}>
                      item.type === 'video' ? ⏱️ Duration: ${item.duration} : 💾 Size: ${item.size}
                    </p>
                  </div>

                  {/* Click event changes active video context */}
                  <button
                    onClick={() => setActiveVideo(item)}
                    style={{ marginTop: '1.5rem', padding: '0.75rem', borderRadius: '0.25rem', border: 'none', backgroundColor: '#facc15', color: '#000000', fontWeight: '900', fontSize: '1rem', cursor: 'pointer', width: '100%', letterSpacing: '1px' }}>
                    ACCESS MODULE
                  </button>
                </div>
              ))}
          </div>
        )}
      </main>

      {/* SOVEREIGN MEDIA STREAMING OVERLAY (MODAL) */}
      {activeVideo && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#111111', width: '90%', maxWidth: '750px', borderRadius: '0.5rem', border: '3px solid #dc2626', padding: '2rem', position: 'relative' }}>

            {/* Close Button */}
            <button
              onClick={() => setActiveVideo(null)}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: '#dc2626', fontSize: '1.5rem', fontWeight: 'bold', cursor: 'pointer' }}>
              ✕ Close
            </button>

            <span style={{ fontSize: '0.75rem', backgroundColor: '#22c55e', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', color: '#000000', fontWeight: 'bold' }}>
              SECURE SOURCE // {activeVideo.type.toUpperCase()}
            </span>
            <h2 style={{ color: '#ffffff', margin: '1rem 0 1.5rem 0', fontSize: '1.5rem', fontWeight: 'bold' }}>{activeVideo.title}</h2>

            {/* Conditional Player Component based on Document vs Video */}
            {activeVideo.type === 'video' ? (
              <div style={{ backgroundColor: '#000', width: '100%', aspectRatio: '16/9', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', border: '2px solid #facc15', borderRadius: '0.25rem' }}>
                <span style={{ fontSize: '3rem' }}>▶️</span>
                <p style={{ color: '#facc15', marginTop: '1rem', fontWeight: 'bold' }}>Streaming regional media node link directly on port 5000...</p>
                {/* Real HTML5 Player integration when files are loaded: 
                    <video src={http://localhost:5000/api/stream/${activeVideo.id}} controls autoPlay style={{ width: '100%', height: '100%' }} /> 
                */}
              </div>
            ) : (
              <div style={{ backgroundColor: '#222', width: '100%', padding: '3rem 1rem', textAlign: 'center', border: '2px solid #22c55e', borderRadius: '0.25rem' }}>
                <span style={{ fontSize: '3rem' }}>📄</span>
                <p style={{ color: '#22c55e', marginTop: '1rem', fontWeight: 'bold' }}>Sovereign Document Vault Access Granted</p>
                <button style={{ marginTop: '1rem', padding: '0.5rem 1.5rem', backgroundColor: '#dc2626', color: '#fff', border: 'none', fontWeight: 'bold', borderRadius: '0.25rem', cursor: 'pointer' }}>
                  Download Component ({activeVideo.size})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}