# Advance 3: React Router & Navigation

## Learning Objectives
- Understand the difference between single-page and multi-page applications
- Build a hash-based router using React hooks
- Create navigation with active link highlighting
- Parse URL parameters from the hash for dynamic pages
- Implement route guards for protected pages
- Handle unknown routes with a 404 page

---

## Theory

### Single-Page vs Multi-Page Applications

| Feature              | Multi-Page App (MPA)                 | Single-Page App (SPA)                |
|----------------------|--------------------------------------|--------------------------------------|
| Navigation           | Full page reload                     | No reload, instant switch            |
| Server requests      | New HTML page per click              | One HTML page, JS swaps content      |
| URL changes          | Browser navigates to new page        | URL updates without reload           |
| User experience      | Slower, flash of white screen        | Fast, smooth transitions             |
| State preservation   | Lost on every navigation             | Preserved across "pages"             |
| Example              | Traditional websites                 | Gmail, Twitter, Trello               |

React applications are SPAs by default -- they load one HTML page and use JavaScript to swap content. **Routing** is the technique that makes the URL change to match the displayed content, even though no page reload occurs.

### Hash-Based Routing

Hash-based routing uses the `#` portion of the URL (called the **fragment**) to represent different pages. The browser does not send the hash to the server or reload the page when it changes.

```
https://mysite.com/index.html#/home      -> Home page
https://mysite.com/index.html#/about     -> About page
https://mysite.com/index.html#/user/42   -> User 42's profile
```

**Why hash routing for CDN React?**

The popular `react-router-dom` library requires npm and a build tool. Since this course uses CDN React (no Node.js, no build tools), we implement a simple hash-based router manually. This teaches the **underlying concept** of how routing works. In real production projects, developers typically use `react-router-dom` installed via npm.

### How Hash Routing Works

```
User clicks <a href="#/about">
    |
    v
Browser updates window.location.hash to "#/about"
    |
    v
Browser fires "hashchange" event
    |
    v
React listener catches the event
    |
    v
State updates with new hash value
    |
    v
Component re-renders and shows the About page
```

### Building a Simple Router

**Step 1: Custom useHash Hook**

```jsx
function useHash() {
    const [hash, setHash] = React.useState(
        window.location.hash || '#/'
    );

    React.useEffect(() => {
        const handleHashChange = () => {
            setHash(window.location.hash);
        };
        window.addEventListener('hashchange', handleHashChange);
        return () => {
            window.removeEventListener('hashchange', handleHashChange);
        };
    }, []);

    return hash;
}
```

**Step 2: Router Component**

```jsx
function Router({ routes }) {
    const hash = useHash();

    // Find matching route or fall back to 404
    const currentRoute = routes.find(route => route.path === hash);
    const notFoundRoute = routes.find(route => route.path === '*');

    if (currentRoute) {
        return currentRoute.component;
    }
    if (notFoundRoute) {
        return notFoundRoute.component;
    }
    return <p>Page not found</p>;
}
```

**Step 3: Define Routes**

```jsx
const routes = [
    { path: '#/',        component: <HomePage /> },
    { path: '#/about',   component: <AboutPage /> },
    { path: '#/contact', component: <ContactPage /> },
    { path: '*',         component: <NotFoundPage /> }
];

function App() {
    return <Router routes={routes} />;
}
```

### Navigation Links

Use anchor tags with `href` set to hash values. No `onClick` handler needed -- the browser handles hash changes natively.

```jsx
function NavBar() {
    const hash = useHash();

    const links = [
        { path: '#/',      label: 'Home' },
        { path: '#/about', label: 'About' },
    ];

    return (
        <nav>
            {links.map(link => (
                <a
                    key={link.path}
                    href={link.path}
                    className={hash === link.path ? 'active' : ''}
                >
                    {link.label}
                </a>
            ))}
        </nav>
    );
}
```

### URL Parameters

To handle dynamic routes like `#/user/42`, parse the hash string:

