# Exity Networks - Landing Page & Client Portal

A modern, high-converting landing page and interactive client portal built for Exity Networks.

## Features

- **Modern UI/UX**: Built with Tailwind CSS, featuring glassmorphism elements, CSS-animated blobs, and smooth scroll behavior.
- **Dynamic Cost Estimator**: Clients can interactively select service types, complexity, and turnaround times to get an instant project estimate.
- **Interactive Portfolio Modal**: Display featured work with dynamic tags, descriptions, and repository links without navigating away.
- **Automated Lead Routing**: A Python (FastAPI) backend strictly validates contact form submissions (Pydantic `EmailStr`) and securely routes them to `exity.networks@gmail.com` via SMTP.

## Tech Stack

- **Frontend**: HTML5, Vanilla JavaScript, Tailwind CSS (CDN).
- **Backend**: Python 3, FastAPI, Pydantic, Uvicorn, smtplib.
- **Deployment**: Configured for Vercel Serverless Functions (`vercel.json`).

---

## Local Setup & Development

To run this project locally, you will need to serve both the frontend static files and the Python backend API.

### 1. Clone & Configure

```bash
git clone https://github.com/V7v2/exity-networks-portal.git
cd exity-networks-portal
```

Create your `.env` file by copying the example:

```bash
cp .env.example .env
```
Update the `.env` file with your Google App Password for SMTP to test email functionality locally. If left blank, the backend will gracefully fallback to logging leads in a local `leads.json` file.

### 2. Run the Backend API

Install Python dependencies (a virtual environment is recommended):

```bash
pip install -r requirements.txt
```

Start the FastAPI server on port 8000:

```bash
uvicorn api.index:app --reload --port 8000
```

### 3. Run the Frontend

Since the frontend makes `fetch` requests to `/api/request`, you can run a simple HTTP server. (Note: If you run them on different ports, the backend CORS is already configured to allow it, but you may need to update the `fetch` URL in `main.js` to point to `http://localhost:8000/api/request` during local testing).

```bash
python -m http.server 3000
```

Visit `http://localhost:3000` in your browser.

---

## Deployment (Vercel)

This repository is pre-configured to be deployed on Vercel, utilizing Vercel's Python Serverless Functions.

1. Install the Vercel CLI (`npm i -g vercel`) or push the code to a GitHub repository connected to your Vercel account.
2. If using the CLI, simply run:
   ```bash
   vercel
   ```
3. **Environment Variables**: In your Vercel Dashboard, go to **Settings > Environment Variables** and add:
   - `SMTP_EMAIL`: `exity.networks@gmail.com`
   - `SMTP_PASSWORD`: Your 16-character Google App Password.

The `vercel.json` file automatically routes all traffic to `/api/*` to the Python serverless function, and serves `index.html` for the root path.

## API Specifications

### `POST /api/request`

Receives a new lead from the Client Portal contact form.

**Request Body (JSON):**
```json
{
  "name": "John Doe",
  "email": "johndoe@example.com",
  "message": "I need a custom Minecraft proxy setup.",
  "estimateData": "infra | Comp: 2 | Time: standard | Est: $225"
}
```

**Responses:**
- `200 OK`: Lead received and email sent successfully.
- `422 Unprocessable Entity`: Invalid data provided (e.g., malformed email address).
- `500 Internal Server Error`: Backend processing failed.
