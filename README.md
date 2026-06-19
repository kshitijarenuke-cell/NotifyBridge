# NotifyBridge 🔔

A full-stack cross-platform push notification management platform built for demonstration purposes.
Inspired by Firebase Cloud Messaging (FCM) and OneSignal.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React + Tailwind CSS (Vite)         |
| Backend    | Python Flask + Flask-JWT-Extended   |
| Database   | MongoDB (PyMongo)                   |
| Auth       | JWT + bcrypt password hashing       |
| Queue      | Python `queue.Queue` (FIFO, daemon) |

---

## Project Structure

```
notify/
├── backend/
│   ├── app.py                  ← Flask app entry point
│   ├── config.py               ← Central configuration
│   ├── requirements.txt        ← Python dependencies
│   ├── models/
│   │   ├── notification.py     ← Notification document factory
│   │   └── delivery_log.py     ← Delivery log document factory
│   ├── routes/
│   │   ├── auth.py             ← POST /register, POST /login
│   │   ├── notifications.py    ← POST /notifications/send, GET /notifications
│   │   ├── queue.py            ← GET /queue
│   │   ├── analytics.py        ← GET /analytics
│   │   ├── devices.py          ← CRUD /device-token
│   │   └── templates.py        ← CRUD /template
│   └── services/
│       └── queue_processor.py  ← FIFO queue + retry simulation
└── frontend/
    └── src/
        ├── context/AuthContext.jsx
        ├── hooks/useApi.js
        ├── components/
        │   ├── Layout.jsx, Sidebar.jsx
        │   ├── StatCard.jsx, StatusBadge.jsx, PrivateRoute.jsx
        └── pages/
            ├── Login.jsx, Register.jsx
            ├── Dashboard.jsx, SendNotification.jsx
            ├── NotificationHistory.jsx, QueueMonitor.jsx
            ├── Analytics.jsx, DeviceTokens.jsx
            ├── Templates.jsx, Settings.jsx
```

---

## Setup Instructions

### Prerequisites

- Python 3.9+
- Node.js 18+
- MongoDB running on `localhost:27017`

### 1. Start MongoDB

```bash
mongod --dbpath /usr/local/var/mongodb
# or via Homebrew:
brew services start mongodb-community
```

### 2. Start the Backend

```bash
cd backend
pip3 install -r requirements.txt
python3 app.py
# Server runs on http://localhost:5000
```

### 3. Start the Frontend

```bash
cd frontend
npm install      # only needed once
npm run dev
# App runs on http://localhost:5173
```

---

## First-Time Usage

1. Open http://localhost:5173
2. Click **Create one** to register an account
3. Log in → you'll land on the **Dashboard**
4. Go to **Device Tokens** → add a device token
5. Go to **Send Notification** → fill the form and click Send
6. Watch **Queue Monitor** — the notification appears and processes in real time
7. Check **Notification History** for final status
8. View **Analytics** for statistics

---

## API Reference

All endpoints except `/register` and `/login` require a `Bearer <JWT>` header.

| Method | Endpoint                     | Description                    |
|--------|------------------------------|--------------------------------|
| POST   | /register                    | Register a user                |
| POST   | /login                       | Login, returns JWT             |
| POST   | /notifications/send          | Send a notification            |
| GET    | /notifications               | List all notifications         |
| GET    | /notifications/history       | Filtered notification history  |
| GET    | /queue                       | Current queue state            |
| GET    | /analytics                   | Aggregated delivery stats      |
| POST   | /device-token                | Register a device token        |
| GET    | /device-token                | List all device tokens         |
| DELETE | /device-token/<id>           | Delete a device token          |
| POST   | /template                    | Create a template              |
| GET    | /template                    | List all templates             |
| PUT    | /template/<id>               | Update a template              |
| DELETE | /template/<id>               | Delete a template              |

---

## Queue & Retry Logic

```
In-memory queue.Queue running in a background daemon thread:
  LOOP:
    notification = queue.get()   # blocking FIFO dequeue
    mark status = "processing"
    for attempt 1..3:
      sleep(2s)                  # simulate network latency
      success = random() < 0.75  # 75% success rate per attempt
      write delivery_log entry
      if success: mark delivered; break
    else: mark failed
    sleep(3s)                    # brief display before removing from snapshot
```

The frontend's Queue Monitor polls `GET /queue` every 3 seconds for live updates.

---

## MongoDB Collections

| Collection      | Key Fields                                            |
|-----------------|-------------------------------------------------------|
| users           | name, email, password (bcrypt hash), created_at       |
| notifications   | title, message, platform, device_token, status, priority, created_at |
| delivery_logs   | notification_id, attempt, delivery_status, timestamp  |
| device_tokens   | user_id, device_token, platform, created_at           |
| templates       | template_name, title, message_body, created_at        |

---

> **Note:** This is a student demonstration project. No real FCM, APNs, or other push services are integrated.
> All notification delivery is simulated for educational purposes.
