# TrackerHub - Job Application & Interview Tracker

TrackerHub is a production-quality, responsive MERN-stack application that empowers developers, managers, and job seekers to organize their job applications, track scheduled interview rounds, analyze pipeline metrics, and visual pipeline lanes using a Kanban drag-and-drop board.

---

## 🌟 Key Features

1. **Analytical Dashboard Overview**: Displays high-level stats cards (total applications, active pipelines, offers, rejections) and visualizes data using Recharts (pie/bar/line distributions).
2. **Interactive Kanban Board**: Visualizes application stages in status columns. Supports seamless drag-and-drop transitions (updates backend in real-time).
3. **Application CRUD & Filtering**: Structured tabular management with keyword search, pagination, status/type filters, and detailed forms.
4. **Interview Round Tracking**: Schedule, edit, and cascade-remove rounds linked to specific job cards. Shows upcoming interviews chronologically.
5. **Secure Authentication**: Register and log in securely with password hashing (bcryptjs) and JWT state verification.
6. **Dual Mode Backend Fallback**: Detects if MongoDB is running locally. If not, it falls back to an **In-Memory JavaScript Repository** so you can run and test the complete application instantly with zero configuration!

---

## 🛠️ Technology Stack

### Frontend
- **React.js & Router**: Modern functional hooks and layout routing.
- **Tailwind CSS**: Glassmorphic panels, responsive grids, and clean color systems.
- **React Hook Form**: Form inputs handler and field validation rules.
- **Recharts**: Responsive SVGs rendering pipeline history.
- **hello-pangea/dnd**: Fluid drag-and-drop mechanics.
- **Axios**: Custom service client with token interceptors.

### Backend
- **Node.js & Express**: MVC layered architecture.
- **Mongoose**: Schemas, indexes, and validation rules.
- **JWT & bcryptjs**: Hashing credentials and securing tokens.
- **Helmet & Rate Limiters**: Securing HTTP headers and preventing API abuse.

---

## 📁 System Architecture

```
job-tracker/
├── backend/                  # Express REST API
│   ├── config/               # Database connection configurations
│   ├── controllers/          # Business logic handlers
│   ├── middleware/           # Security, auth, and error handling
│   ├── models/               # Mongoose MongoDB models
│   ├── routes/               # Express routing pathways
│   ├── utils/                # In-memory repository fallbacks and error helpers
│   └── validators/           # express-validator payload checks
└── frontend/                 # React SPA
    ├── src/
    │   ├── components/       # Reusable atomic buttons, inputs, modals, alerts
    │   ├── context/          # Global Auth and Toast contexts
    │   ├── hooks/            # Custom hooks (e.g. useDebounce)
    │   ├── layouts/          # Navbars, Sidebars, layout grids
    │   ├── pages/            # Dashboard, Kanban, Applications list views
    │   └── services/         # Axios config layer
```

---

## 🚀 Installation & Local Run

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- MongoDB (optional, the system automatically falls back to an in-memory test DB if MongoDB is unreachable)

### 1. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up the `.env` file:
   Make a copy of `backend/.env` (or configure it using the template):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/job-tracker
   JWT_SECRET=supersecretjwtkey12345!@#$
   JWT_EXPIRE=7d
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173` to test.

---

## 🔌 API Endpoints Documentation

All requests return a consistent JSON schema:
- **Success**: `{ success: true, data: {...}, message: "Success info" }`
- **Error**: `{ success: false, message: "Error description", errors: [...] }`

### 1. Authentication
- `POST /api/auth/register` (Public) - Create user credentials.
- `POST /api/auth/login` (Public) - Log in and retrieve JWT.
- `GET /api/auth/me` (Protected) - Verify session and load details.

### 2. Job Applications
- `GET /api/applications` (Protected) - Query applications. Supports `?search=google`, `?status=Applied`, `?jobType=Remote`, `?sort=oldest`, and `?page=1&limit=8`.
- `POST /api/applications` (Protected) - Add application.
- `GET /api/applications/:id` (Protected) - Fetch detailed application attributes.
- `PUT /api/applications/:id` (Protected) - Edit application details.
- `DELETE /api/applications/:id` (Protected) - Cascades deletion (deletes linked interviews).

### 3. Interviews
- `GET /api/interviews` (Protected) - Fetch user interviews. Use `?jobApplicationId=:id` or `?upcoming=true`.
- `POST /api/interviews` (Protected) - Register interview round.
- `PUT /api/interviews/:id` (Protected) - Edit interview round.
- `DELETE /api/interviews/:id` (Protected) - Remove specific interview round.

### 4. Analytics Dashboard
- `GET /api/dashboard/stats` (Protected) - Fetches aggregates (total apps, pipeline splits, chart arrays, and upcoming timeline calendar items).

---

## 🧪 Postman API Testing Instructions

Import a request payload into Postman using these guides:

1. **User Registration**
   - **Method**: `POST`
   - **URL**: `http://localhost:5000/api/auth/register`
   - **Body (JSON)**:
     ```json
     {
       "name": "Jane Doe",
       "email": "jane@example.com",
       "password": "securepassword123"
     }
     ```
2. **User Login**
   - **Method**: `POST`
   - **URL**: `http://localhost:5000/api/auth/login`
   - **Body (JSON)**:
     ```json
     {
       "email": "jane@example.com",
       "password": "securepassword123"
     }
     ```
   - **Action**: Copy the returned `token` string.
3. **Protected Requests (e.g. Fetch Stats)**
   - **Method**: `GET`
   - **URL**: `http://localhost:5000/api/dashboard/stats`
   - **Auth Tab**: Select **Bearer Token** and paste the copied `token`.
4. **Create Application**
   - **Method**: `POST`
   - **URL**: `http://localhost:5000/api/applications`
   - **Body (JSON)**:
     ```json
     {
       "company": "Netflix",
       "jobTitle": "Senior Software Engineer",
       "location": "Los Gatos, CA",
       "jobType": "Full-time",
       "status": "Applied",
       "salary": "$200,000 - $250,000",
       "jobUrl": "https://netflix.com/careers"
     }
     ```

---

## 🌐 Production Deployment

- **Database**: Host your database cluster on [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database).
- **Backend**: Host the API server on [Render](https://render.com/), [Railway](https://railway.app/), or [Heroku]. Add your environmental variables (`MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`) in their project settings.
- **Frontend**: Deploy the static frontend bundle (run `npm run build` in `frontend/`) to [Vercel](https://vercel.com/), [Netlify](https://www.netlify.com/), or [GitHub Pages]. Configure the `VITE_API_URL` variable to point to your hosted backend API URL.
