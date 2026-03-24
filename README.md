# url-shortener

A simple URL shortener I built with Node.js, Express, and PostgreSQL. You paste a long URL, it spits out a short one. When someone visits the short link, they get redirected to the original. It also tracks how many times each link has been clicked.

Nothing fancy, but it covers a lot of ground — REST APIs, database design, HTTP redirects, and basic analytics.

---

## What it does

- Shorten any URL to a 6-character code (e.g. `localhost:3000/x7k2mq`)
- Redirect visitors to the original URL when they visit the short link
- Track click counts every time a short link is visited
- View stats for any short link (clicks, original URL, creation date)

---

## Tech stack

- **Node.js + Express** — the server
- **PostgreSQL** — stores URL mappings and click counts
- **Docker** — runs PostgreSQL locally without installing it
- **nanoid** — generates the short codes
- **dotenv** — keeps credentials out of the codebase

---

## Getting started

### Prerequisites

Make sure you have these installed before anything:

- Node.js v18+
- npm
- Docker (and make sure the Docker app is actually running)

### 1. Clone the repo and install dependencies

```bash
git clone https://github.com/your-username/url-shortener.git
cd url-shortener
npm install
```

### 2. Start the PostgreSQL database with Docker

```bash
docker run --name url-shortener-db \
  -e POSTGRES_USER=your_db_username \
  -e POSTGRES_PASSWORD=your_db_password \
  -e POSTGRES_DB=urlshortener \
  -p 5432:5432 \
  -d postgres
```

### 3. Create the database table

Connect to the database:

```bash
docker exec -it url-shortener-db psql -U admin -d urlshortener
```

Then run this inside the psql shell:

```sql
CREATE TABLE urls (
  id         SERIAL PRIMARY KEY,
  code       VARCHAR(10) UNIQUE NOT NULL,
  original   TEXT NOT NULL,
  clicks     INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

Exit with `\q`.

### 4. Set up your .env file

Create a `.env` file in the root of the project:

```env
PORT=3000
DB_USER=your_db_username
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=urlshortener
```

### 5. Start the server

```bash
# production
npm start

# development (auto-restarts on file changes)
npm run dev
```

Server runs at `http://localhost:3000`

---

## API

### POST /shorten

Takes a long URL and returns a short one.

**Request:**
```json
{
  "url": "https://some-very-long-website.com/with/a/long/path"
}
```

**Response:**
```json
{
  "id": 1,
  "short_url": "http://localhost:3000/x7k2mq",
  "original": "https://some-very-long-website.com/with/a/long/path",
  "created_at": "2026-03-22T10:45:23.123Z"
}
```

---

### GET /:code

Redirects to the original URL. Also increments the click counter.

```bash
curl -L http://localhost:3000/x7k2mq
# → redirects to the original URL
```

Uses a **302 redirect** (not 301) so the browser always checks the server — this keeps click tracking accurate and lets you update or disable links later.

---

### GET /stats/:code

Returns info about a short link — original URL, click count, creation date.

```bash
curl http://localhost:3000/stats/x7k2mq
```

**Response:**
```json
{
  "code": "x7k2mq",
  "short_url": "http://localhost:3000/x7k2mq",
  "original": "https://some-very-long-website.com/with/a/long/path",
  "clicks": 42,
  "created_at": "2026-03-22T10:45:23.123Z"
}
```

---

## Things I'd add if I kept working on this

- Custom slugs — let users choose their own short code instead of a random one
- Link expiry — auto-disable short URLs after X days
- A simple frontend — an actual HTML page instead of curl commands
- Rate limiting — stop people from abusing the `/shorten` endpoint
- Docker Compose — spin up both the app and the database with a single command

---

## License

MIT — do whatever you want with it.