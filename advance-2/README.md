# Advance 2: Fetching Data from APIs

## Learning Objectives
- Fetch data from third-party APIs inside React components
- Implement the loading/error/data state pattern
- Use async/await inside useEffect with a wrapper function
- Display fetched data using .map() to render lists and cards
- Handle HTTP errors and network failures gracefully
- Work with free public APIs (JSONPlaceholder, Open-Meteo)

---

## Theory

### How Data Fetching Works in React

In React, data fetching is a **side effect** because it reaches outside the component to communicate with an external server. This means fetching must happen inside `useEffect`, not during rendering.

```
Component mounts
    |
    v
Initial render (shows loading state)
    |
    v
useEffect runs -> fetch() sends HTTP request
    |
    v
Server responds with data
    |
    v
setState updates loading/data/error
    |
    v
Re-render (shows data or error)
```

### The fetch() API

`fetch()` is a built-in browser function that makes HTTP requests. It returns a **Promise** that resolves to a Response object.

```jsx
fetch("https://jsonplaceholder.typicode.com/users")
    .then(response => response.json())  // Parse JSON body
    .then(data => console.log(data))    // Use the data
    .catch(error => console.error(error)); // Handle errors
```

### The Loading / Error / Data Pattern

Every data-fetching component needs to handle three states:

| State     | What to Show                        | State Value          |
|-----------|-------------------------------------|----------------------|
| Loading   | Spinner or "Loading..." text        | `loading: true`      |
| Error     | Error message with retry option     | `error: "message"`   |
| Success   | The fetched data rendered as UI     | `data: [...]`        |

```jsx
function UserList() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch("https://jsonplaceholder.typicode.com/users")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch users");
                }
                return response.json();
            })
            .then(data => {
                setUsers(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, []);

    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error: {error}</p>;
    return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

### Async/Await in useEffect

You **cannot** make the useEffect callback itself async. Instead, define an async function inside and call it immediately.

```jsx
// WRONG - useEffect cannot be async
useEffect(async () => {
    const response = await fetch(url); // DO NOT do this
}, []);

// CORRECT - async wrapper function inside useEffect
useEffect(() => {
    async function fetchData() {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error("HTTP error");
            const data = await response.json();
            setUsers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
}, []);
```

### Displaying API Data

API responses are typically arrays of objects. Use `.map()` to render each item:

```jsx
{users.map(user => (
    <div key={user.id} className="card">
        <h3>{user.name}</h3>
        <p>{user.email}</p>
        <p>{user.address.city}</p>
    </div>
))}
```

**Important:** Always provide a unique `key` prop when mapping. API data usually includes an `id` field.

### Free APIs Used in This Module

**JSONPlaceholder** (fake REST API for testing):
| Endpoint                                                    | Returns                |
|-------------------------------------------------------------|------------------------|
| `https://jsonplaceholder.typicode.com/users`                | 10 users               |
| `https://jsonplaceholder.typicode.com/posts`                | 100 posts              |
| `https://jsonplaceholder.typicode.com/photos?_limit=10`     | 10 photos              |
| `https://jsonplaceholder.typicode.com/todos?_limit=20`      | 20 todos               |

**Open-Meteo** (free weather API, no key required):
| Endpoint                                                                                     | Returns               |
|----------------------------------------------------------------------------------------------|-----------------------|
| `https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current_weather=true` | Current weather       |
| `https://geocoding-api.open-meteo.com/v1/search?name=London`                                 | City coordinates      |

### Error Handling Strategies

```jsx
// Strategy 1: Check response.ok (catches HTTP errors like 404, 500)
const response = await fetch(url);
if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
}

// Strategy 2: try/catch (catches network errors + HTTP errors)
try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Status: ${response.status}`);
    const data = await response.json();
    setData(data);
} catch (err) {
    setError(err.message); // "Failed to fetch" for network errors
}

// Strategy 3: Show a retry button on error
if (error) {
    return (
        <div>
            <p>Error: {error}</p>
            <button onClick={() => { setError(null); setLoading(true); }}>
                Retry
            </button>
        </div>
    );
}
```

---

## Exercises

### Exercise 1: Post List with Load More
Fetch posts from JSONPlaceholder in batches of 5 with a "Load More" button.

1. Fetch from `https://jsonplaceholder.typicode.com/posts?_start={start}&_limit=5`.
2. Use `page` state to track the current page in the useEffect dependency array.
3. Append new data with `setPosts(prev => [...prev, ...data])`.
4. Set `hasMore` to false when fewer than 5 posts are returned.
5. Show a loading state and handle errors.

### Exercise 2: Photo Gallery
Fetch and display 10 photos from JSONPlaceholder as a thumbnail grid.

1. Fetch from `https://jsonplaceholder.typicode.com/photos?_limit=10`.
2. Display each photo's thumbnail image and title in a grid layout.
3. Show a loading spinner while the data is being fetched.
4. Handle errors with a user-friendly error message.
5. Each photo card should show the `thumbnailUrl` as an `<img>` and the `title` below it.

### Exercise 3: Weather Display
Build a weather component using the Open-Meteo free API.

1. Fetch weather data from `https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current_weather=true`.
2. Display the current temperature, wind speed, and weather code.
3. Create a function that converts the WMO weather code to a description (0 = Clear, 1-3 = Cloudy, 45-48 = Fog, 51-55 = Drizzle, 61-65 = Rain, 71-77 = Snow, 80-82 = Showers, 95-99 = Thunderstorm).
4. Show loading and error states.
5. Add a "Refresh" button that fetches the data again.

### Exercise 4: Random Joke Fetcher
Build a component that fetches random jokes with a button.

1. Use the API: `https://official-joke-api.appspot.com/random_joke`.
2. Display the joke setup and punchline (reveal punchline on click).
3. Add a "Get New Joke" button that fetches a fresh joke.
4. Show a loading state while fetching.
5. Handle errors gracefully.

### Bonus: Searchable User Directory
Add search functionality to the UserDirectory example.

1. Start with the working UserDirectory that fetches all users on mount.
2. Add a search input above the user cards.
3. Filter the displayed users by name or email based on the search input.
4. The filtering should happen on the already-fetched data (client-side), not by making new API calls.
5. Show a "No users found" message when the search has no matches.

---

## Checklist
- [ ] I can fetch data inside useEffect and display it
- [ ] I can implement loading, error, and success states
- [ ] I can use async/await with a wrapper function inside useEffect
- [ ] I can check response.ok to catch HTTP errors
- [ ] I can display API data using .map() with unique keys
- [ ] I can handle network errors with try/catch
- [ ] I understand why fetch must be inside useEffect

---

## Tips

- **Explore the API first:** Open the API URL directly in your browser to see the JSON structure before writing code. This helps you know which properties to access.
- **Console.log the data:** Always log the API response first (`console.log(data)`) to understand the shape of the data before trying to render it.
- **Start with hardcoded data:** If the API is confusing, start by rendering hardcoded data in the right format, then replace it with the fetched data.
- **Network tab:** Use the browser DevTools Network tab to inspect the actual HTTP request, response status, and response body.
- **CORS issues:** Some APIs do not allow browser requests. If you get a CORS error, the API does not support browser-side fetching. The APIs in this module all support CORS.

---

**Previous:** [Advance 1: useEffect & Side Effects](../advance-1/README.md)
**Next:** [Advance 3: React Router & Navigation](../advance-3/README.md)
