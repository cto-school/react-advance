# Advance 5: Final Project - Expense Tracker

## Learning Objectives
- Build a complete, working React application from scratch
- Combine all advance concepts: useEffect, data fetching patterns, hash routing, auth
- Implement CRUD operations (Create, Read, Delete) with localStorage persistence
- Process and display data using array methods (reduce, filter, sort, map)
- Organize code into well-structured, reusable components
- Handle forms, validation, and user feedback

---

## Project Overview

The Expense Tracker is a single-page application that lets users track their daily expenses. It includes authentication (simulated with localStorage), a dashboard with spending summaries, the ability to add and delete expenses, and filtering/sorting tools.

This project ties together every concept from the Advance React course:

| Feature                  | Concept Used              | From Module   |
|--------------------------|---------------------------|---------------|
| Side effects on mount    | `useEffect`               | Advance 1     |
| Loading data patterns    | Fetch / async patterns    | Advance 2     |
| Page navigation          | Hash-based routing        | Advance 3     |
| Auth gate (login wall)   | Authentication state      | Advance 4     |
| Data persistence         | `localStorage`            | Advance 1 + 4 |
| Form handling            | Controlled components     | Basic 3 + 5   |
| List rendering           | `.map()` with keys        | Basic 1 + 4   |
| Conditional rendering    | Ternary / `&&` operator   | Basic 4       |

---

## Features

| Feature              | Description                                               |
|----------------------|-----------------------------------------------------------|
| Simulated Auth       | Login/register with localStorage (no backend required)    |
| Add Expense          | Form with amount, category, description, and date         |
| Delete Expense       | Remove any expense with a delete button                   |
| Dashboard            | Total spending, category breakdown, recent expenses       |
| Category Filter      | View expenses from a single category or all categories    |
| Search               | Filter expenses by typing a description keyword           |
| Sort                 | Sort expenses by date (newest first) or amount (highest)  |
| Data Persistence     | All data saved to localStorage and restored on reload     |
| Responsive Design    | Works on desktop and mobile screens                       |

---

## Component Architecture

```
App
 |-- LoginPage          (auth gate - shown when not logged in)
 |-- Navigation         (hash-based nav bar - shown when logged in)
 |-- Dashboard          (summary stats and recent expenses)
 |     |-- StatCard     (reusable stat display)
 |-- ExpenseForm        (add new expense form)
 |-- ExpenseList        (all expenses with filters)
 |     |-- ExpenseItem  (single expense row with delete)
```

### Component Responsibilities

| Component      | State Owned                            | Props Received                    |
|----------------|----------------------------------------|-----------------------------------|
| `App`          | user, expenses, currentPage            | none                              |
| `LoginPage`    | email, password, name, isRegistering   | onLogin                           |
| `Navigation`   | none                                   | currentPage, user, onLogout       |
| `Dashboard`    | none                                   | expenses                          |
| `ExpenseForm`  | amount, category, description, date    | onAddExpense                      |
| `ExpenseList`  | search, filterCategory, sortBy         | expenses, onDeleteExpense         |
| `ExpenseItem`  | none                                   | expense, onDelete                 |

---

## State Management Approach

All expense data lives in the `App` component and flows down via props:

```
App (owns: user, expenses)
  |-- passes expenses to Dashboard (read-only display)
  |-- passes onAddExpense to ExpenseForm (child calls parent function)
  |-- passes expenses + onDeleteExpense to ExpenseList (display + delete)
```

Data is synced to localStorage on every change:

```jsx
// Save to localStorage whenever expenses change
React.useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
}, [expenses]);
```

---

## Data Structure

Each expense object has this shape:

```javascript
{
    id: 1706540000000,           // Date.now() - unique identifier
    amount: 25.50,               // number - expense amount
    category: "Food",            // string - one of the predefined categories
    description: "Lunch at restaurant",  // string - what the expense was for
    date: "2024-01-15",          // string - YYYY-MM-DD format
    createdBy: "user@email.com"  // string - the logged-in user's email
}
```

Categories: `Food`, `Transport`, `Entertainment`, `Bills`, `Shopping`, `Other`

