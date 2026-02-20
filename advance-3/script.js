const { useState, useEffect } = React;

// Tracks window.location.hash and re-renders on hashchange events.
function useHash() {
    const [hash, setHash] = useState(window.location.hash || "#/");

    useEffect(() => {
        const handleHashChange = () => {
            setHash(window.location.hash || "#/");
        };
        window.addEventListener("hashchange", handleHashChange);
        return () => window.removeEventListener("hashchange", handleHashChange);
    }, []);

    return hash;
}

// Matches a pattern like "#/user/:id" against the hash and extracts params.
function matchRoute(pattern, hash) {
    const patternParts = pattern.split("/");
    const hashParts = hash.split("/");
    if (patternParts.length !== hashParts.length) return null;
    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(":")) {
            params[patternParts[i].slice(1)] = hashParts[i];
        } else if (patternParts[i] !== hashParts[i]) {
            return null;
        }
    }
    return params;
}

// Renders navigation links with active state highlighting.
function NavBar() {
    const hash = useHash();
    const links = [
        { path: "#/", label: "Home" },
        { path: "#/about", label: "About" },
        { path: "#/projects", label: "Projects" }
    ];

    return (
        <nav className="navbar">
            {links.map(link => (
                <a
                    key={link.path}
                    href={link.path}
                    className={hash === link.path ? "active" : ""}
                >
                    {link.label}
                </a>
            ))}
        </nav>
    );
}

