"""
Advance 4: Authentication Backend (Flask + JWT)

Endpoints:
  POST /api/register  - Register new user
  POST /api/login     - Login and receive JWT token
  GET  /api/profile   - Get user profile (protected)
  GET  /api/dashboard - Get dashboard data (protected)

Setup:
  1. python -m venv venv
  2. venv\\Scripts\\activate  (Windows) or source venv/bin/activate (Mac/Linux)
  3. pip install -r requirements.txt
  4. python app.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import bcrypt
import jwt
import datetime
from functools import wraps

app = Flask(__name__)
CORS(app)
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'

# --- Database Setup ---

def get_db():
    """Create a new database connection."""
    conn = sqlite3.connect('users.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Create users table if it doesn't exist."""
    conn = get_db()
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    conn.commit()
    conn.close()
    print('Database initialized.')

init_db()

# --- Token Required Decorator ---

def token_required(f):
    """Decorator that checks for a valid JWT in the Authorization header."""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        # Extract token from "Authorization: Bearer <token>"
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]

        if not token:
            return jsonify({'message': 'Token is missing'}), 401

        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            conn = get_db()
            c = conn.cursor()
            c.execute('SELECT id, name, email, created_at FROM users WHERE id = ?',
                      (data['user_id'],))
            current_user = c.fetchone()
            conn.close()

            if not current_user:
                return jsonify({'message': 'User not found'}), 401

        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Invalid token'}), 401

        return f(current_user, *args, **kwargs)
    return decorated

# --- Routes ---

@app.route('/api/register', methods=['POST'])
def register():
    """Register a new user. Expects JSON: { name, email, password }"""
    data = request.get_json()
    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({'message': 'All fields are required'}), 400

    if len(password) < 6:
        return jsonify({'message': 'Password must be at least 6 characters'}), 400

    # Hash password with bcrypt
    hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

    try:
        conn = get_db()
        c = conn.cursor()
        c.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                  (name, email, hashed.decode('utf-8')))
        conn.commit()
        conn.close()
        print(f'New user registered: {email}')
        return jsonify({'message': 'User registered successfully'}), 201
    except sqlite3.IntegrityError:
        return jsonify({'message': 'Email already exists'}), 409


@app.route('/api/login', methods=['POST'])
def login():
    """Login user. Expects JSON: { email, password }. Returns JWT token."""
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'message': 'Email and password are required'}), 400

    conn = get_db()
    c = conn.cursor()
    c.execute('SELECT id, name, email, password FROM users WHERE email = ?', (email,))
    user = c.fetchone()
    conn.close()

    if not user:
        return jsonify({'message': 'Invalid email or password'}), 401

    if bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
        # Generate JWT with 24-hour expiration
        token = jwt.encode({
            'user_id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm='HS256')

        print(f'User logged in: {email}')
        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email']
            }
        })

    return jsonify({'message': 'Invalid email or password'}), 401


@app.route('/api/profile', methods=['GET'])
@token_required
def profile(current_user):
    """Get current user's profile. Requires valid JWT."""
    return jsonify({
        'id': current_user['id'],
        'name': current_user['name'],
        'email': current_user['email'],
        'created_at': current_user['created_at']
    })


@app.route('/api/dashboard', methods=['GET'])
@token_required
def dashboard(current_user):
    """Get dashboard data. Requires valid JWT."""
    return jsonify({
        'message': f'Welcome to the dashboard, {current_user["name"]}!',
        'user': {
            'id': current_user['id'],
            'name': current_user['name']
        },
        'stats': {
            'total_logins': 42,
            'last_login': datetime.datetime.utcnow().isoformat(),
            'account_status': 'active'
        }
    })


# --- Run Server ---

if __name__ == '__main__':
    print('=' * 50)
    print('  Advance 4: Authentication Backend')
    print('  Server running on http://localhost:5000')
    print('=' * 50)
    print()
    print('Endpoints:')
    print('  POST /api/register  - Register new user')
    print('  POST /api/login     - Login and receive JWT')
    print('  GET  /api/profile   - Get user profile (protected)')
    print('  GET  /api/dashboard - Get dashboard data (protected)')
    print()
    app.run(debug=True, port=5000)