```jsx
function Router({ routes }) {
    const hash = useHash();

    for (const route of routes) {
        // Check for exact match
        if (route.path === hash) {
            return route.component;
        }

        // Check for parameterized routes like "#/user/:id"
        if (route.path.includes(':')) {
            const routeParts = route.path.split('/');
            const hashParts = hash.split('/');

            if (routeParts.length === hashParts.length) {
                const params = {};
                let match = true;

                for (let i = 0; i < routeParts.length; i++) {
                    if (routeParts[i].startsWith(':')) {
                        params[routeParts[i].slice(1)] = hashParts[i];
                    } else if (routeParts[i] !== hashParts[i]) {
                        match = false;
                        break;
                    }
                }

                if (match) {
                    return route.render(params);
                }
            }
        }
    }

    const fallback = routes.find(r => r.path === '*');
    return fallback ? fallback.component : <p>Not found</p>;
}
```

### Route Guards (Protected Routes)

Route guards prevent unauthorized users from accessing certain pages:

```jsx
function ProtectedRoute({ isLoggedIn, children }) {
    if (!isLoggedIn) {
        window.location.hash = '#/login';
        return null;
    }
    return children;
}
```

### Note on react-router-dom

In real-world projects with Node.js and a build tool (like Vite or Create React App), developers use `react-router-dom`:

```jsx
// This requires npm install react-router-dom
// NOT available in CDN React setup
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

function App() {
    return (
        <BrowserRouter>
            <nav>
                <Link to="/">Home</Link>
                <Link to="/about">About</Link>
            </nav>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
            </Routes>
        </BrowserRouter>
    );
}
```

The concepts you learn with hash routing (route matching, navigation, URL parameters, guards) transfer directly to `react-router-dom`.

---

## Exercises

### Exercise 1: Contact Page
Add a Contact page with a form to the existing router.

1. Create a `ContactPage` component with Name, Email, and Message fields.
2. Add the route `{ path: '#/contact', component: <ContactPage /> }` to the routes array.
3. Add a "Contact" link to the navigation bar.
4. The form should show a success message on submission (no actual sending needed).
5. Verify the active link highlighting works for the new page.

### Exercise 2: Dynamic User Pages
Create user profile pages that read the user ID from the URL.

1. Create a `UserProfile` component that accepts a `userId` prop.
2. Define data for at least 3 users (name, role, bio) in an object or array.
3. Parse the hash to extract the user ID from URLs like `#/user/1`.
4. Display the matching user's information, or "User not found" for invalid IDs.
5. Add links to user profiles on the Home page.

### Exercise 3: Blog with List and Detail Pages
Build a blog section with a post list page and individual post pages.

1. Create a `BlogList` page that shows all blog post titles as clickable links.
2. Create a `BlogPost` page that displays a single post's title, date, and content.
3. Use hash routing (`#/blog` for the list, `#/blog/1` for individual posts).
4. Include a "Back to Blog" link on each post page.
5. Define at least 3 blog posts with different content.

### Bonus: Page Transition Animations
Add simple fade-in animations when switching between pages.

1. Use CSS transitions or animations triggered by route changes.
2. Apply a fade-in effect when a new page component mounts.
3. Consider using a CSS class that triggers on route change.
4. The animation should be subtle (200-300ms duration).
5. Test that animations work when using browser back/forward buttons.

---

## Checklist
- [ ] I can explain the difference between SPA and MPA
- [ ] I can build a hash-based router using useEffect and useState
- [ ] I can create a navigation bar with active link highlighting
- [ ] I can parse URL parameters from the hash string
- [ ] I can implement a 404 Not Found page for unknown routes
- [ ] I can create protected routes with navigation guards
- [ ] I understand how this maps to react-router-dom concepts

---

## Tips

- **Test with browser buttons:** Always verify that the browser's back and forward buttons work correctly with your router. Hash-based routing gets this for free.
- **Initial route:** Set a default hash on page load if none exists: `if (!window.location.hash) window.location.hash = '#/';`
- **Keep routes centralized:** Define all routes in a single array at the top of your file. This makes it easy to add, remove, or reorder pages.
- **Active link styling:** Compare the full hash string (including `#`) when determining which link is active.
- **Deep linking:** Hash-based routes can be bookmarked and shared. Test that opening a direct URL like `index.html#/about` loads the correct page.

---

**Previous:** [Advance 2: Fetching Data from APIs](../advance-2/README.md)
**Next:** [Advance 4: Authentication with React & Flask](../advance-4/README.md)
