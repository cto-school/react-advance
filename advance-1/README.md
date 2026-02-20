# Advance 1: useEffect & Side Effects

## Learning Objectives
- Understand what side effects are and why they need special handling in React
- Use the `useEffect` hook to run code after rendering
- Control when effects run using the dependency array
- Write cleanup functions to prevent memory leaks
- Build common patterns: timers, event listeners, document title updates
- Follow the Rules of Hooks

---

## Theory

### What Are Side Effects?

A **side effect** is any operation that reaches outside the component's rendering logic. React components should be pure functions during rendering -- given the same props and state, they return the same JSX. Anything else is a side effect.

| Pure (Rendering)              | Side Effect (useEffect)              |
|-------------------------------|--------------------------------------|
| Calculating values            | Fetching data from an API            |
| Transforming data             | Setting up a timer (setInterval)     |
| Returning JSX                 | Adding an event listener             |
| Reading props and state       | Updating the document title          |
| Conditional rendering         | Writing to localStorage              |
| Mapping arrays to elements    | Logging to the console               |

### The useEffect Hook

`useEffect` tells React to run a function **after** the component renders. It is the primary tool for handling side effects in functional components.

```jsx
useEffect(() => {
    // This code runs AFTER the component renders
    document.title = `Count: ${count}`;
}, [count]);
//  ^^^^^
//  dependency array
```

### useEffect Lifecycle

```
Component mounts
    |
    v
Initial render (JSX painted to screen)
    |
    v
useEffect runs (after paint)
    |
    v
State or prop changes
    |
    v
Re-render (new JSX painted)
    |
    v
Cleanup of PREVIOUS effect runs (if cleanup exists)
    |
    v
useEffect runs again (if dependencies changed)
    |
    v
Component unmounts
    |
    v
Final cleanup runs
```

### The Dependency Array (3 Variants)

The dependency array is the second argument to `useEffect`. It controls **when** the effect re-runs.

| Variant                          | Syntax                          | When It Runs                        |
|----------------------------------|---------------------------------|-------------------------------------|
| No dependency array              | `useEffect(() => {})`           | After **every** render              |
| Empty dependency array           | `useEffect(() => {}, [])`       | Only **once** on mount              |
| With dependencies                | `useEffect(() => {}, [a, b])`   | On mount + when `a` or `b` change   |

```jsx
// Variant 1: Runs after EVERY render (rarely needed)
useEffect(() => {
    console.log("Rendered!");
});

// Variant 2: Runs ONCE on mount (good for initial setup)
useEffect(() => {
    console.log("Component mounted!");
}, []);

// Variant 3: Runs when 'count' changes (most common)
useEffect(() => {
    document.title = `Count: ${count}`;
}, [count]);
```

### Cleanup Functions

Some side effects need to be **cleaned up** to prevent memory leaks. The cleanup function runs:
1. Before the effect re-runs (when dependencies change)
2. When the component unmounts (is removed from the page)

```jsx
useEffect(() => {
    // SETUP: Start the interval
    const intervalId = setInterval(() => {
        console.log("Tick!");
    }, 1000);

    // CLEANUP: Stop the interval
    return () => {
        clearInterval(intervalId);
        console.log("Interval cleared!");
    };
}, []);
```

### Common useEffect Patterns

**Pattern 1: Document Title**
```jsx
useEffect(() => {
    document.title = `You have ${count} notifications`;
}, [count]);
```

**Pattern 2: Timer / Interval**
```jsx
useEffect(() => {
    const id = setInterval(() => {
        setSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(id);
}, []);
```

**Pattern 3: Event Listener**
```jsx
useEffect(() => {
    const handleResize = () => {
        setWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
}, []);
```

**Pattern 4: Debounced Value**
```jsx
useEffect(() => {
    const timer = setTimeout(() => {
        setDebouncedValue(inputValue);
    }, 500);
    return () => clearTimeout(timer);
}, [inputValue]);
```

### Rules of Hooks

1. **Only call hooks at the top level** -- not inside loops, conditions, or nested functions.
2. **Only call hooks from React function components** or custom hooks -- not from regular JavaScript functions.

