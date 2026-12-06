# Project Camp Backend

A RESTful backend API for collaborative project management. Teams can create projects, manage tasks and subtasks, keep project notes, and control access through role-based permissions.

> **Learning project.** Backend only, with no frontend. Built to practice REST API design, authentication, RBAC, and API testing with Postman.

---

## Features

- **Authentication**: register, login, logout, JWT access and refresh tokens, email verification, password reset
- **Projects**: create, update, delete, and view projects
- **Members and roles**: add members to a project and assign roles
- **Tasks**: full CRUD, status tracking, assignment, optional file attachments
- **Subtasks**: break tasks into smaller items that members can mark complete
- **Project notes**: create and manage notes per project
- **Role-based access control (RBAC)**: middleware-enforced permissions per route
- **Validation and error handling**: consistent JSON responses and status codes

---

## Tech Stack

> Update this section to match what you actually used.

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB with Mongoose |
| Auth | JWT, bcrypt |
| Validation | Zod |
| Email | Nodemailer and Mailgen |
| API testing | Postman |

---

## Roles and Permissions

| Action | Admin | Project Admin | Member |
|---|:---:|:---:|:---:|
| Create / delete project | ✅ | ❌ | ❌ |
| Update project details | ✅ | ❌ | ❌ |
| Add / remove members | ✅ | ❌ | ❌ |
| Change member roles | ✅ | ❌ | ❌ |
| Create / update / delete tasks | ✅ | ✅ | ❌ |
| Create / update / delete subtasks | ✅ | ✅ | ❌ |
| Create / update / delete notes | ✅ | ❌ | ❌ |
| View project, tasks, notes | ✅ | ✅ | ✅ |
| Update subtask completion status | ✅ | ✅ | ✅ |

---

## Project Structure

```
project-camp-backend/
├── src/
│   ├── controllers/      # Request handlers
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Route definitions
│   ├── middlewares/      # Auth, RBAC, validation, error handling
│   ├── validators/       # Request validation rules
│   ├── utils/            # ApiError, ApiResponse, asyncHandler, mail helpers
│   ├── db/               # Database connection
│   ├── app.js
│   └── index.js
├── postman/              # Exported Postman collection and environment
├── .env.example
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- Postman (for testing)

### Installation

```bash
git clone https://github.com/<your-username>/project-camp-backend.git
cd project-camp-backend
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```env
PORT=8000
MONGODB_URI=mongodb://localhost:27017/project-camp
CORS_ORIGIN=*

ACCESS_TOKEN_SECRET=your_access_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_secret
REFRESH_TOKEN_EXPIRY=10d

MAIL_HOST=
MAIL_PORT=
MAIL_USER=
MAIL_PASS=
```

### Run

```bash
npm run dev     # development with nodemon
npm start       # production
```

Server runs at `http://localhost:8000`.

---

## API Endpoints

Base URL: `/api/v1`

### Auth

| Method | Endpoint | Description | Auth |
|---|---|---|:---:|
| POST | `/auth/register` | Register a new user | ❌ |
| POST | `/auth/login` | Login | ❌ |
| POST | `/auth/logout` | Logout | ✅ |
| GET | `/auth/current-user` | Get logged-in user | ✅ |
| POST | `/auth/change-password` | Change password | ✅ |
| POST | `/auth/refresh-token` | Refresh access token | ❌ |
| GET | `/auth/verify-email/:token` | Verify email | ❌ |
| POST | `/auth/resend-email-verification` | Resend verification email | ✅ |
| POST | `/auth/forgot-password` | Request password reset | ❌ |
| POST | `/auth/reset-password/:token` | Reset password | ❌ |

### Projects

| Method | Endpoint | Description | Role |
|---|---|---|---|
| GET | `/projects` | List user's projects | Any member |
| POST | `/projects` | Create project | Any user |
| GET | `/projects/:projectId` | Get project details | Any member |
| PUT | `/projects/:projectId` | Update project | Admin |
| DELETE | `/projects/:projectId` | Delete project | Admin |
| GET | `/projects/:projectId/members` | List members | Any member |
| POST | `/projects/:projectId/members` | Add member | Admin |
| PUT | `/projects/:projectId/members/:userId` | Update member role | Admin |
| DELETE | `/projects/:projectId/members/:userId` | Remove member | Admin |

### Tasks

| Method | Endpoint | Description | Role |
|---|---|---|---|
| GET | `/tasks/:projectId` | List tasks | Any member |
| POST | `/tasks/:projectId` | Create task | Admin, Project Admin |
| GET | `/tasks/:projectId/t/:taskId` | Get task details | Any member |
| PUT | `/tasks/:projectId/t/:taskId` | Update task | Admin, Project Admin |
| DELETE | `/tasks/:projectId/t/:taskId` | Delete task | Admin, Project Admin |

### Subtasks

| Method | Endpoint | Description | Role |
|---|---|---|---|
| POST | `/tasks/:projectId/t/:taskId/subtasks` | Create subtask | Admin, Project Admin |
| PUT | `/tasks/:projectId/st/:subTaskId` | Update subtask | Any member (status), Admin / Project Admin (full edit) |
| DELETE | `/tasks/:projectId/st/:subTaskId` | Delete subtask | Admin, Project Admin |

### Notes

| Method | Endpoint | Description | Role |
|---|---|---|---|
| GET | `/notes/:projectId` | List notes | Any member |
| POST | `/notes/:projectId` | Create note | Admin |
| GET | `/notes/:projectId/n/:noteId` | Get note | Any member |
| PUT | `/notes/:projectId/n/:noteId` | Update note | Admin |
| DELETE | `/notes/:projectId/n/:noteId` | Delete note | Admin |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/healthcheck` | Confirms the API is running |

---

## Testing with Postman

I tested every endpoint with Postman while building this.

1. Import the collection from `postman/` into Postman.
2. Import the environment file and select it.
3. Set the environment variables:
   - `baseUrl`: `http://localhost:8000/api/v1`
   - `accessToken`: set automatically after login
4. Run **Register**, then **Login**. A test script in the Login request saves the token:

```js
const res = pm.response.json();
pm.environment.set("accessToken", res.data.accessToken);
```

5. Protected requests use `Authorization: Bearer {{accessToken}}`.

### What I practiced in Postman

- Collections and folders organised by resource
- Environment variables and `{{variable}}` usage
- Bearer token authorization
- Pre-request and test scripts to automate token handling
- Writing assertions for status codes and response bodies
- Testing RBAC by logging in as different roles and checking for `403`

---

## Response Format

**Success**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "Success",
  "success": true
}
```

**Error**
```json
{
  "statusCode": 403,
  "message": "You do not have permission to perform this action",
  "errors": [],
  "success": false
}
```

---

## What I Learned

- Structuring a Node/Express app with controllers, routes, and middleware
- JWT authentication with access and refresh tokens
- Implementing RBAC with reusable middleware
- Modeling relational data (projects, members, tasks, subtasks) in MongoDB
- Request validation and centralized error handling
- Testing and documenting an API with Postman

---


## License

MIT