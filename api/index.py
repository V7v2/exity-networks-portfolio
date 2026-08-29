from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import json
import os
from datetime import datetime
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

# Load environment variables from .env if present
load_dotenv()

app = FastAPI()

# Allow CORS for local testing on different ports
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Default path for local logging
LOG_FILE = "leads.json"

class ContactForm(BaseModel):
    name: str
    email: EmailStr
    message: str
    estimateData: str

@app.post("/api/request")
async def handle_contact(form: ContactForm):
    try:
        # Prepare email content
        subject = f"New Project Request from {form.name}"
        body = f"""You have received a new project request!

Lead Details:
- Name: {form.name}
- Email: {form.email}
- Estimated Cost: {form.estimateData}

Project Details:
{form.message}
"""

        sender_email = os.environ.get("SMTP_EMAIL", "exity.networks@gmail.com")
        receiver_email = "exity.networks@gmail.com"
        password = os.environ.get("SMTP_PASSWORD")

        if password:
            msg = MIMEMultipart()
            msg['From'] = sender_email
            msg['To'] = receiver_email
            msg['Subject'] = subject
            msg.attach(MIMEText(body, 'plain'))

            server = smtplib.SMTP('smtp.gmail.com', 587)
            server.starttls()
            server.login(sender_email, password)
            server.send_message(msg)
            server.quit()
            print("Email sent successfully.")
        else:
            print("SMTP_PASSWORD not configured. Logging lead locally instead.")
            
        # Fallback local logging
        is_vercel = os.environ.get("VERCEL") == "1"
        if not is_vercel:
            lead_data = {
                "timestamp": datetime.now().isoformat(),
                "name": form.name,
                "email": form.email,
                "message": form.message,
                "estimateData": form.estimateData
            }
            leads = []
            if os.path.exists(LOG_FILE):
                with open(LOG_FILE, "r") as f:
                    try:
                        leads = json.load(f)
                    except json.JSONDecodeError:
                        leads = []
            leads.append(lead_data)
            with open(LOG_FILE, "w") as f:
                json.dump(leads, f, indent=4)

        return {"status": "success", "message": "Lead received"}
    except Exception as e:
        print(f"Error handling contact form: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