```jsx
// CORRECT
function MyComponent() {
    const [count, setCount] = useState(0);
    useEffect(() => { /* ... */ }, []);
    return <div>{count}</div>;
}

// WRONG - hook inside a condition
function MyComponent() {
    if (someCondition) {
        useEffect(() => { /* ... */ }, []); // This breaks React!
    }
}
```

---

## Exercises

### Exercise 1: Timer with Start/Stop
Build a timer that counts up every second with start/stop controls.

1. Create state for `seconds` (number) and `isRunning` (boolean).
2. Use `setInterval` inside `useEffect` with `[isRunning]` dependency.
3. Return a cleanup function that calls `clearInterval`.
4. Use `setSeconds(prev => prev + 1)` to avoid stale closures.
5. Create a `formatTime(totalSeconds)` helper that converts to "MM:SS" format.

### Exercise 2: Mouse Position Tracker
Track and display the mouse cursor's X,Y position in real-time.

1. Create state for `position` with `{x: 0, y: 0}` and `isTracking` (boolean).
2. Use `window.addEventListener("mousemove", handler)` inside `useEffect`.
3. Return a cleanup function that calls `removeEventListener`.
4. Add a toggle button to start and stop tracking.
5. Display the X and Y coordinates in a styled box.

### Exercise 3: Live Clock
Build a component that shows the current time updating every second.

1. Create a state variable for the current time using `new Date()`.
2. Set up a `useEffect` with `setInterval` to update the time every 1000ms.
3. Display the time using `toLocaleTimeString()`.
4. Clean up the interval when the component unmounts.
5. The clock should start immediately and keep ticking.

### Exercise 4: Mount/Unmount Logger
Create a component that logs its lifecycle to the console.

1. Create a component that logs `"Component mounted!"` on mount.
2. Return a cleanup function that logs `"Component unmounted!"`.
3. Wrap it in a parent component with a button to show/hide the child.
4. Click the button and watch the console to verify both messages appear.
5. Understand the mount and unmount lifecycle through observation.

### Exercise 5: Typing Indicator
Build a component that shows "User is typing..." for 1 second after each keystroke.

1. Create state for the input value and a boolean `isTyping`.
2. When the user types, set `isTyping` to `true`.
3. Use `useEffect` with a `setTimeout` to set `isTyping` back to `false` after 1000ms.
4. Clean up the timeout when the input changes or on unmount.
5. Display a "User is typing..." message only when `isTyping` is true.

### Bonus: localStorage Sync
Build a custom hook that saves state to localStorage whenever it changes.

1. Create a text input whose value persists across page refreshes.
2. Initialize state by reading from `localStorage.getItem("savedText")`.
3. Use `useEffect` to call `localStorage.setItem("savedText", text)` whenever the text changes.
4. Add a "Clear" button that resets both the state and the localStorage value.
5. Test by typing something, refreshing the page, and seeing the value restored.

---

## Checklist
- [ ] I can explain what a side effect is and give 3 examples
- [ ] I can use useEffect with no array, empty array, and dependency array
- [ ] I can set up and clean up a setInterval timer
- [ ] I can add and remove event listeners in useEffect
- [ ] I can update the document title in response to state changes
- [ ] I understand why cleanup functions are necessary
- [ ] I know the Rules of Hooks and can follow them

---

## Tips

- **Debugging effects:** Add `console.log("Effect ran")` as the first line of your effect to see exactly when it executes.
- **Stale closures:** If your effect uses state but the dependency array is empty, the effect will always see the initial state value. Include the state in the dependency array or use the functional updater form (`setCount(prev => prev + 1)`).
- **Strict Mode double-run:** In React 18 Strict Mode (development only), effects run twice on mount to help you find missing cleanups. This is expected and does not happen in production.
- **Multiple effects:** You can use multiple `useEffect` calls in one component to separate unrelated logic, rather than putting everything in a single effect.

---

**Previous:** [Homework: React Todo App](../../basic/homework/README.md)
**Next:** [Advance 2: Fetching Data from APIs](../advance-2/README.md)
