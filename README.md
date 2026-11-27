# Moneo - Fullstack Budget Management App 💰

![dashboard](https://github.com/user-attachments/assets/fd3828ef-84e5-428e-b45a-43177d609664)

**Moneo** is a fullstack budget management app that allows users to track income, expenses, and financial goals in a structured and visually engaging way. With features like data filtering, profile customization, and real-time statistics, Moneo provides an intuitive and accessible solution for personal finance tracking.

🔗 **Live Preview**: [Moneo App](https://moneoapp.netlify.app/)

---

## Features ✨

### 📊 Budget Tracking & Statistics
- Add, edit, and delete **income** and **expenses** with categories and color tags.
- View financial **summary statistics** in real-time.
- Filter transactions by **day, month, or all time**.
- Interactive **charts** to visualize spending habits.

![expenses](https://github.com/user-attachments/assets/ea66ee47-19bb-468c-9c63-f1283e314de5)

### 🎯 Goal Management
- Set **financial goals** (e.g., savings, investments, travel budget).
- Mark goals as **completed** and track progress.
- Assign **custom icons** and colors for clarity.

![goals](https://github.com/user-attachments/assets/54f42fad-328a-4ee7-88fa-884be958a97d)

### 👤 User Profile & Customization
- **Generate avatars** using [Dicebear API](https://dicebear.com/).
- Change **profile name, avatar, and preferred language**.
- Secure authentication with JWT tokens.

![account](https://github.com/user-attachments/assets/297fd837-4582-4c31-97a5-7d8a06b47497)

### 🌍 Multi-Language Support
- **i18next integration** for language switching.
- Supports **English, Russian, and German**.

![register](https://github.com/user-attachments/assets/522838c2-c122-4dd1-83c3-fba5203d237c)

---

## Tech Stack 🛠️

### **Frontend** (React + Vite + TypeScript)
- **React 19** - UI components and state management
- **React Query** - Data fetching and caching
- **Redux Toolkit** - Global state management
- **React Router** - Client-side navigation
- **Tailwind CSS & MUI** - Modern UI styling
- **AG Grid & AG Charts** - Advanced table and chart visualization
- **i18next** - Multi-language support
- **Dicebear API** - Avatar generation

![income](https://github.com/user-attachments/assets/c1126dac-93f1-4356-8e50-ae7132943927)

### **Backend** (Node.js + Express + MongoDB)
- **Express.js** - REST API for CRUD operations
- **MongoDB & Mongoose** - NoSQL database and schema modeling
- **JWT Authentication** - Secure user login
- **bcrypt.js** - Password hashing
- **CORS & dotenv** - Security and environment management

---

Enjoy using **Moneo** for managing your finances effectively! 🚀

---

🔗 **Live Preview**: [Moneo App](https://moneoapp.netlify.app/)



## Backend setup and availability

Use Node.js 22 or newer. Copy `backend/.env.example` to `backend/.env` and
configure `MONGO_URI` and `JWT_SECRET`, then run:

```sh
cd backend
npm ci
npm test
npm start
```

On Render, keep those values in the service's Environment settings, use
`backend` as the root directory, `npm ci` as the build command, and `npm start`
as the start command. Set the Health Check Path to `/healthz`.

The server connects to MongoDB before listening. It retries initial connection
failures five times, with a five-second pause between attempts, and exits with
an error if it cannot connect. This lets the host restart a failed process.
After a connection drops, Mongoose reconnects automatically; API routes and
health checks return HTTP 503 with `Retry-After: 5` while disconnected.

If Atlas was paused after inactivity, resume the existing cluster in Atlas and
wait for its connection hostname to resolve before restarting the Render service.
A `querySrv ENOTFOUND` error refers to DNS resolution, while a
`users.findOne() buffering timed out` error means a query ran without a database
connection. See the [Mongoose connection documentation](https://mongoosejs.com/docs/connections.html)
for initial connection and reconnection behavior. Preserve the database name in
the existing connection URI: a URI without a database path uses `test`, which is
where this project's existing collections were created.

Environment files contain credentials and are excluded from Git; only the
placeholder `.env.example` is tracked.
