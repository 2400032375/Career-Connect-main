from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Header, Query, File, UploadFile, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import requests
from bson import ObjectId

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== AUTH HELPERS ====================
JWT_ALGORITHM = "HS256"

def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=15), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["id"] = str(user["_id"])
        user.pop("_id", None)
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== OBJECT STORAGE ====================
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
APP_NAME = "careerconnect"
storage_key = None

def init_storage():
    global storage_key
    if storage_key:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str) -> tuple[bytes, str]:
    key = init_storage()
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# ==================== MODELS ====================
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    profile: Optional[dict] = None
    resume_path: Optional[str] = None
    created_at: str

class JobCreate(BaseModel):
    title: str
    company: str
    location: str
    salary: str
    description: str
    requirements: Optional[str] = None

class JobResponse(BaseModel):
    id: str
    title: str
    company: str
    location: str
    salary: str
    description: str
    requirements: Optional[str] = None
    posted_by: str
    posted_by_name: Optional[str] = None
    status: str
    created_at: str

class ApplicationCreate(BaseModel):
    job_id: str

class ApplicationResponse(BaseModel):
    id: str
    student_id: str
    student_name: Optional[str] = None
    student_email: Optional[str] = None
    job_id: str
    job_title: Optional[str] = None
    company: Optional[str] = None
    status: str
    applied_date: str

class UpdateRoleRequest(BaseModel):
    role: str

class UpdateApplicationStatus(BaseModel):
    status: str

# ==================== STARTUP ====================
@app.on_event("startup")
async def startup():
    try:
        init_storage()
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
    
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    
    # Seed admin
    await seed_admin()
    await seed_dummy_data()

