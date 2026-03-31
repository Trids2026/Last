from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks, Request, Response, Depends, File, UploadFile, Query
from fastapi.responses import StreamingResponse, RedirectResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict, validator
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import csv
import io
import requests
from google_auth_oauthlib.flow import Flow
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request as GoogleRequest
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseUpload, MediaIoBaseDownload

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# SendGrid configuration
SENDGRID_API_KEY = os.environ.get('SENDGRID_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'windsempowerment@gmail.com')

# Object Storage configuration
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
APP_NAME = "winds-ngo"
storage_key = None

# Google Drive configuration
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "")
GOOGLE_DRIVE_REDIRECT_URI = os.environ.get("GOOGLE_DRIVE_REDIRECT_URI", "")
FRONTEND_URL = os.environ.get("FRONTEND_URL", "")
GOOGLE_DRIVE_SCOPES = ['https://www.googleapis.com/auth/drive']

# Create the main app
app = FastAPI(title="WINDS Empowerment API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ========================
# OBJECT STORAGE HELPERS
# ========================

def init_storage():
    """Initialize storage and get storage key"""
    global storage_key
    if storage_key:
        return storage_key
    try:
        resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
        resp.raise_for_status()
        storage_key = resp.json()["storage_key"]
        logger.info("Object storage initialized successfully")
        return storage_key
    except Exception as e:
        logger.error(f"Failed to initialize storage: {e}")
        return None

def put_object(path: str, data: bytes, content_type: str) -> dict:
    """Upload file to object storage"""
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not available")
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str) -> tuple:
    """Download file from object storage"""
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not available")
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

MIME_TYPES = {
    "jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png",
    "gif": "image/gif", "webp": "image/webp", "pdf": "application/pdf",
    "json": "application/json", "csv": "text/csv", "txt": "text/plain"
}

# ========================
# MODELS
# ========================