// Home page with feature cards and sample user links.
function HomePage() {
    return (
        <div className="page">
            <div className="hero">
                <h2>Welcome to React Router</h2>
                <p>
                    This app uses hash-based routing to navigate between pages
                    without a full page reload. Click the links above to explore!
                </p>
            </div>

            <div className="section">
                <h2>How It Works</h2>
                <p>
                    This router uses <code>window.location.hash</code> to track the current
                    page. When you click a navigation link, the hash changes (e.g., from{" "}
                    <code>#/</code> to <code>#/about</code>), and the <code>hashchange</code>{" "}
                    event triggers a re-render showing the new page.
                </p>
                <div className="feature-grid">
                    <div className="feature-card">
                        <div className="icon">*</div>
                        <h3>No Page Reload</h3>
                        <p>Pages switch instantly without loading a new HTML file from the server.</p>
                    </div>
                    <div className="feature-card">
                        <div className="icon">~</div>
                        <h3>Back/Forward Works</h3>
                        <p>Browser navigation buttons work automatically with hash routing.</p>
                    </div>
                    <div className="feature-card">
                        <div className="icon">#</div>
                        <h3>Bookmarkable URLs</h3>
                        <p>Each page has a unique URL that can be bookmarked and shared.</p>
                    </div>
                </div>
            </div>

            <div className="section">
                <h2>Sample User Links</h2>
                <p>These links demonstrate dynamic routing with URL parameters:</p>
                <a href="#/user/1" className="user-link">View User 1 - Alice Johnson</a>
                <a href="#/user/2" className="user-link">View User 2 - Bob Martinez</a>
                <a href="#/user/3" className="user-link">View User 3 - Carol Williams</a>
            </div>
        </div>
    );
}

// About page with team info and tech stack.
function AboutPage() {
    return (
        <div className="page">
            <div className="section">
                <h2>About This App</h2>
                <p>
                    This is a demonstration of hash-based routing in React. Unlike
                    traditional multi-page websites where each page is a separate HTML
                    file, this entire app is a single page. JavaScript swaps the content
                    based on the URL hash.
                </p>
                <p style={{ marginTop: "12px" }}>
                    In production React applications, developers typically use the{" "}
                    <code>react-router-dom</code> library (installed via npm). This module
                    teaches the same underlying concepts using a manual implementation
                    that works with CDN React.
                </p>
            </div>

            <div className="section">
                <h2>Our Team</h2>
                <div className="team-grid">
                    <div className="team-card">
                        <div className="avatar">AJ</div>
                        <h3>Alice Johnson</h3>
                        <p style={{ color: "#666" }}>Lead Developer</p>
                    </div>
                    <div className="team-card">
                        <div className="avatar">BM</div>
                        <h3>Bob Martinez</h3>
                        <p style={{ color: "#666" }}>UI Designer</p>
                    </div>
                    <div className="team-card">
                        <div className="avatar">CW</div>
                        <h3>Carol Williams</h3>
                        <p style={{ color: "#666" }}>Backend Engineer</p>
                    </div>
                </div>
            </div>

            <div className="section">
                <h2>Tech Stack</h2>
                <ul style={{ listStyle: "none", padding: 0 }}>
                    <li style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
                        <strong>React 18</strong> - UI library loaded via CDN
                    </li>
                    <li style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
                        <strong>Babel Standalone</strong> - JSX transformation in the browser
                    </li>
                    <li style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
                        <strong>Hash Routing</strong> - Custom implementation using useEffect
                    </li>
                    <li style={{ padding: "8px 0" }}>
                        <strong>Inline CSS</strong> - Styles embedded in index.html
                    </li>
                </ul>
            </div>
        </div>
    );
}

// Projects page displaying project cards with tags.
function ProjectsPage() {
    const projects = [
        {
            id: 1,
            name: "Weather Dashboard",
            description: "A real-time weather application that fetches data from the Open-Meteo API and displays current conditions, forecasts, and interactive maps.",
            tags: ["React", "API", "CSS Grid"]
        },
        {
            id: 2,
            name: "Task Manager",
            description: "A full-featured todo application with categories, due dates, priority levels, and persistent storage using localStorage.",
            tags: ["React", "useState", "localStorage"]
        },
        {
            id: 3,
            name: "Photo Gallery",
            description: "An image gallery that loads photos from the JSONPlaceholder API with lazy loading, search filtering, and lightbox viewing.",
            tags: ["React", "useEffect", "fetch"]
        }
    ];

    return (
        <div className="page">
            <div className="section">
                <h2>Our Projects</h2>
                <p>Here are some projects built during this React course:</p>
                <div style={{ marginTop: "16px" }}>
                    {projects.map(project => (
                        <div key={project.id} className="project-card">
                            <h3>{project.name}</h3>
                            <p style={{ color: "#555", marginTop: "6px" }}>
                                {project.description}
                            </p>
                            <div>
                                {project.tags.map(tag => (
                                    <span key={tag} className="tag">{tag}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// User data for dynamic routing demos.
const usersData = {
    "1": {
        name: "Alice Johnson", role: "Lead Developer",
        bio: "Alice has been building web applications for over 8 years. She specializes in React and loves teaching others how to write clean, maintainable code.",
        skills: ["React", "JavaScript", "TypeScript", "Node.js"], initials: "AJ"
    },
    "2": {
        name: "Bob Martinez", role: "UI Designer",
        bio: "Bob combines his eye for aesthetics with a deep understanding of user experience. He creates beautiful interfaces that are also functional and accessible.",
        skills: ["Figma", "CSS", "Design Systems", "Accessibility"], initials: "BM"
    },
    "3": {
        name: "Carol Williams", role: "Backend Engineer",
        bio: "Carol architects scalable backend systems and APIs. She ensures our data flows smoothly and securely between the server and the frontend.",
        skills: ["Python", "PostgreSQL", "REST APIs", "Docker"], initials: "CW"
    }
};

// Reads userId from the URL hash via matchRoute and displays the profile.
function UserProfile({ userId }) {
    const user = usersData[userId];

    if (!user) {
        return (
            <div className="page">
                <a href="#/" className="back-link">&larr; Back to Home</a>
                <div className="section">
                    <h2>User Not Found</h2>
                    <p>No user exists with ID: {userId}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <a href="#/" className="back-link">&larr; Back to Home</a>
            <div className="section">
                <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
                    <div className="avatar" style={{
                        width: "80px", height: "80px", borderRadius: "50%",
                        background: "linear-gradient(135deg, #e94560, #0f3460)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "white", fontSize: "1.8rem", fontWeight: "bold", flexShrink: 0
                    }}>
                        {user.initials}
                    </div>
                    <div>
                        <h2 style={{ borderBottom: "none", marginBottom: "4px" }}>{user.name}</h2>
                        <p style={{ color: "#e94560", fontWeight: "500" }}>{user.role}</p>
                    </div>
                </div>
                <p style={{ marginTop: "16px", color: "#555" }}>{user.bio}</p>
                <div style={{ marginTop: "16px" }}>
                    <h3>Skills</h3>
                    <div style={{ marginTop: "8px" }}>
                        {user.skills.map(skill => (
                            <span key={skill} className="tag">{skill}</span>
                        ))}
                    </div>
                </div>
            </div>
            <div className="info-box" style={{ margin: "0 0 24px" }}>
                <strong>URL Parameter:</strong> This page reads the user ID from the URL hash.
                The current URL is <code>{window.location.hash}</code>, and the extracted
                user ID is <code>{userId}</code>.
            </div>
        </div>
    );
}

// 404 page shown when no route matches the current hash.
function NotFoundPage() {
    return (
        <div className="page">
            <div className="not-found">
                <div className="code">404</div>
                <h2 style={{ borderBottom: "none" }}>Page Not Found</h2>
                <p>
                    The page you are looking for does not exist.
                    The current URL hash is: <code>{window.location.hash}</code>
                </p>
                <a href="#/">
                    <button className="btn-primary" style={{ marginTop: "16px" }}>
                        Go to Home Page
                    </button>
                </a>
            </div>
        </div>
    );
}

// Matches current hash against routes and renders the correct page.
function Router() {
    const hash = useHash();

    const staticRoutes = {
        "#/": <HomePage />,
        "#/about": <AboutPage />,
        "#/projects": <ProjectsPage />
    };

    if (staticRoutes[hash]) return staticRoutes[hash];

    const userMatch = matchRoute("#/user/:id", hash);
    if (userMatch) return <UserProfile userId={userMatch.id} />;

    return <NotFoundPage />;
}

// --- EXERCISE 1: Contact Page ---
// Create a ContactPage with Name, Email, Message fields. Add "#/contact" route and NavBar link.

// function ContactPage() {
//     const [formData, setFormData] = useState({ name: "", email: "", message: "" });
//     const [submitted, setSubmitted] = useState(false);
//
//     const handleChange = (e) => {
//         setFormData({ ...formData, [e.target.name]: e.target.value });
//     };
//
//     const handleSubmit = (e) => {
//         e.preventDefault();
//         console.log("Form submitted:", formData);
//         setSubmitted(true);
//     };
//
//     if (submitted) {
//         return (
//             <div className="page">
//                 <div className="success-message">
//                     <h2 style={{ borderBottom: "none" }}>Thank You!</h2>
//                     <p>Your message has been received, {formData.name}.</p>
//                     <button className="btn-primary"
//                         onClick={() => { setSubmitted(false); setFormData({ name: "", email: "", message: "" }); }}
//                         style={{ marginTop: "12px" }}>
//                         Send Another Message
//                     </button>
//                 </div>
//             </div>
//         );
//     }
//
//     return (
//         <div className="page">
//             <div className="section">
//                 <h2>Contact Us</h2>
//                 <p>Fill out the form below to get in touch.</p>
//                 <form onSubmit={handleSubmit} style={{ marginTop: "16px" }}>
//                     <div className="form-group">
//                         <label>Name</label>
//                         <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
//                     </div>
//                     <div className="form-group">
//                         <label>Email</label>
//                         <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" required />
//                     </div>
//                     <div className="form-group">
//                         <label>Message</label>
//                         <textarea name="message" value={formData.message} onChange={handleChange} placeholder="Your message..." required />
//                     </div>
//                     <button type="submit" className="btn-primary">Send Message</button>
//                 </form>
//             </div>
//         </div>
//     );
// }
// To add: 1) Uncomment ContactPage  2) Add { path: "#/contact", label: "Contact" } to NavBar
// 3) Add "#/contact": <ContactPage /> to Router staticRoutes

// --- EXERCISE 2: Dynamic User Pages ---
// Add users "4" and "5" to usersData and link them on the Home page.

// --- EXERCISE 3: Blog with List and Detail Pages ---
// Create blogPosts data, BlogListPage, and BlogPostPage. Routes: #/blog and #/blog/:id.

// const blogPosts = [
//     { id: "1", title: "Getting Started with React", date: "January 15, 2025",
//       content: "React is a JavaScript library for building user interfaces..." },
//     { id: "2", title: "Understanding useEffect", date: "February 3, 2025",
//       content: "The useEffect hook is one of the most important hooks in React..." },
//     { id: "3", title: "Building a Hash Router", date: "March 20, 2025",
//       content: "While most React apps use react-router-dom for routing, building your own hash-based router is a great learning exercise..." }
// ];
//
// function BlogListPage() {
//     return (
//         <div className="page">
//             <div className="section">
//                 <h2>Blog</h2>
//                 <p>Read our latest articles about React development.</p>
//                 <div style={{ marginTop: "16px" }}>
//                     {blogPosts.map(post => (
//                         <a key={post.id} href={`#/blog/${post.id}`} className="blog-link">
//                             <h3>{post.title}</h3>
//                             <span className="date">{post.date}</span>
//                         </a>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// }
//
// function BlogPostPage({ postId }) {
//     const post = blogPosts.find(p => p.id === postId);
//     if (!post) {
//         return (
//             <div className="page">
//                 <a href="#/blog" className="back-link">&larr; Back to Blog</a>
//                 <div className="section"><h2>Post Not Found</h2><p>No blog post exists with ID: {postId}</p></div>
//             </div>
//         );
//     }
//     return (
//         <div className="page">
//             <a href="#/blog" className="back-link">&larr; Back to Blog</a>
//             <div className="section">
//                 <h2 style={{ borderBottom: "none" }}>{post.title}</h2>
//                 <p style={{ color: "#666", marginBottom: "16px" }}>{post.date}</p>
//                 <p style={{ lineHeight: "1.8" }}>{post.content}</p>
//             </div>
//         </div>
//     );
// }
// To add: 1) Uncomment blogPosts, BlogListPage, BlogPostPage
// 2) Add { path: "#/blog", label: "Blog" } to NavBar
// 3) Add "#/blog": <BlogListPage /> to Router staticRoutes
// 4) Add: const blogMatch = matchRoute("#/blog/:id", hash); if (blogMatch) return <BlogPostPage postId={blogMatch.id} />;

// --- BONUS: Page Transition Animations ---
// The CSS includes a fadeIn animation. Try wrapping Router output with this component.
// function PageTransition({ children }) {
//     const [visible, setVisible] = useState(false);
//     useEffect(() => {
//         setVisible(false);
//         const timer = setTimeout(() => setVisible(true), 50);
//         return () => clearTimeout(timer);
//     }, [children]);
//     return (
//         <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(10px)", transition: "opacity 0.3s, transform 0.3s" }}>
//             {children}
//         </div>
//     );
// }

// Main App component that sets the default hash and renders the layout.
function App() {
    useEffect(() => {
        if (!window.location.hash) window.location.hash = "#/";
    }, []);

    return (
        <div>
            <div className="app-header">
                <h1>Advance 3: React Router & Navigation</h1>
                <p className="subtitle">Building multi-page apps with hash-based routing</p>
            </div>
            <NavBar />
            <div className="page-container">
                <Router />
            </div>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