async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@careerconnect.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hashed,
            "name": "Admin",
            "role": "admin",
            "profile": {},
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info(f"Admin user created: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})
        logger.info("Admin password updated")
    
    # Update test credentials
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write("# Test Credentials\n\n")
        f.write("## Admin Account\n")
        f.write(f"- Email: {admin_email}\n")
        f.write(f"- Password: {admin_password}\n")
        f.write(f"- Role: admin\n\n")
        f.write("## Auth Endpoints\n")
        f.write("- POST /api/auth/register\n")
        f.write("- POST /api/auth/login\n")
        f.write("- GET /api/auth/me\n")
        f.write("- POST /api/auth/logout\n")

async def seed_dummy_data():
    # Check if data already exists
    user_count = await db.users.count_documents({})
    if user_count > 1:  # More than just admin
        logger.info("Dummy data already exists")
        return
    
    logger.info("Seeding dummy data...")
    
    # Create 10 students
    student_ids = []
    for i in range(1, 11):
        student = {
            "email": f"student{i}@test.com",
            "password_hash": hash_password("password123"),
            "name": f"Student {i}",
            "role": "student",
            "profile": {"department": ["Computer Science", "Electronics", "Mechanical"][i % 3]},
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        result = await db.users.insert_one(student)
        student_ids.append(str(result.inserted_id))
    
    # Create 5 employers
    employer_ids = []
    companies = ["Tech Innovators Pvt. Ltd.", "Global Solutions Inc.", "Smart Systems Corp.", "Digital Ventures", "Future Tech Ltd."]
    for i, company in enumerate(companies, 1):
        employer = {
            "email": f"employer{i}@test.com",
            "password_hash": hash_password("password123"),
            "name": f"Recruiter {i}",
            "role": "employer",
            "profile": {"company": company},
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        result = await db.users.insert_one(employer)
        employer_ids.append(str(result.inserted_id))
    
    # Create 2 placement officers
    for i in range(1, 3):
        officer = {
            "email": f"officer{i}@test.com",
            "password_hash": hash_password("password123"),
            "name": f"Placement Officer {i}",
            "role": "placement_officer",
            "profile": {},
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(officer)
    
    # Create 8 jobs
    job_ids = []
    jobs_data = [
        {"title": "Software Engineer", "company": "Tech Innovators Pvt. Ltd.", "location": "Bangalore", "salary": "₹8-12 LPA", "description": "Full-stack development role", "requirements": "React, Node.js, MongoDB"},
        {"title": "Frontend Developer", "company": "Digital Ventures", "location": "Mumbai", "salary": "₹6-10 LPA", "description": "Build modern web interfaces", "requirements": "React, JavaScript, CSS"},
        {"title": "Backend Developer", "company": "Global Solutions Inc.", "location": "Pune", "salary": "₹7-11 LPA", "description": "API development and database design", "requirements": "Python, FastAPI, PostgreSQL"},
        {"title": "Data Analyst", "company": "Smart Systems Corp.", "location": "Hyderabad", "salary": "₹5-8 LPA", "description": "Analyze business data", "requirements": "Python, SQL, Tableau"},
        {"title": "DevOps Engineer", "company": "Future Tech Ltd.", "location": "Bangalore", "salary": "₹9-14 LPA", "description": "CI/CD and cloud infrastructure", "requirements": "AWS, Docker, Kubernetes"},
        {"title": "UI/UX Designer", "company": "Digital Ventures", "location": "Remote", "salary": "₹6-9 LPA", "description": "Design user experiences", "requirements": "Figma, Adobe XD"},
        {"title": "Mobile Developer", "company": "Tech Innovators Pvt. Ltd.", "location": "Chennai", "salary": "₹7-10 LPA", "description": "Build mobile applications", "requirements": "React Native, Flutter"},
        {"title": "QA Engineer", "company": "Global Solutions Inc.", "location": "Noida", "salary": "₹5-7 LPA", "description": "Test automation", "requirements": "Selenium, Jest"}
    ]
    
    for i, job_data in enumerate(jobs_data):
        job = {
            **job_data,
            "posted_by": employer_ids[i % len(employer_ids)],
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        result = await db.jobs.insert_one(job)
        job_ids.append(str(result.inserted_id))
    
    # Create 20 applications
    statuses = ["pending", "under_review", "shortlisted", "rejected", "selected"]
    for i in range(20):
        application = {
            "student_id": student_ids[i % len(student_ids)],
            "job_id": job_ids[i % len(job_ids)],
            "status": statuses[i % len(statuses)],
            "applied_date": datetime.now(timezone.utc).isoformat()
        }
        await db.applications.insert_one(application)
    
    logger.info("Dummy data seeded successfully")

# ==================== AUTH ROUTES ====================
@api_router.post("/auth/register")
async def register(user: UserRegister, response: Response):
    email = user.email.lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password_hash = hash_password(user.password)
    new_user = {
        "email": email,
        "password_hash": password_hash,
        "name": user.name,
        "role": "student",  # All new users are students
        "profile": {},
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.users.insert_one(new_user)
    user_id = str(result.inserted_id)
    
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {"id": user_id, "name": user.name, "email": email, "role": "student", "profile": {}, "created_at": new_user["created_at"]}

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response):
    email = credentials.email.lower()
    user = await db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return {
        "id": user_id,
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "profile": user.get("profile", {}),
        "resume_path": user.get("resume_path"),
        "created_at": user["created_at"]
    }

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    return user

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    return {"message": "Logged out successfully"}

# ==================== JOB ROUTES ====================
@api_router.get("/jobs")
async def get_jobs(request: Request):
    try:
        user = await get_current_user(request)
    except:
        user = None
    
    query = {"status": "active"}
    if user and user["role"] == "employer":
        query = {"posted_by": user["id"]}
    
    jobs = await db.jobs.find(query).to_list(1000)
    for job in jobs:
        job["id"] = str(job.pop("_id"))
        # Get poster name
        if "posted_by" in job:
            poster = await db.users.find_one({"_id": ObjectId(job["posted_by"])})
            if poster:
                job["posted_by_name"] = poster.get("name")
    return jobs

@api_router.post("/jobs")
async def create_job(job: JobCreate, request: Request):
    user = await get_current_user(request)
    if user["role"] not in ["employer", "admin"]:
        raise HTTPException(status_code=403, detail="Only employers can post jobs")
    
    new_job = {
        **job.dict(),
        "posted_by": user["id"],
        "status": "active",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.jobs.insert_one(new_job)
    new_job["id"] = str(result.inserted_id)
    new_job.pop("_id", None)
    return new_job

@api_router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    job = await db.jobs.find_one({"_id": ObjectId(job_id)}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    job["id"] = job_id
    return job

# ==================== APPLICATION ROUTES ====================
@api_router.post("/applications")
async def apply_job(application: ApplicationCreate, request: Request):
    user = await get_current_user(request)
    if user["role"] != "student":
        raise HTTPException(status_code=403, detail="Only students can apply")
    
    # Check if already applied
    existing = await db.applications.find_one({"student_id": user["id"], "job_id": application.job_id})
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this job")
    
    new_application = {
        "student_id": user["id"],
        "job_id": application.job_id,
        "status": "pending",
        "applied_date": datetime.now(timezone.utc).isoformat()
    }
    result = await db.applications.insert_one(new_application)
    new_application["id"] = str(result.inserted_id)
    new_application.pop("_id", None)
    return new_application

@api_router.get("/applications")
async def get_applications(request: Request):
    user = await get_current_user(request)
    
    if user["role"] == "student":
        query = {"student_id": user["id"]}
    elif user["role"] == "employer":
        # Get jobs posted by this employer
        jobs = await db.jobs.find({"posted_by": user["id"]}, {"_id": 1}).to_list(1000)
        job_ids = [str(job["_id"]) for job in jobs]
        query = {"job_id": {"$in": job_ids}}
    else:
        query = {}
    
    applications = await db.applications.find(query).to_list(1000)
    
    # Enrich with student and job details
    for app in applications:
        app["id"] = str(app.pop("_id"))
        
        # Get student details
        student = await db.users.find_one({"_id": ObjectId(app["student_id"])})
        if student:
            app["student_name"] = student.get("name")
            app["student_email"] = student.get("email")
        
        # Get job details
        job = await db.jobs.find_one({"_id": ObjectId(app["job_id"])})
        if job:
            app["job_title"] = job.get("title")
            app["company"] = job.get("company")
    
    return applications

@api_router.put("/applications/{app_id}/status")
async def update_application_status(app_id: str, update: UpdateApplicationStatus, request: Request):
    user = await get_current_user(request)
    if user["role"] not in ["employer", "placement_officer", "admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    result = await db.applications.update_one(
        {"_id": ObjectId(app_id)},
        {"$set": {"status": update.status}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    
    return {"message": "Status updated"}

# ==================== USER/ADMIN ROUTES ====================
@api_router.get("/users")
async def get_users(request: Request):
    user = await get_current_user(request)
    if user["role"] not in ["admin", "placement_officer"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    users = await db.users.find({}, {"password_hash": 0}).to_list(1000)
    for u in users:
        u["id"] = str(u.pop("_id"))
    return users

@api_router.put("/users/{user_id}/role")
async def update_user_role(user_id: str, update: UpdateRoleRequest, request: Request):
    user = await get_current_user(request)
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admin can change roles")
    
    if update.role not in ["student", "employer", "placement_officer", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    result = await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"role": update.role}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "Role updated"}

# ==================== FILE UPLOAD ROUTES ====================
@api_router.post("/upload/resume")
async def upload_resume(file: UploadFile = File(...), request: Request = None):
    user = await get_current_user(request)
    if user["role"] != "student":
        raise HTTPException(status_code=403, detail="Only students can upload resumes")
    
    ext = file.filename.split(".")[-1] if "." in file.filename else "pdf"
    path = f"{APP_NAME}/resumes/{user['id']}/{uuid.uuid4()}.{ext}"
    data = await file.read()
    result = put_object(path, data, file.content_type or "application/pdf")
    
    # Update user record
    await db.users.update_one(
        {"_id": ObjectId(user["id"])},
        {"$set": {"resume_path": result["path"]}}
    )
    
    return {"path": result["path"], "message": "Resume uploaded successfully"}

@api_router.post("/upload/logo")
async def upload_logo(file: UploadFile = File(...), request: Request = None):
    user = await get_current_user(request)
    if user["role"] != "employer":
        raise HTTPException(status_code=403, detail="Only employers can upload logos")
    
    ext = file.filename.split(".")[-1] if "." in file.filename else "png"
    path = f"{APP_NAME}/logos/{user['id']}/{uuid.uuid4()}.{ext}"
    data = await file.read()
    result = put_object(path, data, file.content_type or "image/png")
    
    return {"path": result["path"], "message": "Logo uploaded successfully"}

@api_router.get("/files/{path:path}")
async def download_file(path: str, request: Request, auth: str = Query(None)):
    try:
        if auth:
            # Validate query param token
            payload = jwt.decode(auth, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        else:
            user = await get_current_user(request)
    except:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        data, content_type = get_object(path)
        return Response(content=data, media_type=content_type)
    except:
        raise HTTPException(status_code=404, detail="File not found")

# ==================== STATS/DASHBOARD ROUTES ====================
@api_router.get("/stats/dashboard")
async def get_dashboard_stats(request: Request):
    user = await get_current_user(request)
    
    if user["role"] == "student":
        # Student dashboard stats - ONLY their data
        applications = await db.applications.find({"student_id": user["id"]}).to_list(1000)
        total_jobs = await db.jobs.count_documents({"status": "active"})
        
        status_counts = {"pending": 0, "under_review": 0, "shortlisted": 0, "rejected": 0, "selected": 0}
        for app in applications:
            status = app.get("status", "pending")
            if status in status_counts:
                status_counts[status] += 1
        
        # Application trend data for this student
        trend_data = []
        for i, month in enumerate(['Jan', 'Feb', 'Mar']):
            count = len([a for a in applications[:i+1]]) if i < len(applications) else len(applications)
            trend_data.append({"month": month, "applications": count})
        
        return {
            "total_jobs": total_jobs,
            "total_applications": len(applications),
            "selected": status_counts["selected"],
            "pending": status_counts["pending"],
            "status_breakdown": status_counts,
            "trend_data": trend_data
        }
    
    elif user["role"] == "employer":
        # Employer dashboard stats - ONLY their posted jobs
        jobs = await db.jobs.find({"posted_by": user["id"]}).to_list(1000)
        job_ids = [str(job["_id"]) for job in jobs]
        applications = await db.applications.find({"job_id": {"$in": job_ids}}).to_list(1000) if job_ids else []
        
        shortlisted = len([a for a in applications if a.get("status") == "shortlisted"])
        
        return {
            "total_jobs": len(jobs),
            "total_applicants": len(applications),
            "active_drives": len([j for j in jobs if j.get("status") == "active"]),
            "shortlisted": shortlisted
        }
    
    elif user["role"] == "placement_officer":
        # Placement officer stats
        total_students = await db.users.count_documents({"role": "student"})
        all_applications = await db.applications.find({}).to_list(1000)
        placed = len([a for a in all_applications if a.get("status") == "selected"])
        
        return {
            "total_students": total_students,
            "placed_students": placed,
            "placement_percentage": round((placed / total_students * 100) if total_students > 0 else 0, 2),
            "total_applications": len(all_applications)
        }
    
    else:  # admin
        total_users = await db.users.count_documents({})
        total_students = await db.users.count_documents({"role": "student"})
        total_employers = await db.users.count_documents({"role": "employer"})
        total_jobs = await db.jobs.count_documents({})
        total_applications = await db.applications.count_documents({})
        
        return {
            "total_users": total_users,
            "total_students": total_students,
            "total_employers": total_employers,
            "total_jobs": total_jobs,
            "total_applications": total_applications
        }

# Include the router
app.include_router(api_router)

# Health check endpoint
@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "Backend running", "database": "connected"}

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()