class DocumentInfo(BaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    path: Optional[str] = None

class DocumentsUpload(BaseModel):
    birth_certificate: Optional[DocumentInfo] = None
    education_certificate: Optional[DocumentInfo] = None
    passport_photo: Optional[DocumentInfo] = None

class ScreeningAnswer(BaseModel):
    question_id: int
    question: str
    answer: str

class ApplicationCreate(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    age: int
    location: str
    state: str
    skill_interest: str
    employment_status: str
    education_level: str
    motivation: str
    documents: Optional[DocumentsUpload] = None
    screening_answers: Optional[List[ScreeningAnswer]] = None
    video_link: Optional[str] = None
    
    @validator('age')
    def validate_age(cls, v):
        if v < 18 or v > 35:
            raise ValueError('Age must be between 18 and 35')
        return v

class Application(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    full_name: str
    email: str
    phone: str
    age: int
    location: str
    state: str
    skill_interest: str
    employment_status: str
    education_level: str
    motivation: str
    documents: Optional[dict] = None
    screening_answers: Optional[List[dict]] = None
    video_link: Optional[str] = None
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ApplicationUpdate(BaseModel):
    status: str

class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

class Contact(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    subject: str
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NewsletterCreate(BaseModel):
    email: EmailStr

class Newsletter(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    subscribed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BlogPostCreate(BaseModel):
    title: str
    excerpt: str
    content: str
    author: str
    image_url: Optional[str] = None
    category: str = "impact"

class BlogPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    excerpt: str
    content: str
    author: str
    image_url: Optional[str] = None
    category: str = "impact"
    published: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "admin"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Session(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ========================
# EMAIL SERVICE
# ========================

async def send_email(to: str, subject: str, content: str):
    """Send email via SendGrid"""
    if not SENDGRID_API_KEY:
        logger.warning("SendGrid API key not configured, skipping email")
        return False
    
    try:
        from sendgrid import SendGridAPIClient
        from sendgrid.helpers.mail import Mail
        
        message = Mail(
            from_email=SENDER_EMAIL,
            to_emails=to,
            subject=subject,
            html_content=content
        )
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        response = sg.send(message)
        return response.status_code == 202
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return False

async def send_application_received_email(email: str, name: str):
    """Send confirmation email when application is received"""
    subject = "WINDS - Application Received"
    content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <img src="https://customer-assets.emergentagent.com/job_05b29174-c45c-494f-850d-9b4e85a6c427/artifacts/iiy0l1p5_logo.png" alt="WINDS Logo" style="max-width: 150px;">
            </div>
            <h2 style="color: #2563EB;">Application Received!</h2>
            <p>Dear {name},</p>
            <p>Thank you for applying to the Winifred and Sophie Empowerment Initiatives (WINDS) program.</p>
            <p>We have received your application and our team will review it shortly. You will be notified about the next steps via email.</p>
            <p>If you have any questions, please don't hesitate to contact us at <a href="mailto:windsempowerment@gmail.com">windsempowerment@gmail.com</a> or call us at 07311038572.</p>
            <p>Best regards,<br>The WINDS Team</p>
        </div>
    </body>
    </html>
    """
    return await send_email(email, subject, content)

async def send_application_status_email(email: str, name: str, status: str):
    """Send email when application status changes"""
    subject = f"WINDS - Application {status.capitalize()}"
    
    if status == "approved":
        message = """
        <p>Congratulations! Your application has been <strong style="color: #22C55E;">approved</strong>.</p>
        <p>We are excited to have you join our program. Our team will reach out to you soon with details about the next steps, including orientation dates and training schedules.</p>
        """
    else:
        message = """
        <p>We regret to inform you that your application has been <strong style="color: #EF4444;">declined</strong> at this time.</p>
        <p>We encourage you to apply again in the future or explore other opportunities with us.</p>
        """
    
    content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <img src="https://customer-assets.emergentagent.com/job_05b29174-c45c-494f-850d-9b4e85a6c427/artifacts/iiy0l1p5_logo.png" alt="WINDS Logo" style="max-width: 150px;">
            </div>
            <h2 style="color: #2563EB;">Application Update</h2>
            <p>Dear {name},</p>
            {message}
            <p>If you have any questions, please contact us at <a href="mailto:windsempowerment@gmail.com">windsempowerment@gmail.com</a> or call 07311038572.</p>
            <p>Best regards,<br>The WINDS Team</p>
        </div>
    </body>
    </html>
    """
    return await send_email(email, subject, content)

# ========================
# AUTH HELPERS
# ========================

async def get_current_user(request: Request) -> Optional[User]:
    """Get current user from session token in cookie or Authorization header"""
    session_token = request.cookies.get("session_token")
    
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header[7:]
    
    if not session_token:
        return None
    
    session_doc = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session_doc:
        return None
    
    # Check expiry
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
    if not user_doc:
        return None
    
    return User(**user_doc)

async def require_admin(request: Request) -> User:
    """Require admin authentication"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return user

# ========================
# AUTH ROUTES
# ========================

@api_router.post("/auth/session")
async def exchange_session(request: Request, response: Response):
    """Exchange session_id for session_token via Emergent Auth"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth API
    async with httpx.AsyncClient() as client:
        try:
            auth_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            auth_data = auth_response.json()
        except httpx.RequestError as e:
            logger.error(f"Auth request failed: {e}")
            raise HTTPException(status_code=500, detail="Authentication service unavailable")
    
    # Create or update user
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    existing_user = await db.users.find_one({"email": auth_data["email"]}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": auth_data["name"],
                "picture": auth_data.get("picture")
            }}
        )
    else:
        user_doc = {
            "user_id": user_id,
            "email": auth_data["email"],
            "name": auth_data["name"],
            "picture": auth_data.get("picture"),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(user_doc)
    
    # Create session
    session_token = auth_data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    # Remove old sessions for this user
    await db.user_sessions.delete_many({"user_id": user_id})
    
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.user_sessions.insert_one(session_doc)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return user_doc

@api_router.get("/auth/me")
async def get_current_user_endpoint(request: Request):
    """Get current authenticated user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user.model_dump()

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

# ========================
# APPLICATION ROUTES
# ========================

@api_router.post("/applications", response_model=Application, status_code=201)
async def create_application(input: ApplicationCreate, background_tasks: BackgroundTasks):
    """Submit a new application"""
    # Check if email already applied
    existing = await db.applications.find_one({"email": input.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="An application with this email already exists")
    
    # Prepare document data
    documents_data = None
    if input.documents:
        documents_data = {
            "birth_certificate": input.documents.birth_certificate.model_dump() if input.documents.birth_certificate else None,
            "education_certificate": input.documents.education_certificate.model_dump() if input.documents.education_certificate else None,
            "passport_photo": input.documents.passport_photo.model_dump() if input.documents.passport_photo else None
        }
    
    # Prepare screening answers data
    screening_data = None
    if input.screening_answers:
        screening_data = [answer.model_dump() for answer in input.screening_answers]
    
    app_data = {
        "full_name": input.full_name,
        "email": input.email,
        "phone": input.phone,
        "age": input.age,
        "location": input.location,
        "state": input.state,
        "skill_interest": input.skill_interest,
        "employment_status": input.employment_status,
        "education_level": input.education_level,
        "motivation": input.motivation,
        "documents": documents_data,
        "screening_answers": screening_data,
        "video_link": input.video_link
    }
    
    app_obj = Application(**app_data)
    doc = app_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.applications.insert_one(doc)
    
    # Send confirmation email in background
    background_tasks.add_task(send_application_received_email, input.email, input.full_name)
    
    return app_obj

@api_router.get("/applications", response_model=List[Application])
async def get_applications(
    request: Request,
    status: Optional[str] = None,
    skill: Optional[str] = None,
    search: Optional[str] = None
):
    """Get all applications (admin only)"""
    await require_admin(request)
    
    query = {}
    if status and status != "all":
        query["status"] = status
    if skill and skill != "all":
        query["skill_interest"] = skill
    if search:
        query["$or"] = [
            {"full_name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}}
        ]
    
    applications = await db.applications.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for app in applications:
        if isinstance(app.get('created_at'), str):
            app['created_at'] = datetime.fromisoformat(app['created_at'])
    
    return applications

@api_router.get("/applications/{app_id}", response_model=Application)
async def get_application(app_id: str, request: Request):
    """Get single application (admin only)"""
    await require_admin(request)
    
    app = await db.applications.find_one({"id": app_id}, {"_id": 0})
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    if isinstance(app.get('created_at'), str):
        app['created_at'] = datetime.fromisoformat(app['created_at'])
    
    return app

@api_router.patch("/applications/{app_id}", response_model=Application)
async def update_application(app_id: str, update: ApplicationUpdate, request: Request, background_tasks: BackgroundTasks):
    """Update application status (admin only)"""
    await require_admin(request)
    
    app = await db.applications.find_one({"id": app_id}, {"_id": 0})
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    await db.applications.update_one(
        {"id": app_id},
        {"$set": {"status": update.status}}
    )
    
    # Send status email in background
    if update.status in ["approved", "rejected"]:
        background_tasks.add_task(
            send_application_status_email,
            app["email"],
            app["full_name"],
            update.status
        )
    
    app["status"] = update.status
    if isinstance(app.get('created_at'), str):
        app['created_at'] = datetime.fromisoformat(app['created_at'])
    
    return app

@api_router.get("/applications/export/csv")
async def export_applications_csv(request: Request):
    """Export applications to CSV (admin only)"""
    await require_admin(request)
    
    applications = await db.applications.find({}, {"_id": 0}).to_list(10000)
    
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=[
        "id", "full_name", "email", "phone", "age", "location", "state",
        "skill_interest", "employment_status", "education_level", "motivation",
        "status", "created_at"
    ])
    writer.writeheader()
    
    for app in applications:
        writer.writerow(app)
    
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=applications.csv"}
    )

# ========================
# STATS ROUTES
# ========================

@api_router.get("/stats")
async def get_stats():
    """Get public stats for homepage"""
    total_applications = await db.applications.count_documents({})
    approved = await db.applications.count_documents({"status": "approved"})
    
    return {
        "total_applications": total_applications,
        "approved_graduates": approved,
        "training_programs": 6,
        "partner_organizations": 15,
        "states_reached": 12
    }

@api_router.get("/admin/stats")
async def get_admin_stats(request: Request):
    """Get admin dashboard stats"""
    await require_admin(request)
    
    total = await db.applications.count_documents({})
    pending = await db.applications.count_documents({"status": "pending"})
    approved = await db.applications.count_documents({"status": "approved"})
    rejected = await db.applications.count_documents({"status": "rejected"})
    
    # Skills breakdown
    pipeline = [
        {"$group": {"_id": "$skill_interest", "count": {"$sum": 1}}}
    ]
    skills_breakdown = await db.applications.aggregate(pipeline).to_list(100)
    
    return {
        "total": total,
        "pending": pending,
        "approved": approved,
        "rejected": rejected,
        "skills_breakdown": skills_breakdown
    }

# ========================
# CONTACT ROUTES
# ========================

@api_router.post("/contact", response_model=Contact, status_code=201)
async def create_contact(input: ContactCreate, background_tasks: BackgroundTasks):
    """Submit contact form"""
    contact_obj = Contact(**input.model_dump())
    doc = contact_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.contacts.insert_one(doc)
    
    # Send notification email to admin
    admin_content = f"""
    <html>
    <body>
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> {input.name}</p>
        <p><strong>Email:</strong> {input.email}</p>
        <p><strong>Subject:</strong> {input.subject}</p>
        <p><strong>Message:</strong></p>
        <p>{input.message}</p>
    </body>
    </html>
    """
    background_tasks.add_task(send_email, SENDER_EMAIL, f"New Contact: {input.subject}", admin_content)
    
    return contact_obj

@api_router.get("/contacts", response_model=List[Contact])
async def get_contacts(request: Request):
    """Get all contacts (admin only)"""
    await require_admin(request)
    
    contacts = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for contact in contacts:
        if isinstance(contact.get('created_at'), str):
            contact['created_at'] = datetime.fromisoformat(contact['created_at'])
    
    return contacts

# ========================
# NEWSLETTER ROUTES
# ========================

@api_router.post("/newsletter", response_model=Newsletter, status_code=201)
async def subscribe_newsletter(input: NewsletterCreate):
    """Subscribe to newsletter"""
    existing = await db.newsletter.find_one({"email": input.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already subscribed")
    
    newsletter_obj = Newsletter(**input.model_dump())
    doc = newsletter_obj.model_dump()
    doc['subscribed_at'] = doc['subscribed_at'].isoformat()
    
    await db.newsletter.insert_one(doc)
    return newsletter_obj

# ========================
# BLOG ROUTES
# ========================

@api_router.get("/blog", response_model=List[BlogPost])
async def get_blog_posts(category: Optional[str] = None):
    """Get published blog posts"""
    query = {"published": True}
    if category and category != "all":
        query["category"] = category
    
    posts = await db.blog_posts.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for post in posts:
        if isinstance(post.get('created_at'), str):
            post['created_at'] = datetime.fromisoformat(post['created_at'])
    
    return posts

@api_router.get("/blog/{post_id}", response_model=BlogPost)
async def get_blog_post(post_id: str):
    """Get single blog post"""
    post = await db.blog_posts.find_one({"id": post_id, "published": True}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    if isinstance(post.get('created_at'), str):
        post['created_at'] = datetime.fromisoformat(post['created_at'])
    
    return post

@api_router.post("/blog", response_model=BlogPost)
async def create_blog_post(input: BlogPostCreate, request: Request):
    """Create blog post (admin only)"""
    await require_admin(request)
    
    post_obj = BlogPost(**input.model_dump())
    doc = post_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.blog_posts.insert_one(doc)
    return post_obj

# ========================
# GOOGLE DRIVE INTEGRATION
# ========================

async def get_drive_credentials():
    """Get stored Google Drive credentials for admin"""
    creds_doc = await db.drive_credentials.find_one({"type": "admin"}, {"_id": 0})
    return creds_doc

async def get_drive_service():
    """Get Google Drive service with auto-refresh credentials"""
    creds_doc = await get_drive_credentials()
    if not creds_doc:
        return None
    
    # Create credentials object
    creds = Credentials(
        token=creds_doc["access_token"],
        refresh_token=creds_doc.get("refresh_token"),
        token_uri=creds_doc["token_uri"],
        client_id=creds_doc["client_id"],
        client_secret=creds_doc["client_secret"],
        scopes=creds_doc["scopes"]
    )
    
    # Auto-refresh if expired
    if creds.expired and creds.refresh_token:
        logger.info("Refreshing expired Google Drive token")
        creds.refresh(GoogleRequest())
        
        # Update in database
        await db.drive_credentials.update_one(
            {"type": "admin"},
            {"$set": {
                "access_token": creds.token,
                "expiry": creds.expiry.isoformat() if creds.expiry else None,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
    
    return build('drive', 'v3', credentials=creds)

@api_router.get("/drive/connect")
async def connect_drive(request: Request):
    """Initiate Google Drive OAuth flow (admin only)"""
    await require_admin(request)
    
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(status_code=500, detail="Google Drive credentials not configured")
    
    try:
        flow = Flow.from_client_config(
            {
                "web": {
                    "client_id": GOOGLE_CLIENT_ID,
                    "client_secret": GOOGLE_CLIENT_SECRET,
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                    "redirect_uris": [GOOGLE_DRIVE_REDIRECT_URI]
                }
            },
            scopes=GOOGLE_DRIVE_SCOPES,
            redirect_uri=GOOGLE_DRIVE_REDIRECT_URI
        )
        
        authorization_url, state = flow.authorization_url(
            access_type='offline',
            include_granted_scopes='true',
            prompt='consent'
        )
        
        # Store state in session/db for verification
        await db.oauth_states.update_one(
            {"type": "drive"},
            {"$set": {"state": state, "created_at": datetime.now(timezone.utc).isoformat()}},
            upsert=True
        )
        
        logger.info("Drive OAuth initiated")
        return {"authorization_url": authorization_url}
    
    except Exception as e:
        logger.error(f"Failed to initiate Drive OAuth: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to initiate OAuth: {str(e)}")

@api_router.get("/drive/callback")
async def drive_callback(code: str = Query(...), state: str = Query(None)):
    """Handle Google Drive OAuth callback"""
    try:
        flow = Flow.from_client_config(
            {
                "web": {
                    "client_id": GOOGLE_CLIENT_ID,
                    "client_secret": GOOGLE_CLIENT_SECRET,
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                    "redirect_uris": [GOOGLE_DRIVE_REDIRECT_URI]
                }
            },
            scopes=None,
            redirect_uri=GOOGLE_DRIVE_REDIRECT_URI
        )
        
        flow.fetch_token(code=code)
        credentials = flow.credentials
        
        logger.info(f"Drive credentials obtained, scopes: {credentials.scopes}")
        
        # Store credentials in database
        await db.drive_credentials.update_one(
            {"type": "admin"},
            {"$set": {
                "type": "admin",
                "access_token": credentials.token,
                "refresh_token": credentials.refresh_token,
                "token_uri": credentials.token_uri,
                "client_id": credentials.client_id,
                "client_secret": credentials.client_secret,
                "scopes": list(credentials.scopes) if credentials.scopes else [],
                "expiry": credentials.expiry.isoformat() if credentials.expiry else None,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }},
            upsert=True
        )
        
        logger.info("Drive credentials stored successfully")
        
        # Redirect to admin dashboard
        return RedirectResponse(url=f"{FRONTEND_URL}/admin?drive_connected=true")
    
    except Exception as e:
        logger.error(f"OAuth callback failed: {str(e)}")
        return RedirectResponse(url=f"{FRONTEND_URL}/admin?drive_error={str(e)}")

@api_router.get("/drive/status")
async def drive_status(request: Request):
    """Check Google Drive connection status (admin only)"""
    await require_admin(request)
    
    creds = await get_drive_credentials()
    if not creds:
        return {"connected": False}
    
    return {
        "connected": True,
        "updated_at": creds.get("updated_at")
    }

@api_router.post("/drive/upload/{file_id}")
async def upload_to_drive(file_id: str, request: Request):
    """Upload a file to Google Drive (admin only)"""
    await require_admin(request)
    
    service = await get_drive_service()
    if not service:
        raise HTTPException(status_code=400, detail="Google Drive not connected")
    
    # Get file from our storage
    file_doc = await db.files.find_one({"id": file_id, "is_deleted": False}, {"_id": 0})
    if not file_doc:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        # Get file content from object storage
        content, content_type = get_object(file_doc["storage_path"])
        
        # Upload to Google Drive
        file_metadata = {
            'name': file_doc["original_filename"],
            'description': f'WINDS Application Document - {file_id}'
        }
        
        media = MediaIoBaseUpload(
            io.BytesIO(content),
            mimetype=content_type,
            resumable=True
        )
        
        drive_file = service.files().create(
            body=file_metadata,
            media_body=media,
            fields='id, name, webViewLink'
        ).execute()
        
        # Update file doc with Drive info
        await db.files.update_one(
            {"id": file_id},
            {"$set": {
                "drive_id": drive_file.get('id'),
                "drive_link": drive_file.get('webViewLink'),
                "uploaded_to_drive": True,
                "drive_uploaded_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        
        logger.info(f"File {file_id} uploaded to Drive: {drive_file.get('id')}")
        
        return {
            "success": True,
            "drive_id": drive_file.get('id'),
            "drive_link": drive_file.get('webViewLink')
        }
    
    except Exception as e:
        logger.error(f"Failed to upload to Drive: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to upload to Drive: {str(e)}")

@api_router.get("/drive/files")
async def list_drive_files(request: Request):
    """List files in Google Drive (admin only)"""
    await require_admin(request)
    
    service = await get_drive_service()
    if not service:
        raise HTTPException(status_code=400, detail="Google Drive not connected")
    
    try:
        results = service.files().list(
            pageSize=50,
            fields="files(id, name, mimeType, webViewLink, createdTime)",
            q="trashed=false"
        ).execute()
        
        return {"files": results.get('files', [])}
    
    except Exception as e:
        logger.error(f"Failed to list Drive files: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to list files: {str(e)}")

@api_router.get("/drive/download/{drive_id}")
async def download_from_drive(drive_id: str, request: Request):
    """Download a file from Google Drive (admin only)"""
    await require_admin(request)
    
    service = await get_drive_service()
    if not service:
        raise HTTPException(status_code=400, detail="Google Drive not connected")
    
    try:
        # Get file metadata
        file_meta = service.files().get(fileId=drive_id, fields='name, mimeType').execute()
        
        # Download file content
        request_download = service.files().get_media(fileId=drive_id)
        file_content = io.BytesIO()
        downloader = MediaIoBaseDownload(file_content, request_download)
        
        done = False
        while not done:
            status, done = downloader.next_chunk()
        
        file_content.seek(0)
        
        return StreamingResponse(
            file_content,
            media_type=file_meta.get('mimeType', 'application/octet-stream'),
            headers={"Content-Disposition": f'attachment; filename="{file_meta.get("name")}"'}
        )
    
    except Exception as e:
        logger.error(f"Failed to download from Drive: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to download: {str(e)}")

# ========================
# HEALTH CHECK
# ========================

@api_router.get("/")
async def root():
    return {"message": "WINDS Empowerment API", "status": "healthy"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "winds-api"}

# ========================
# FILE UPLOAD ENDPOINTS
# ========================

class FileUploadResponse(BaseModel):
    id: str
    storage_path: str
    original_filename: str
    content_type: str
    size: int

@api_router.post("/upload", response_model=FileUploadResponse)
async def upload_file(file: UploadFile = File(...), application_id: Optional[str] = None):
    """Upload a file (document, photo, etc.)"""
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/jpg", "application/pdf"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="File type not allowed. Use JPG, PNG, or PDF.")
    
    # Validate file size (max 10MB)
    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 10MB.")
    
    # Generate storage path
    ext = file.filename.split(".")[-1] if "." in file.filename else "bin"
    file_id = str(uuid.uuid4())
    path = f"{APP_NAME}/uploads/{file_id}.{ext}"
    
    try:
        result = put_object(path, content, file.content_type or "application/octet-stream")
        
        # Store reference in MongoDB
        file_doc = {
            "id": file_id,
            "storage_path": result["path"],
            "original_filename": file.filename,
            "content_type": file.content_type,
            "size": result["size"],
            "application_id": application_id,
            "is_deleted": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.files.insert_one(file_doc)
        
        return FileUploadResponse(
            id=file_id,
            storage_path=result["path"],
            original_filename=file.filename,
            content_type=file.content_type,
            size=result["size"]
        )
    except Exception as e:
        logger.error(f"File upload failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to upload file")

@api_router.get("/files/{file_id}")
async def get_file(file_id: str):
    """Download a file by ID"""
    file_doc = await db.files.find_one({"id": file_id, "is_deleted": False}, {"_id": 0})
    if not file_doc:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        content, content_type = get_object(file_doc["storage_path"])
        return Response(
            content=content,
            media_type=file_doc.get("content_type", content_type),
            headers={"Content-Disposition": f'inline; filename="{file_doc["original_filename"]}"'}
        )
    except Exception as e:
        logger.error(f"File download failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve file")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    """Initialize services at startup"""
    try:
        init_storage()
        logger.info("Storage service initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