---

## Getting Started

1. Open `index.html` in your browser. No build tools or server needed.
2. Register with any name, email, and password (stored in localStorage only).
3. Login with the same credentials.
4. Start adding expenses and exploring the dashboard.
5. Open the browser console to see data flow logs.

---

## Exercises

### Exercise 1: Explore the App
1. Add at least 5 expenses across different categories.
2. Check the dashboard totals and category breakdown.
3. Use the category filter and search on the All Expenses page.
4. Refresh the page and confirm all data persists.
5. Open DevTools > Application > localStorage to inspect stored data.

### Exercise 2: Edit Expense (Code Challenge)
1. Add an "Edit" button to each ExpenseItem.
2. Clicking Edit should populate the ExpenseForm with that expense's data.
3. Change the form's submit button text to "Update Expense".
4. On submit, update the expense in the array instead of adding a new one.
5. Reset the form back to "Add Expense" mode after updating.

### Exercise 3: Export to CSV (Advanced)
1. Add an "Export CSV" button to the ExpenseList page.
2. Generate a CSV string with headers: Date, Category, Description, Amount.
3. Create a Blob and trigger a file download.
4. Test that the downloaded file opens correctly in a spreadsheet application.

### Exercise 4: Monthly Budget (Advanced)
1. Add a budget input field on the Dashboard (saved to localStorage).
2. Show a progress bar comparing total spending to the budget.
3. Change the bar color to red when spending exceeds the budget.
4. Display a warning message when the user is over budget.

---

## Bonus Challenges

| Challenge                        | Points | Difficulty |
|----------------------------------|--------|------------|
| Edit existing expenses           | 20     | Medium     |
| Export expenses as CSV           | 15     | Medium     |
| Monthly budget with progress bar | 20     | Medium     |
| Date range filter (from/to)      | 15     | Medium     |
| Recurring expenses               | 25     | Hard       |
| Charts using CSS bar graph       | 20     | Medium     |
| Multiple user support            | 25     | Hard       |
| Undo delete (with timeout)       | 15     | Medium     |

---

## Completion Checklist
- [ ] I can login and logout with simulated authentication
- [ ] I can add new expenses with all required fields
- [ ] I can delete expenses and see totals update
- [ ] The dashboard shows correct totals and category breakdown
- [ ] Category filter correctly shows only matching expenses
- [ ] Search filters expenses by description text
- [ ] Sort works by both date and amount
- [ ] All data persists after page refresh (localStorage)
- [ ] I understand how all components communicate via props
- [ ] I can explain how useEffect syncs state to localStorage
- [ ] I understand the hash-based routing for page navigation

---

## What You Have Learned (Course Summary)

| Module    | Topic                          | Used In This Project                      |
|-----------|--------------------------------|-------------------------------------------|
| Advance 1 | useEffect & Side Effects      | Loading data on mount, syncing localStorage |
| Advance 2 | Fetching Data                 | Data patterns (load, process, display)    |
| Advance 3 | Hash-Based Routing            | Navigation between Dashboard, Form, List  |
| Advance 4 | Authentication                | Login gate, user state, protected pages   |
| Basic 1   | JSX & Components              | Every component in the app                |
| Basic 2   | Props & Data Flow             | Passing data and callbacks between components |
| Basic 3   | State & Events                | useState for forms, filters, expenses     |
| Basic 4   | Conditional Rendering & Lists | Showing/hiding UI, rendering expense lists |
| Basic 5   | Forms & Refs                  | Expense form with validation              |

---

## Tips

- **Start by reading App.** The App component is the entry point. Follow the data flow from there.
- **Check localStorage often.** Open DevTools > Application > Local Storage to see what is saved.
- **Console is your friend.** The app logs key actions. Watch the console as you interact.
- **Break things on purpose.** Delete localStorage data, remove a component, change a prop name. See what breaks and understand why.
- **Build on top of this.** This project is a foundation. Add your own features to practice.

---

**Previous:** [Advance 4: Authentication with React & Flask](../advance-4/README.md)
