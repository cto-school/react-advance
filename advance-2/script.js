const { useState, useEffect } = React;

// --- EXAMPLE: User Directory ---
// Fetch in useEffect, loading/error/data pattern, display with .map().

function UserDirectory() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch users once on mount
    useEffect(() => {
        async function fetchUsers() {
            try {
                const response = await fetch("https://jsonplaceholder.typicode.com/users");
                if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
                const data = await response.json();
                setUsers(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchUsers();
    }, []);

    if (loading) {
        return (
            <div className="section">
                <h2>Example: User Directory</h2>
                <div className="loading-spinner">Loading users...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="section">
                <h2>Example: User Directory</h2>
                <div className="error-message">
                    <p>Failed to load users: {error}</p>
                    <button className="btn-primary" onClick={() => window.location.reload()}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="section">
            <h2>Example: User Directory</h2>
            <p>
                Fetched <strong>{users.length} users</strong> from the JSONPlaceholder API.
                Each card shows the user's name, email, and city.
            </p>
            <div className="card-grid">
                {users.map(user => (
                    <div key={user.id} className="user-card">
                        <h3>{user.name}</h3>
                        <p className="email">{user.email}</p>
                        <p className="city">{user.address.city}</p>
                        <p style={{ fontSize: "0.8rem", color: "#999", marginTop: "4px" }}>
                            @{user.username}
                        </p>
                    </div>
                ))}
            </div>
            <div className="info-box" style={{ marginTop: "16px" }}>
                <strong>Pattern used:</strong> Three state variables (<code>users</code>,{" "}
                <code>loading</code>, <code>error</code>) handle all possible states.
                The async function is defined inside useEffect and called immediately.
            </div>
        </div>
    );
}

// --- EXERCISE: Post List with Pagination ---
// Fetch posts in batches with _start/_limit params.
// State: posts (array), loading, error, page (number), hasMore (boolean).
// Append new data with setPosts(prev => [...prev, ...data]).

function PostList() {
    return (
        <div className="section exercise">
            <h2>Exercise: Post List with Load More</h2>
            <p>
                Fetch posts from JSONPlaceholder in batches of 5. Click "Load More"
                to append the next batch.
            </p>
            <div className="example-output">
                <div className="note">
                    Fetch from <code>{"https://jsonplaceholder.typicode.com/posts?_start={start}&_limit=5"}</code>.
                    Use <code>page</code> state in the useEffect dependency array.
                    Append with <code>{"setPosts(prev => [...prev, ...data])"}</code>.
                    Set <code>hasMore</code> to false when fewer than 5 posts are returned.
                </div>
            </div>
        </div>
    );
}

// Helper: converts WMO weather code to description
function getWeatherDescription(code) {
    if (code === 0) return "Clear sky";
    if (code <= 3) return "Partly cloudy";
    if (code <= 48) return "Fog";
    if (code <= 55) return "Drizzle";
    if (code <= 65) return "Rain";
    if (code <= 77) return "Snow";
    if (code <= 82) return "Showers";
    if (code <= 99) return "Thunderstorm";
    return "Unknown";
}

// --- EXERCISE: Photo Gallery ---
// Fetch 10 photos from JSONPlaceholder and display as a thumbnail grid.
// Use loading/error/data pattern.

function PhotoGallery() {
    return (
        <div className="section exercise">
            <h2>Exercise: Photo Gallery</h2>
            <p>
                Fetch 10 photos from JSONPlaceholder and display them in a thumbnail grid.
                Show loading and error states.
            </p>
            <div className="example-output">
                <div className="note">
                    Fetch from <code>https://jsonplaceholder.typicode.com/photos?_limit=10</code>.
                    Use <code>thumbnailUrl</code> for the image source and <code>title</code> for the caption.
                </div>
            </div>
        </div>
    );
}

// --- EXERCISE: Weather Display ---
// Fetch weather from Open-Meteo API. Use getWeatherDescription() helper above.
// Add a Refresh button that re-fetches data.

function WeatherDisplay() {
    return (
        <div className="section exercise">
            <h2>Exercise: Weather Display</h2>
            <p>
                Fetch current weather for Berlin from the Open-Meteo API and display
                temperature, wind speed, and conditions. Add a Refresh button.
            </p>
            <div className="example-output">
                <div className="note">
                    Fetch from <code>https://api.open-meteo.com/v1/forecast?latitude=52.52&amp;longitude=13.41&amp;current_weather=true</code>.
                    Use the <code>getWeatherDescription()</code> function above to convert the weather code.
                </div>
            </div>
        </div>
    );
}

// --- EXERCISE: Random Joke Fetcher ---
// Fetch a joke, show setup, reveal punchline on click.
// Add a "Get New Joke" button.

function JokeFetcher() {
    return (
        <div className="section exercise">
            <h2>Exercise: Random Joke Fetcher</h2>
            <p>
                Fetch a random joke from an API. Click to reveal the punchline,
                and use the button to get a new joke.
            </p>
            <div className="example-output">
                <div className="note">
                    Fetch from <code>https://official-joke-api.appspot.com/random_joke</code>.
                    The response has <code>setup</code> and <code>punchline</code> fields.
                    Use a <code>showPunchline</code> state to toggle visibility.
                </div>
            </div>
        </div>
    );
}

// --- BONUS EXERCISE: Searchable User Directory ---
// Fetch all users on mount, then filter client-side by name or email.

function SearchableUsers() {
    return (
        <div className="section exercise">
            <h2>Bonus: Searchable User Directory</h2>
            <p>
                Fetch all users on mount, then add a search input to filter them
                by name or email. Filtering happens on already-fetched data (no new API calls).
            </p>
            <div className="example-output">
                <div className="note">
                    Use <code>.filter()</code> on the fetched users array.
                    Match against <code>user.name</code> and <code>user.email</code> with
                    <code>.toLowerCase().includes(searchTerm)</code>.
                </div>
            </div>
        </div>
    );
}

// --- APP ---
function App() {
    return (
        <div>
            <UserDirectory />

            <h2 style={{
                textAlign: "center",
                color: "#0f3460",
                margin: "32px 0 16px",
                fontSize: "1.5rem"
            }}>
                Exercises - Your Turn!
            </h2>
            <PostList />
            <PhotoGallery />
            <WeatherDisplay />
            <JokeFetcher />
            <SearchableUsers />
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
