const API_URL = 'http://localhost:5000/api';
const { useState, useEffect } = React;

// --- Helper: Authorization headers with JWT token ---
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
    };
}

// --- Register Component ---
function Register({ onSwitchToLogin }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage(null);
        setLoading(true);

        try {
            const response = await fetch(API_URL + '/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: data.message + ' You can now login.' });
                setName('');
                setEmail('');
                setPassword('');
            } else {
                setMessage({ type: 'error', text: data.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Cannot connect to server. Is the Flask backend running?' });
        }
        setLoading(false);
    }

    return (
        <div className="container">
            <div className="auth-card">
                <h2>Create Account</h2>
                <p className="subtitle">Register to get started</p>

                {message && (
                    <div className={`message message-${message.type}`}>{message.text}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" required />
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" minLength="6" required />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>

                <p className="switch-text">
                    Already have an account?{' '}
                    <a onClick={onSwitchToLogin}>Login here</a>
                </p>
            </div>
        </div>
    );
}

// --- Login Component ---
function Login({ onLogin, onSwitchToRegister }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage(null);
        setLoading(true);

        try {
            const response = await fetch(API_URL + '/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                onLogin(data.user);
            } else {
                setMessage({ type: 'error', text: data.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Cannot connect to server. Is the Flask backend running?' });
        }
        setLoading(false);
    }

    return (
        <div className="container">
            <div className="auth-card">
                <h2>Welcome Back</h2>
                <p className="subtitle">Login to your account</p>

                {message && (
                    <div className={`message message-${message.type}`}>{message.text}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p className="switch-text">
                    Don't have an account?{' '}
                    <a onClick={onSwitchToRegister}>Register here</a>
                </p>
            </div>
        </div>
    );
}

// --- Dashboard Component (Protected) ---
// Fetches /api/dashboard with JWT token. Handles 401 by logging out.

function Dashboard({ user, onLogout, onNavigate }) {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => { fetchDashboard(); }, []);

    async function fetchDashboard() {
        try {
            const response = await fetch(API_URL + '/dashboard', {
                headers: getAuthHeaders()
            });

            if (response.status === 401) {
                setError('Session expired. Please login again.');
                setTimeout(() => onLogout(), 2000);
                return;
            }

            const data = await response.json();
            setDashboardData(data);
        } catch (error) {
            setError('Cannot connect to server.');
        }
        setLoading(false);
    }

    if (loading) {
        return (
            <div className="main-content">
                <div className="loading"><span className="spinner"></span>Loading dashboard...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="main-content">
                <div className="message message-error">{error}</div>
            </div>
        );
    }

    return (
        <div className="main-content">
            <div className="welcome-banner">
                <h2>{dashboardData.message}</h2>
                <p>Your authentication is working. The server verified your JWT token.</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Account Status</div>
                    <div className="stat-value" style={{ color: '#27ae60' }}>
                        {dashboardData.stats.account_status.toUpperCase()}
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Total Logins</div>
                    <div className="stat-value">{dashboardData.stats.total_logins}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Last Login</div>
                    <div className="stat-value" style={{ fontSize: '14px' }}>
                        {new Date(dashboardData.stats.last_login).toLocaleString()}
                    </div>
                </div>
            </div>

            <div className="info-card">
                <h3>Logged In User</h3>
                <div className="info-row">
                    <span className="label">User ID</span>
                    <span className="value">{dashboardData.user.id}</span>
                </div>
                <div className="info-row">
                    <span className="label">Name</span>
                    <span className="value">{dashboardData.user.name}</span>
                </div>
            </div>

            <div className="info-card">
                <h3>Your JWT Token</h3>
                <p style={{ fontSize: '13px', color: '#666', marginBottom: '12px' }}>
                    This token was sent in the Authorization header to access this page.
                    Copy it and decode it at <strong>jwt.io</strong> to see its contents.
                </p>
                <div className="token-display">
                    <div className="token-text">{localStorage.getItem('token')}</div>
                </div>
            </div>
        </div>
    );
}

// --- EXERCISE: Profile Component ---
// Fetch /api/profile with JWT token. Display user's id, name, email, created_at.
// Handle 401 by calling onLogout. Use getAuthHeaders() for the Authorization header.

// function Profile({ onLogout }) {
//     const [profile, setProfile] = useState(null);
//     const [loading, setLoading] = useState(true);
//
//     useEffect(() => {
//         // Fetch from API_URL + '/profile'
//         // Use getAuthHeaders() for the headers
//     }, []);
//
//     return (
//         <div className="main-content">
//             {/* Your profile UI here */}
//         </div>
//     );
// }

// --- App Component ---
function App() {
    const [user, setUser] = useState(null);
    const [page, setPage] = useState('login');

    // Restore session from localStorage on mount
    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (token && savedUser) {
            try {
                const userData = JSON.parse(savedUser);
                setUser(userData);
                setPage('dashboard');
            } catch (e) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
    }, []);

    function handleLogin(userData) {
        setUser(userData);
        setPage('dashboard');
    }

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setPage('login');
    }

    function navigate(pageName) {
        setPage(pageName);
    }

    // Not logged in: show Login or Register
    if (!user) {
        if (page === 'register') {
            return (
                <div>
                    <div className="app-header"><h1>Auth Demo</h1></div>
                    <Register onSwitchToLogin={() => setPage('login')} />
                </div>
            );
        }
        return (
            <div>
                <div className="app-header"><h1>Auth Demo</h1></div>
                <Login onLogin={handleLogin} onSwitchToRegister={() => setPage('register')} />
            </div>
        );
    }

    // Logged in: show Header + Navigation + Content
    return (
        <div>
            <div className="app-header">
                <h1>Auth Demo</h1>
                <div className="header-user">
                    <span>Logged in as <strong>{user.name}</strong></span>
                    <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
                </div>
            </div>

            <div className="nav-tabs">
                <button className={`nav-tab ${page === 'dashboard' ? 'active' : ''}`} onClick={() => navigate('dashboard')}>
                    Dashboard
                </button>
                <button className={`nav-tab ${page === 'profile' ? 'active' : ''}`} onClick={() => navigate('profile')}>
                    Profile
                </button>
            </div>

            {page === 'dashboard' && (
                <Dashboard user={user} onLogout={handleLogout} onNavigate={navigate} />
            )}

            {page === 'profile' && (
                <div className="main-content">
                    <div className="message message-info">
                        Profile page is an exercise. Build the Profile component that fetches data from /api/profile.
                    </div>
                    <div className="info-card">
                        <h3>Exercise: Build the Profile Component</h3>
                        <p style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
                            1. Uncomment the Profile component in script.js<br/>
                            2. Use useEffect to fetch from {API_URL}/profile<br/>
                            3. Include the Authorization header with getAuthHeaders()<br/>
                            4. Display the user's name, email, and created_at<br/>
                            5. Handle loading and error states
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
