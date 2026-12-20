# SplitSmart – Group Expense Management App

SplitSmart is a MERN stack application that helps users manage shared expenses, track balances, and settle payments within groups. It simplifies expense splitting and helps friends or groups keep track of who owes whom.

## Features

- **User Authentication:** Register and log in securely using JWT authentication.
- **Group Management:** Create groups and manage group members.
- **Expense Tracking:** Add expenses and view group expense history.
- **Flexible Splitting:** Split expenses equally or using custom amounts.
- **Balance Calculation:** Automatically calculate how much each member owes or is owed.
- **Settlement Suggestions:** Generate simplified settlement suggestions.
- **UPI Payments:** Open a UPI payment app using a generated payment link.
- **Settlement Tracking:** Record settlements and mark them as completed.
- **Notifications:** Create and retrieve group-related notifications.
- **Protected APIs:** Restrict access to authenticated users and group creators.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | REST API |
| Development Tools | VS Code, CodeZero AI IDE, Postman, Git, GitHub |

## Project Architecture

```text
SplitSmart/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── .gitignore
└── README.md
```

### Application Flow

1. Users register or log in through the React frontend.
2. The backend validates credentials and issues a JWT.
3. The frontend includes the JWT in protected API requests.
4. Express middleware verifies the token.
5. Controllers perform business logic and interact with MongoDB.
6. The frontend displays groups, expenses, balances, and settlements.

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Aishwarya55dev/SplitSmart.git
cd SplitSmart
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## API Endpoints

All endpoints are prefixed with `/api`.

| Module | Method | Endpoint | Description |
|---|---|---|---|
| Authentication | POST | `/auth/register` | Register a user |
| Authentication | POST | `/auth/login` | Log in |
| Groups | POST | `/groups` | Create a group |
| Groups | GET | `/groups` | Get user's groups |
| Groups | GET | `/groups/:id` | Get group details |
| Expenses | POST | `/expenses` | Create an expense |
| Expenses | GET | `/expenses/group/:groupId` | Get group expenses |
| Settlements | GET | `/settlements/group/:groupId` | Get group balances |
| Settlements | POST | `/settlements` | Create a settlement |
| Settlements | PATCH | `/settlements/:settlementId/complete` | Complete a settlement |
| Settlements | GET | `/settlements/group/:groupId/history` | Get settlement history |
| Notifications | POST | `/notifications` | Create a notification |
| Notifications | GET | `/notifications/member/:memberId` | Get member notifications |

Protected endpoints require a JWT Bearer token in the Authorization header.

## Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected routes verify JWT tokens through authentication middleware.
- Group operations are restricted to the authenticated group creator.
- Environment variables and secrets are excluded from Git.

## UPI Payment Note

SplitSmart generates UPI payment links to open a compatible payment application with the recipient and amount pre-filled. Payment completion is not independently verified by the application; users must confirm settlements themselves.

## CodeZero AI IDE Usage

CodeZero AI IDE was used during development for the following activities:

1. **Project Architecture Analysis:** Reviewed the project structure, technology stack, API flow, database models, and application architecture.
2. **Backend Security Review:** Identified API routes that needed authentication and reviewed access-control weaknesses.
3. **Security Implementation Planning:** Used AI analysis to plan authentication middleware and group ownership checks.
4. **Implementation Review:** Evaluated CodeZero's proposed security changes, checked the actual source files, and completed the required changes manually with testing and code review.

AI-generated suggestions were reviewed rather than accepted blindly.

## Future Improvements

- Real-time notifications
- Improved member-level access and account linking
- Automated payment verification through a suitable payment provider
- More comprehensive automated testing

## Author

**Aishwarya Sujay Shirgavi**

GitHub: [Aishwarya55dev](https://github.com/Aishwarya55dev)
