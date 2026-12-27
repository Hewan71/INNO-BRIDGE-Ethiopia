# INNO BRIDGE Ethiopia

### Connecting Ethiopian Innovation with Opportunity

INNO BRIDGE Ethiopia is a web-based platform designed to connect Ethiopian startups with investors and mentors. It helps startups access investment opportunities, receive mentorship, and track their progress.

## Project Objectives

- Connect startups with potential investors.
- Provide mentorship and startup progress tracking.
- Help administrators manage startups, investors, and mentors.
- Support communication between approved startups and investors.

## Main Features

### Admin

- Manage users and startup applications.
- Approve and assign mentors.
- Review investor connection requests.
- Monitor startup-investor conversations.
- View platform statistics and download reports.

### Startup

- Register and manage startup information.
- Submit startup applications.
- View assigned mentors.
- Track mentorship progress and feedback.
- Communicate with approved investors.

### Investor

- Explore approved startup ideas.
- Save interesting startups.
- Express investment interest.
- View approved connections and communicate with startups.
- View mentor feedback made available to investors.

### Mentor

- Create and manage mentor profiles.
- Upload CVs and certificates.
- View assigned startups.
- Submit progress updates and feedback.

## Technologies Used

**Frontend**

- React.js
- JavaScript
- HTML
- CSS
- Vite

**Backend**

- Python
- Django
- Django REST Framework
- SQLite
- Django REST Framework Token Authentication

## Project Structure

```text
INNO-BRIDGE/
├── backend/
│   ├── backend/
│   ├── mentors/
│   ├── startups/
│   ├── users/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Local Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd INNO-BRIDGE-Ethiopia
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend folder:

```env
SECRET_KEY=your-own-django-secret-key
DEBUG=True
```

Run migrations and start the server:

```bash
python manage.py migrate
python manage.py runserver
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will normally run at `http://localhost:5173/`.

\*\* Project Purpose

INNO BRIDGE Ethiopia aims to support the Ethiopian innovation ecosystem by creating a digital connection between startups, investors, and mentors.

Project Status: Developed as an academic software project.
