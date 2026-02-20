const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping', 'Other'];
const CATEGORY_COLORS = {
    Food: '#e74c3c', Transport: '#3498db', Entertainment: '#9b59b6',
    Bills: '#e67e22', Shopping: '#1abc9c', Other: '#95a5a6'
};
const { useState, useEffect } = React;

// --- Helpers ---

function formatCurrency(amount) {
    return '$' + Number(amount).toFixed(2);
}

function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
}

// --- LoginPage ---
// Handles both login and registration using localStorage.

function LoginPage({ onLogin }) {
    const [isRegistering, setIsRegistering] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState(null);

    function handleSubmit(e) {
        e.preventDefault();
        setMessage(null);

        if (isRegistering) {
            if (!name.trim() || !email.trim() || !password) {
                setMessage({ type: 'error', text: 'All fields are required.' });
                return;
            }
            const users = JSON.parse(localStorage.getItem('app_users') || '[]');
            if (users.find(u => u.email === email.trim())) {
                setMessage({ type: 'error', text: 'An account with this email already exists.' });
                return;
            }
            const newUser = { name: name.trim(), email: email.trim(), password };
            users.push(newUser);
            localStorage.setItem('app_users', JSON.stringify(users));
            setMessage({ type: 'success', text: 'Account created! You can now login.' });
            setIsRegistering(false);
            setName('');
            setPassword('');
        } else {
            if (!email.trim() || !password) {
                setMessage({ type: 'error', text: 'Email and password are required.' });
                return;
            }
            const users = JSON.parse(localStorage.getItem('app_users') || '[]');
            const user = users.find(u => u.email === email.trim() && u.password === password);
            if (!user) {
                setMessage({ type: 'error', text: 'Invalid email or password.' });
                return;
            }
            onLogin({ name: user.name, email: user.email });
        }
    }

    return (
        <div>
            <div className="navbar">
                <div className="brand">Expense<span>Tracker</span></div>
            </div>
            <div className="login-container">
                <div className="login-card">
                    <h2>{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
                    <p className="subtitle">
                        {isRegistering ? 'Register to start tracking expenses' : 'Login to your expense tracker'}
                    </p>

                    {message && (
                        <div className={'message message-' + message.type}>{message.text}</div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {isRegistering && (
                            <div className="form-group">
                                <label>Full Name</label>
                                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
                            </div>
                        )}
                        <div className="form-group">
                            <label>Email Address</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
                        </div>
                        <button type="submit" className="btn btn-primary">
                            {isRegistering ? 'Register' : 'Login'}
                        </button>
                    </form>

                    <p className="switch-text">
                        {isRegistering ? (
                            <span>Already have an account?{' '}
                                <a onClick={() => { setIsRegistering(false); setMessage(null); }}>Login here</a>
                            </span>
                        ) : (
                            <span>Don't have an account?{' '}
                                <a onClick={() => { setIsRegistering(true); setMessage(null); }}>Register here</a>
                            </span>
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
}

// --- Navigation ---

function Navigation({ currentPage, onNavigate, user, onLogout }) {
    return (
        <div className="navbar">
            <div className="brand">Expense<span>Tracker</span></div>
            <div className="nav-links">
                <button className={'nav-link' + (currentPage === 'dashboard' ? ' active' : '')} onClick={() => onNavigate('dashboard')}>Dashboard</button>
                <button className={'nav-link' + (currentPage === 'add' ? ' active' : '')} onClick={() => onNavigate('add')}>Add Expense</button>
                <button className={'nav-link' + (currentPage === 'list' ? ' active' : '')} onClick={() => onNavigate('list')}>All Expenses</button>
            </div>
            <div className="nav-user">
                <span className="user-email">{user.email}</span>
                <button className="btn-logout" onClick={onLogout}>Logout</button>
            </div>
        </div>
    );
}

// --- Dashboard ---
// Shows totals, category breakdown, and recent expenses.

function Dashboard({ expenses }) {
    const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalCount = expenses.length;
    const averageExpense = totalCount > 0 ? totalSpending / totalCount : 0;
    const highestExpense = totalCount > 0 ? Math.max(...expenses.map(exp => exp.amount)) : 0;

    // Category totals
    const categoryTotals = {};
    CATEGORIES.forEach(cat => { categoryTotals[cat] = 0; });
    expenses.forEach(exp => {
        if (categoryTotals[exp.category] !== undefined) {
            categoryTotals[exp.category] += exp.amount;
        }
    });

    // Recent 5 expenses sorted by date
    const recentExpenses = [...expenses]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    return (
        <div className="page-container">
            <h2 className="page-title">Dashboard</h2>

            <div className="stats-grid">
                <div className="stat-card total">
                    <div className="stat-label">Total Spending</div>
                    <div className="stat-value">{formatCurrency(totalSpending)}</div>
                </div>
                <div className="stat-card count">
                    <div className="stat-label">Total Expenses</div>
                    <div className="stat-value">{totalCount}</div>
                </div>
                <div className="stat-card average">
                    <div className="stat-label">Average Expense</div>
                    <div className="stat-value">{formatCurrency(averageExpense)}</div>
                </div>
                <div className="stat-card highest">
                    <div className="stat-label">Highest Expense</div>
                    <div className="stat-value">{formatCurrency(highestExpense)}</div>
                </div>
            </div>

            <div className="category-breakdown">
                <h3>Spending by Category</h3>
                {totalSpending === 0 ? (
                    <p style={{ color: '#95a5a6', fontSize: '14px', padding: '12px 0' }}>
                        No expenses yet. Add some to see the breakdown.
                    </p>
                ) : (
                    CATEGORIES.map(cat => {
                        const amount = categoryTotals[cat];
                        const percentage = totalSpending > 0 ? (amount / totalSpending) * 100 : 0;
                        if (amount === 0) return null;
                        return (
                            <div className="category-row" key={cat}>
                                <span className={'category-badge ' + cat.toLowerCase()}>{cat}</span>
                                <div className="category-bar-container">
                                    <div className={'category-bar ' + cat.toLowerCase()} style={{ width: percentage + '%' }}></div>
                                </div>
                                <span className="category-amount">{formatCurrency(amount)}</span>
                            </div>
                        );
                    })
                )}
            </div>

            <div className="recent-expenses">
                <h3>Recent Expenses</h3>
                {recentExpenses.length === 0 ? (
                    <p style={{ color: '#95a5a6', fontSize: '14px', padding: '12px 0' }}>
                        No expenses yet. Go to "Add Expense" to create one.
                    </p>
                ) : (
                    recentExpenses.map(exp => (
                        <div className="recent-item" key={exp.id}>
                            <div className="recent-item-left">
                                <span className={'category-badge ' + exp.category.toLowerCase()}>{exp.category}</span>
                                <div>
                                    <div className="recent-item-desc">{exp.description}</div>
                                    <div className="recent-item-date">{formatDate(exp.date)}</div>
                                </div>
                            </div>
                            <span className="recent-item-amount">{formatCurrency(exp.amount)}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

// --- ExpenseForm ---

function ExpenseForm({ onAddExpense }) {
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Food');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(getTodayString());
    const [message, setMessage] = useState(null);

    function handleSubmit(e) {
        e.preventDefault();
        setMessage(null);

        const parsedAmount = parseFloat(amount);
        if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
            setMessage({ type: 'error', text: 'Please enter a valid amount greater than 0.' });
            return;
        }
        if (!description.trim()) {
            setMessage({ type: 'error', text: 'Please enter a description.' });
            return;
        }
        if (!date) {
            setMessage({ type: 'error', text: 'Please select a date.' });
            return;
        }

        onAddExpense({
            id: Date.now(),
            amount: parsedAmount,
            category,
            description: description.trim(),
            date
        });

        setAmount('');
        setCategory('Food');
        setDescription('');
        setDate(getTodayString());
        setMessage({ type: 'success', text: 'Expense added successfully!' });
        setTimeout(() => setMessage(null), 3000);
    }

    return (
        <div className="page-container">
            <h2 className="page-title">Add Expense</h2>
            <div className="expense-form-card">
                {message && (
                    <div className={'message message-' + message.type}>{message.text}</div>
                )}
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Amount ($)</label>
                            <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
                        </div>
                        <div className="form-group">
                            <label>Category</label>
                            <select value={category} onChange={(e) => setCategory(e.target.value)}>
                                {CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What was this expense for?" />
                    </div>
                    <div className="form-group">
                        <label>Date</label>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                    <button type="submit" className="btn btn-primary">Add Expense</button>
                </form>
            </div>
        </div>
    );
}

// --- ExpenseItem ---

function ExpenseItem({ expense, onDelete }) {
    return (
        <div className="expense-item">
            <span className="expense-date">{formatDate(expense.date)}</span>
            <span className="expense-category">
                <span className={'category-badge ' + expense.category.toLowerCase()}>{expense.category}</span>
            </span>
            <span className="expense-description">{expense.description}</span>
            <span className="expense-amount">{formatCurrency(expense.amount)}</span>
            <span className="expense-actions">
                <button className="delete-btn" onClick={() => onDelete(expense.id)} title="Delete expense">Del</button>
            </span>
        </div>
    );
}

// --- ExpenseList ---
// Search, filter by category, and sort expenses.

function ExpenseList({ expenses, onDeleteExpense }) {
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [sortBy, setSortBy] = useState('date-desc');

    let filtered = expenses;
    if (filterCategory !== 'All') {
        filtered = filtered.filter(exp => exp.category === filterCategory);
    }
    if (search.trim()) {
        const searchLower = search.trim().toLowerCase();
        filtered = filtered.filter(exp => exp.description.toLowerCase().includes(searchLower));
    }

    const sorted = [...filtered].sort((a, b) => {
        switch (sortBy) {
            case 'date-desc': return new Date(b.date) - new Date(a.date);
            case 'date-asc': return new Date(a.date) - new Date(b.date);
            case 'amount-desc': return b.amount - a.amount;
            case 'amount-asc': return a.amount - b.amount;
            default: return 0;
        }
    });

    const filteredTotal = sorted.reduce((sum, exp) => sum + exp.amount, 0);

    return (
        <div className="page-container">
            <h2 className="page-title">All Expenses</h2>

            <div className="filter-bar">
                <div className="form-group">
                    <label>Search</label>
                    <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search descriptions..." />
                </div>
                <div className="form-group">
                    <label>Category</label>
                    <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                        <option value="All">All Categories</option>
                        {CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label>Sort By</label>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                        <option value="date-desc">Date (Newest First)</option>
                        <option value="date-asc">Date (Oldest First)</option>
                        <option value="amount-desc">Amount (Highest First)</option>
                        <option value="amount-asc">Amount (Lowest First)</option>
                    </select>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', fontSize: '14px', color: '#7f8c8d' }}>
                <span>Showing {sorted.length} of {expenses.length} expenses</span>
                <span style={{ fontWeight: '600', color: '#2c3e50' }}>Total: {formatCurrency(filteredTotal)}</span>
            </div>

            <div className="expense-list">
                {sorted.length > 0 && (
                    <div className="expense-list-header">
                        <span>Date</span>
                        <span>Category</span>
                        <span>Description</span>
                        <span style={{ textAlign: 'right' }}>Amount</span>
                        <span style={{ textAlign: 'center' }}>Action</span>
                    </div>
                )}

                {sorted.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">---</div>
                        <p>No expenses found</p>
                        <p className="empty-hint">
                            {expenses.length === 0 ? 'Add your first expense to get started.' : 'Try changing your search or filter.'}
                        </p>
                    </div>
                ) : (
                    sorted.map(expense => (
                        <ExpenseItem key={expense.id} expense={expense} onDelete={onDeleteExpense} />
                    ))
                )}
            </div>
        </div>
    );
}

// --- App ---
// Main component with auth, routing, and expense data management.

function App() {
    const [user, setUser] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [currentPage, setCurrentPage] = useState('dashboard');

    // Restore user session from localStorage
    useEffect(() => {
        const savedUser = localStorage.getItem('current_user');
        if (savedUser) {
            try {
                const userData = JSON.parse(savedUser);
                setUser(userData);
            } catch (e) {
                localStorage.removeItem('current_user');
            }
        }
    }, []);

    // Load expenses when user changes
    useEffect(() => {
        if (user) {
            const key = 'expenses_' + user.email;
            const saved = localStorage.getItem(key);
            if (saved) {
                try { setExpenses(JSON.parse(saved)); }
                catch (e) { setExpenses([]); }
            } else {
                setExpenses([]);
            }
        }
    }, [user]);

    // Save expenses to localStorage when they change
    useEffect(() => {
        if (user) {
            localStorage.setItem('expenses_' + user.email, JSON.stringify(expenses));
        }
    }, [expenses, user]);

    // Hash-based routing
    useEffect(() => {
        function handleHashChange() {
            const hash = window.location.hash.replace('#', '') || 'dashboard';
            const validPages = ['dashboard', 'add', 'list'];
            if (validPages.includes(hash)) setCurrentPage(hash);
        }
        handleHashChange();
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    function handleLogin(userData) {
        localStorage.setItem('current_user', JSON.stringify(userData));
        setUser(userData);
        window.location.hash = 'dashboard';
    }

    function handleLogout() {
        localStorage.removeItem('current_user');
        setUser(null);
        setExpenses([]);
        window.location.hash = '';
    }

    function handleNavigate(page) {
        window.location.hash = page;
    }

    function handleAddExpense(newExpense) {
        setExpenses(prev => [...prev, { ...newExpense, createdBy: user.email }]);
    }

    function handleDeleteExpense(expenseId) {
        setExpenses(prev => prev.filter(exp => exp.id !== expenseId));
    }

    if (!user) {
        return <LoginPage onLogin={handleLogin} />;
    }

    return (
        <div>
            <Navigation currentPage={currentPage} onNavigate={handleNavigate} user={user} onLogout={handleLogout} />
            {currentPage === 'dashboard' && <Dashboard expenses={expenses} />}
            {currentPage === 'add' && <ExpenseForm onAddExpense={handleAddExpense} />}
            {currentPage === 'list' && <ExpenseList expenses={expenses} onDeleteExpense={handleDeleteExpense} />}
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
