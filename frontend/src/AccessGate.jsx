import React, { useState } from 'react';

const AccessGate = ({ onAccessGranted }) => {
    const [passcode, setPasscode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Connects directly to your local Node.js server running on Port 5000
            const response = await fetch('http://localhost:5000/api/verify-access', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ passcode }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Pass the secure token up to App.jsx to unlock the dashboard
                onAccessGranted(data.token);
            } else {
                setError(data.message || 'Access Denied. Verification failed.');
            }
        } catch (err) {
            setError('Network error. Make sure your backend server is running on port 5000.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center font-sans p-4">
            <div className="w-full max-w-md bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-8 backdrop-blur-md shadow-2xl">

                {/* Header Setup */}
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-black tracking-tight text-neutral-100 uppercase">
                        Sovereign Perimeter
                    </h2>
                    <p className="text-xs font-semibold tracking-widest text-amber-500/90 uppercase mt-1">
                        Hardware Gate Node
                    </p>
                    <div className="w-12 h-1 bg-amber-500 mx-auto mt-4 rounded-full"></div>
                </div>

                {/* Dynamic Alerts Frame */}
                {error && (
                    <div className="mb-6 p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-xs font-medium text-red-400 text-center leading-relaxed">
                        {error}
                    </div>
                )}

                {/* Input Interactive Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">
                            Secure Passcode Node
                        </label>
                        <input
                            type="password"
                            value={passcode}
                            onChange={(e) => setPasscode(e.target.value)}
                            placeholder="••••••••••••"
                            disabled={loading}
                            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-100 placeholder-neutral-700 text-sm focus:outline-none focus:border-amber-500/50 transition-colors disabled:opacity-50"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-neutral-950 text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-amber-500/10 disabled:opacity-50"
                    >
                        {loading ? 'Verifying Coordinates...' : 'Request Perimeter Bypass'}
                    </button>
                </form>

                {/* Footing Notice */}
                <div className="mt-8 pt-6 border-t border-neutral-800/40 text-center">
                    <p className="text-[10px] font-medium tracking-wide text-neutral-500 uppercase">
                        Session restricted to designated regional coordinates.
                    </p>
                </div>

            </div>
        </div>
    );
};

export default AccessGate;