const { useState, useEffect } = React;

// --- EXAMPLE: Document Title Updater ---
// useEffect with [count] dependency updates document.title when count changes.

function DocumentTitle() {
    const [count, setCount] = useState(0);

    // Runs every time count changes
    useEffect(() => {
        document.title = `Count: ${count}`;
    }, [count]);

    return (
        <div className="section">
            <h2>Example: Document Title Updater</h2>
            <p>
                Click the button and watch the <strong>browser tab title</strong> change
                to show the current count.
            </p>
            <div className="example-output">
                <div className="counter-display" style={{ color: "#0f3460" }}>
                    {count}
                </div>
                <div className="counter-buttons">
                    <button className="btn-primary" onClick={() => setCount(count + 1)}>
                        + Increment
                    </button>
                    <button className="btn-reset" onClick={() => setCount(0)}>
                        Reset
                    </button>
                </div>
                <div className="info-box">
                    <strong>How it works:</strong> <code>useEffect(() =&gt; {"{...}"}, [count])</code> runs
                    the effect every time <code>count</code> changes. Inside, we set <code>document.title</code>.
                </div>
            </div>
        </div>
    );
}

// --- EXERCISE: Timer with Start/Stop ---
// Use setInterval inside useEffect with [isRunning] dependency.
// Return a cleanup function that calls clearInterval.
// State: seconds (number), isRunning (boolean).
// Helper: formatTime(totalSeconds) converts to "MM:SS" format.

function Timer() {
    return (
        <div className="section exercise">
            <h2>Exercise: Timer with Start/Stop</h2>
            <p>Build a timer that counts up every second with start/stop controls.</p>
            <div className="example-output">
                <div className="note">
                    Use <code>setInterval</code> inside <code>useEffect</code> with <code>[isRunning]</code> dependency.
                    Return a cleanup function that calls <code>clearInterval</code>.
                    Use <code>setSeconds(prev =&gt; prev + 1)</code> to avoid stale closures.
                </div>
            </div>
        </div>
    );
}

// --- EXERCISE: Mouse Position Tracker ---
// Track mouse position with addEventListener/removeEventListener in useEffect.
// State: position {x, y}, isTracking (boolean).

function MouseTracker() {
    return (
        <div className="section exercise">
            <h2>Exercise: Mouse Position Tracker</h2>
            <p>Track and display the mouse cursor's X,Y position in real-time.</p>
            <div className="example-output">
                <div className="note">
                    Use <code>window.addEventListener("mousemove", handler)</code> inside <code>useEffect</code>.
                    Return a cleanup function that calls <code>removeEventListener</code>.
                    Add a toggle button to start/stop tracking.
                </div>
            </div>
        </div>
    );
}

// --- EXERCISE: Live Clock ---
// Use setInterval + new Date() to show current time updating every second.
// State: time (Date object). Display with toLocaleTimeString().

function LiveClock() {
    return (
        <div className="section exercise">
            <h2>Exercise: Live Clock</h2>
            <p>Build a clock that displays the current time and updates every second.</p>
            <div className="example-output">
                <div className="note">
                    Use <code>useState(new Date())</code> and <code>setInterval</code> inside{" "}
                    <code>useEffect</code> with empty <code>[]</code> dependency.
                    Clean up the interval on unmount.
                </div>
            </div>
        </div>
    );
}

// --- EXERCISE: Mount/Unmount Logger ---
// Create a child component that logs mount/unmount to console using useEffect with [].
// Parent has a button to show/hide the child.

function MountLogger() {
    return (
        <div className="section exercise">
            <h2>Exercise: Mount/Unmount Logger</h2>
            <p>
                Build a parent with a button that shows/hides a child component.
                The child should log to the console when it mounts and unmounts.
            </p>
            <div className="example-output">
                <div className="note">
                    Create a ChildComponent with <code>useEffect(() =&gt; {"{ ... return () => ... }"}, [])</code>.
                    Use <code>{"showChild && <ChildComponent />"}</code> for conditional rendering.
                </div>
            </div>
        </div>
    );
}

// --- EXERCISE: Typing Indicator ---
// Show "User is typing..." for 1 second after each keystroke using setTimeout + cleanup.
// State: text (string), isTyping (boolean). Dependencies: [isTyping, text].

function TypingIndicator() {
    return (
        <div className="section exercise">
            <h2>Exercise: Typing Indicator</h2>
            <p>
                Build an input that shows "User is typing..." for 1 second after each
                keystroke. The indicator disappears when typing stops.
            </p>
            <div className="example-output">
                <div className="note">
                    Use <code>setTimeout</code> inside <code>useEffect</code> with <code>[isTyping, text]</code> dependency.
                    Return a cleanup function that calls <code>clearTimeout</code> to reset the timer on each keystroke.
                </div>
            </div>
        </div>
    );
}

// --- BONUS EXERCISE: localStorage Sync ---
// Build a text input that persists across page refreshes using localStorage.
// Initialize with localStorage.getItem, save with useEffect on text change.

function LocalStorageSync() {
    return (
        <div className="section exercise">
            <h2>Bonus: localStorage Sync</h2>
            <p>
                Build a text input that persists across page refreshes using{" "}
                <code>localStorage</code>.
            </p>
            <div className="example-output">
                <div className="note">
                    Initialize with <code>{"useState(() => localStorage.getItem(\"savedText\") || \"\")"}</code>.
                    Use <code>useEffect</code> with <code>[text]</code> to save on changes. Add a Clear button.
                </div>
            </div>
        </div>
    );
}

// --- APP ---
function App() {
    return (
        <div>
            <DocumentTitle />

            <h2 style={{
                textAlign: "center",
                color: "#0f3460",
                margin: "32px 0 16px",
                fontSize: "1.5rem"
            }}>
                Exercises - Your Turn!
            </h2>
            <Timer />
            <MouseTracker />
            <LiveClock />
            <MountLogger />
            <TypingIndicator />
            <LocalStorageSync />
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
