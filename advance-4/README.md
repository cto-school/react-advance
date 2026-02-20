# Advance 4: Authentication with React & Flask

## Learning Objectives
- Understand the difference between authentication and authorization
- Build a Flask backend with user registration and login endpoints
- Implement JWT (JSON Web Token) based authentication
- Hash passwords securely with bcrypt
- Store and send tokens from a React frontend
- Protect routes on both the backend and frontend
- Handle authentication state across page refreshes

---

## Theory

### Authentication vs Authorization

| Concept          | Authentication                          | Authorization                           |
|------------------|------------------------------------------|------------------------------------------|
| **Question**     | "Who are you?"                           | "What are you allowed to do?"            |
| **When**         | At login time                            | After authentication, on each request    |
| **How**          | Username + password, then token          | Check token permissions/roles            |
| **Example**      | Logging into your email                  | Only admins can delete users             |
| **HTTP Codes**   | 401 Unauthorized (not logged in)         | 403 Forbidden (logged in, no permission) |

### JWT (JSON Web Token) Explained

A JWT is a compact, URL-safe token with three parts separated by dots:

```
eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyX2lkIjoxfQ.DqG3MqE-JHSg
|________________________|_____________________|____________|
        HEADER                  PAYLOAD           SIGNATURE
```

| Part          | Contains                                      | Encoded With   |
|---------------|-----------------------------------------------|----------------|
| **Header**    | Algorithm (HS256) and token type (JWT)         | Base64         |
| **Payload**   | User data (user_id, name, email, exp)          | Base64         |
| **Signature** | Verification hash using the secret key         | HMAC-SHA256    |

**Important:** The payload is only Base64-encoded, NOT encrypted. Anyone can read it. The signature ensures it has not been tampered with.

### Authentication Flow

```
REGISTER FLOW:
  Client                          Server
    |-- POST /api/register ------->|
    |   { name, email, password }  |
    |                              |-- Hash password with bcrypt
    |                              |-- Store in database
    |<-- 201 { message } ---------|

LOGIN FLOW:
  Client                          Server
    |-- POST /api/login ---------->|
    |   { email, password }        |
    |                              |-- Find user by email
    |                              |-- Verify password with bcrypt
    |                              |-- Generate JWT with user data
    |<-- 200 { token, user } -----|
    |-- Store token in localStorage|

PROTECTED REQUEST FLOW:
  Client                          Server
    |-- GET /api/dashboard ------->|
    |   Authorization: Bearer xyz  |
    |                              |-- Extract token from header
    |                              |-- Verify token signature
    |                              |-- Decode user_id from payload
    |<-- 200 { dashboard data } --|
```

### Flask Backend Setup

The backend provides a REST API with these endpoints:

| Method | Endpoint         | Auth Required | Description               |
|--------|------------------|---------------|---------------------------|
| POST   | `/api/register`  | No            | Create a new user account |
| POST   | `/api/login`     | No            | Login and receive a JWT   |
| GET    | `/api/profile`   | Yes           | Get current user profile  |
| GET    | `/api/dashboard` | Yes           | Get dashboard data        |

Key backend components:
- **Flask** - lightweight Python web framework
- **flask-cors** - enables Cross-Origin Resource Sharing for frontend requests
- **bcrypt** - password hashing library (salted hashes)
- **PyJWT** - encode and decode JSON Web Tokens
- **SQLite** - simple file-based database (no setup required)

### React Frontend Auth State Management

The frontend manages authentication state with `useState` and `localStorage`:

```jsx
// Check for existing token on app load
const [user, setUser] = React.useState(null);

React.useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
        setUser(JSON.parse(savedUser));
    }
}, []);

// Login: store token and update state
function handleLogin(token, userData) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
}

// Logout: clear token and reset state
function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
}
```

### Protected Route Pattern

On the frontend, check auth state before rendering protected content:

```jsx
function App() {
    const [user, setUser] = React.useState(null);

    // If not logged in, show Login page
    if (!user) {
        return <Login onLogin={handleLogin} />;
    }

    // If logged in, show protected content
    return <Dashboard user={user} onLogout={handleLogout} />;
}
```

On the backend, use a decorator to protect endpoints:

```python
@app.route('/api/dashboard')
@token_required
def dashboard(current_user):
    return jsonify({'message': f'Welcome, {current_user[1]}!'})
```

### Making Authenticated Requests

Every request to a protected endpoint must include the JWT:

```javascript
const token = localStorage.getItem('token');

fetch('http://localhost:5000/api/dashboard', {
    headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
    }
})
.then(res => {
    if (res.status === 401) {
        // Token expired or invalid - redirect to login
        handleLogout();
        return;
    }
    return res.json();
})
.then(data => console.log(data));
```

---

## Exercises

### Exercise 1: Register and Login
1. Start the Flask backend server.
2. Open the frontend in your browser.
3. Register a new user with name, email, and password.
4. Login with the same credentials.
5. Verify the JWT token appears in localStorage (check Application tab in DevTools).

### Exercise 2: Explore the JWT
1. After logging in, copy the token from localStorage.
2. Go to [jwt.io](https://jwt.io) and paste the token.
3. Identify the three parts: header, payload, and signature.
4. Find your user_id and expiration time in the payload.
5. Note that the payload is readable by anyone (not encrypted).

### Exercise 3: Build the Profile Page
1. Create a `Profile` component that calls `/api/profile` with the auth token.
2. Display the user's name and email in a styled card.
3. Handle loading and error states.
4. Add a button to navigate back to the dashboard.
5. Handle 401 responses by redirecting to login.

### Exercise 4: Logout and Token Expiration
1. Implement a logout button that clears localStorage and resets state.
2. After logout, verify the user is redirected to the login page.
3. Try accessing /api/dashboard without a token and observe the 401 response.
4. Modify the token expiration in app.py to 1 minute and test auto-expiry.
5. Add frontend logic to check token expiration before making requests.

---

## Checklist
- [ ] I can explain the difference between authentication and authorization
- [ ] I understand the three parts of a JWT (header, payload, signature)
- [ ] I can set up a Flask backend with CORS enabled
- [ ] I can hash passwords with bcrypt and verify them on login
- [ ] I can generate and verify JWT tokens with PyJWT
- [ ] I can store tokens in localStorage and send them with fetch requests
- [ ] I can protect backend endpoints with a token_required decorator
- [ ] I can manage auth state in React and conditionally render pages
- [ ] I can handle 401 responses and redirect to login

---

## Tips

- **Never store passwords in plain text.** Always hash with bcrypt before saving to the database. bcrypt includes a random salt automatically.
- **JWTs are not encrypted.** Do not put sensitive data (passwords, credit cards) in the payload. Anyone can decode it with Base64.
- **Token expiration matters.** Set a reasonable expiration time (e.g., 24 hours). Short-lived tokens are more secure.
- **CORS errors are common.** If you see "blocked by CORS policy" in the console, make sure flask-cors is installed and `CORS(app)` is called.
- **Check the Network tab.** When debugging auth issues, the Network tab shows exactly what headers are sent and what status codes are returned.
- **localStorage persists across tabs.** If you log in on one tab, the token is available in all tabs of the same browser.

---

**Previous:** [Advance 3: React Router & Navigation](../advance-3/README.md)
**Next:** [Advance 5: Final Project - Expense Tracker](../advance-5/README.md)
