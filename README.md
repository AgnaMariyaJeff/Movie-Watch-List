# Movie / TV Show Watchlist

A full-stack watchlist application where authenticated users can track movies and TV shows, mark them as watched or unwatched, and rate watched media with a 5-star rating system.

## Tech Stack

**Backend**
- Python, Django, Django REST Framework
- Simple JWT for authentication
- django-cors-headers
- SQLite (local development)

**Frontend**
- React (Vite)
- React Router
- Axios with automatic JWT refresh
- React Context API for auth state

## Prerequisites

- Python 3.10+
- Node.js 18+
- npm

## Project Structure

```text
movie-watchlist/
├── backend/
│   ├── config/          # Django project settings
│   ├── api/             # Media model, serializers, views
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── api/         # Axios instance & config
│       ├── context/     # AuthContext
│       ├── components/  # UI components
│       └── pages/       # Login, Register, Watchlist
├── .env.example
└── README.md
```

## Backend Setup

1. Create and activate a virtual environment:

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Run migrations:

```bash
python manage.py migrate
```

4. Start the development server:

```bash
python manage.py runserver
```

The API will be available at `http://127.0.0.1:8000/`.

## Frontend Setup

1. Install dependencies:

```bash
cd frontend
npm install
```

2. (Optional) Copy environment variables:

```bash
cp ../.env.example .env
```

3. Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173/`.

## Environment Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000/api/` | Django API base URL for the React app |

Place a `.env` file in the `frontend/` directory to override the default API URL.

## Authentication Flow

1. **Register** — `POST /api/register/` with `username`, `password`, and optional `email`. Passwords are hashed by Django.
2. **Login** — `POST /api/auth/login/` returns:
   - `access` token (expires in ~1 hour)
   - `refresh` token (expires in ~1 day)
3. **Protected requests** — Include `Authorization: Bearer <access_token>` in the header.
4. **Token refresh** — When the access token expires, the frontend automatically calls `POST /api/auth/refresh/` with the refresh token. If refresh fails, the user is logged out.

All API endpoints require authentication except registration and login/refresh.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/register/` | Public | Create a new user account |
| POST | `/api/auth/login/` | Public | Obtain JWT access & refresh tokens |
| POST | `/api/auth/refresh/` | Public | Refresh an access token |
| GET | `/api/media/` | Required | List current user's media |
| GET | `/api/media/?status=Unwatched` | Required | Filter by status |
| GET | `/api/media/?status=Watched` | Required | Filter by status |
| POST | `/api/media/` | Required | Add a media item |
| GET | `/api/media/<id>/` | Required | Retrieve one owned item |
| PUT/PATCH | `/api/media/<id>/` | Required | Update an owned item |
| DELETE | `/api/media/<id>/` | Required | Delete an owned item |

### Media Fields

| Field | Type | Notes |
|-------|------|-------|
| `title` | string | Required |
| `type` | `Movie` or `TV` | Required |
| `status` | `Watched` or `Unwatched` | Defaults to `Unwatched` |
| `rating` | integer 1–5 | Optional; only for watched media |
| `owner` | read-only | Set automatically by the backend |

### Business Rules

- Every media record belongs to the authenticated user who created it.
- Users cannot view, edit, or delete another user's media.
- Rating must be between 1 and 5 when provided.
- When status is changed to `Unwatched`, the rating is cleared automatically.

## Security

- DRF default permission is `IsAuthenticated` globally.
- The media viewset scopes queries to `Media.objects.filter(owner=request.user)`.
- `perform_create()` assigns `owner=self.request.user` — the client cannot set the owner field.
- JWT tokens are stored in `localStorage` for this project (suitable for development; consider httpOnly cookies for production).

## Running Both Apps

Open two terminals:

**Terminal 1 — Backend**
```bash
cd backend
venv\Scripts\activate        # Windows
python manage.py runserver
```

**Terminal 2 — Frontend**
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173/` in your browser.

## Production / Deployment Notes

- Set `DEBUG = False` and configure a strong `SECRET_KEY`.
- Use PostgreSQL or another production database instead of SQLite.
- Configure `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` for your deployed domains.
- Build the frontend with `npm run build` and serve the static files via your hosting provider (e.g. Vercel, Netlify) while deploying the Django API separately (e.g. Render, Railway, Fly.io).

## License

MIT
