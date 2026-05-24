# Expense Tracker
A small React Native app for tracking personal expenses — add what you spent, tag it with a category, and see where your money goes. Built for SWE201 Assignment 3.

## Domain & Entities

The app revolves around expenses, sorted into categories.

**Expense** (primary) — `id`, `title`, `amount`, `categoryId`, `date`, `note`, `userId`
**Category** (secondary) — `id`, `name`, `color`

There's also a `User` entity for sign-in (`id`, `name`, `email`, `password`).

## State Management

I went with **Zustand** for global state. Three stores live in `src/store/`: one for auth, one for expenses, one for categories. Auth state is persisted to AsyncStorage using Zustand's `persist` middleware, so you stay signed in across app restarts.

Why Zustand? It has way less boilerplate than Redux, feels cleaner than Context + useReducer for this size of app, and `persist` handles AsyncStorage rehydration in basically one line. Components read state through selectors to keep re-renders tight.

## Backend

**JSON Server** running locally on port 3001. It reads from `db.json` and gives you a full REST API for free — perfect for a course project.

### Main endpoints

| Method | URL                  | Purpose                  |
|--------|----------------------|--------------------------|
| GET    | `/expenses`          | List all expenses        |
| GET    | `/expenses?userId=1` | List expenses for a user |
| GET    | `/expenses/:id`      | Get one expense          |
| POST   | `/expenses`          | Create an expense        |
| PUT    | `/expenses/:id`      | Update an expense        |
| DELETE | `/expenses/:id`      | Delete an expense        |
| GET    | `/categories`        | List all categories      |
| GET    | `/users?email=...`   | Lookup user for login    |
| POST   | `/users`             | Create user (signup)     |

All requests and responses are JSON. The app sends a fake token in the `Authorization` header on authenticated calls.

## Setup

You'll need Node.js 18+ and the Expo Go app on your phone. Your phone and laptop need to be on the same WiFi.

### 1. Install dependencies

```bash
git clone {YOUR_REPO_URL}
cd expense-tracker
npm install
```

### 2. Point the app at your laptop's IP

Open `src/config/index.js` and replace the IP in `API_BASE_URL` with your laptop's WiFi IPv4 address.

To find it: run `ipconfig` (Windows) or `ifconfig` (Mac/Linux) and look for the address starting with `192.168.` or `10.`.

```javascript
export const API_BASE_URL = 'http://YOUR_LAPTOP_IP:3001';
```

### 3. Start the backend

```bash
npm run backend
```

Leave this running.

### 4. Start the app

In a second terminal:

```bash
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

### Demo login
Email:    demo@test.com
Password: demo123
Or create a new account from the signup screen.

## Known Limitations

- Auth is faked — JSON Server has no real authentication, so tokens are generated client-side and not actually verified by the backend.
- Passwords sit in plain text inside `db.json`. Fine for a mock backend, obviously not for production.
- The date field is just a text input expecting `YYYY-MM-DD`. A real date picker would be nicer.
- No offline support — kill the backend and the app can't do much.
- Backend runs locally only. For a demo away from your dev laptop, you'd need to deploy it somewhere like Render or Railway.
