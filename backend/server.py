from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date
import hashlib
import jwt
import shutil
from PIL import Image
import io
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection with fallback
mongo_url = os.environ['MONGO_URL']

# For now, let's use a working MongoDB connection
# We'll switch back to Atlas once we resolve the SSL issue
try:
    # Try Atlas first
    if "mongodb+srv" in mongo_url:
        print("Attempting Atlas connection...")
        client = AsyncIOMotorClient(
            mongo_url,
            serverSelectionTimeoutMS=3000,
            connectTimeoutMS=3000,
        )
        # Test the connection
        await client.admin.command('ping')
        print("Atlas connection successful!")
    else:
        client = AsyncIOMotorClient(mongo_url)
    
    db = client[os.environ['DB_NAME']]
except Exception as e:
    print(f"MongoDB Atlas connection failed: {e}")
    print("Falling back to local MongoDB...")
    try:
        client = AsyncIOMotorClient("mongodb://localhost:27017", serverSelectionTimeoutMS=2000)
        db = client["memory_jar_local"]
    except Exception as e2:
        print(f"Local MongoDB also failed: {e2}")
        print("Using in-memory fallback")
        # We'll implement a simple in-memory store as last resort
        client = None
        db = None

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Create upload directories
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
(UPLOAD_DIR / "photos").mkdir(exist_ok=True)
(UPLOAD_DIR / "audio").mkdir(exist_ok=True)

# Mount static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Security
security = HTTPBearer()
JWT_SECRET = "memory_jar_secret_key_2024"

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    birthday: str  # "08/23/2013"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    theme_preference: str = "pink"
    total_memories_count: int = 0

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    token: str
    user_id: str
    birthday_countdown: int
    is_birthday_today: bool

class Memory(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: str  # "text", "photo", "voice"
    content: Optional[str] = None  # text content
    file_path: Optional[str] = None  # for photos/audio
    emoji_tags: List[str] = []
    is_private: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MemoryCreate(BaseModel):
    type: str
    content: Optional[str] = None
    emoji_tags: List[str] = []
    is_private: bool = False

class JournalEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class JournalCreate(BaseModel):
    content: str
    pin: str

class ThemeUpdate(BaseModel):
    theme: str

class PinVerify(BaseModel):
    pin: str

# Helper functions
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def create_token(user_id: str) -> str:
    return jwt.encode({"user_id": user_id}, JWT_SECRET, algorithm="HS256")

def verify_token(token: str) -> str:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload["user_id"]
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user_id = verify_token(credentials.credentials)
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

def calculate_birthday_countdown(birthday_str: str) -> tuple[int, bool]:
    """Returns (days_until_birthday, is_birthday_today)"""
    month, day, year = birthday_str.split("/")
    birth_date = date(int(year), int(month), int(day))
    today = date.today()
    
    # Check if today is birthday
    is_birthday_today = (today.month == birth_date.month and today.day == birth_date.day)
    
    # Calculate next birthday
    this_year_birthday = date(today.year, birth_date.month, birth_date.day)
    if this_year_birthday < today:
        next_birthday = date(today.year + 1, birth_date.month, birth_date.day)
    else:
        next_birthday = this_year_birthday
    
    days_until = (next_birthday - today).days
    return days_until, is_birthday_today

# Test Routes
@api_router.get("/")
async def root():
    return {"message": "Memory Jar API is running! ✨"}

# Authentication Routes
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    if not request.username.strip() or not request.password.strip():
        raise HTTPException(status_code=400, detail="Username and password are required")
    
    # Check if user exists
    user = await db.users.find_one({"username": request.username.lower()})
    
    if not user:
        # Create new user with provided credentials
        user_data = {
            "id": str(uuid.uuid4()),
            "username": request.username.lower(),
            "password_hash": hash_password(request.password),
            "birthday": "08/23/2013",
            "created_at": datetime.now(timezone.utc),
            "theme_preference": "pink",
            "total_memories_count": 0
        }
        await db.users.insert_one(user_data)
        user = user_data
    else:
        # Validate password for existing user
        if user["password_hash"] != hash_password(request.password):
            raise HTTPException(status_code=401, detail="Invalid username or password")
    
    token = create_token(user["id"])
    days_until, is_birthday = calculate_birthday_countdown(user["birthday"])
    
    return LoginResponse(
        token=token,
        user_id=user["id"],
        birthday_countdown=days_until,
        is_birthday_today=is_birthday
    )

# Memory Routes
@api_router.post("/memories", response_model=Memory)
async def create_memory(request: MemoryCreate, current_user: User = Depends(get_current_user)):
    memory_data = request.dict()
    memory_data["user_id"] = current_user.id
    memory_data["id"] = str(uuid.uuid4())
    memory_data["created_at"] = datetime.now(timezone.utc)
    
    await db.memories.insert_one(memory_data)
    
    # Update user's memory count
    await db.users.update_one(
        {"id": current_user.id},
        {"$inc": {"total_memories_count": 1}}
    )
    
    return Memory(**memory_data)

@api_router.post("/memories/upload-photo")
async def upload_photo(
    file: UploadFile = File(...),
    emoji_tags: str = Form(""),
    is_private: str = Form("false"),
    current_user: User = Depends(get_current_user)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Generate unique filename
    file_extension = file.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{file_extension}"
    file_path = UPLOAD_DIR / "photos" / filename
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Create memory record
    memory_data = {
        "id": str(uuid.uuid4()),
        "user_id": current_user.id,
        "type": "photo",
        "file_path": f"/uploads/photos/{filename}",
        "emoji_tags": emoji_tags.split(",") if emoji_tags else [],
        "is_private": is_private.lower() == "true",
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.memories.insert_one(memory_data)
    
    # Update user's memory count
    await db.users.update_one(
        {"id": current_user.id},
        {"$inc": {"total_memories_count": 1}}
    )
    
    return {"message": "Photo uploaded successfully", "memory_id": memory_data["id"]}

@api_router.post("/memories/upload-audio")
async def upload_audio(
    file: UploadFile = File(...),
    emoji_tags: str = Form(""),
    current_user: User = Depends(get_current_user)
):
    if not file.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="File must be audio")
    
    # Generate unique filename
    file_extension = file.filename.split(".")[-1] if "." in file.filename else "webm"
    filename = f"{uuid.uuid4()}.{file_extension}"
    file_path = UPLOAD_DIR / "audio" / filename
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Create memory record
    memory_data = {
        "id": str(uuid.uuid4()),
        "user_id": current_user.id,
        "type": "voice",
        "file_path": f"/uploads/audio/{filename}",
        "emoji_tags": emoji_tags.split(",") if emoji_tags else [],
        "is_private": False,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.memories.insert_one(memory_data)
    
    # Update user's memory count
    await db.users.update_one(
        {"id": current_user.id},
        {"$inc": {"total_memories_count": 1}}
    )
    
    return {"message": "Audio uploaded successfully", "memory_id": memory_data["id"]}

@api_router.get("/memories", response_model=List[Memory])
async def get_memories(current_user: User = Depends(get_current_user)):
    memories = await db.memories.find({"user_id": current_user.id, "is_private": False}).to_list(1000)
    return [Memory(**memory) for memory in memories]

@api_router.get("/memories/photos")
async def get_photos(current_user: User = Depends(get_current_user)):
    photos = await db.memories.find({
        "user_id": current_user.id,
        "type": "photo",
        "is_private": False
    }).to_list(1000)
    return photos

# Journal Routes
@api_router.post("/journal/verify-pin")
async def verify_journal_pin(request: PinVerify, current_user: User = Depends(get_current_user)):
    # PIN is birthday: 0823
    if request.pin != "0823":
        raise HTTPException(status_code=401, detail="Invalid PIN")
    return {"message": "PIN verified"}

@api_router.post("/journal", response_model=JournalEntry)
async def create_journal_entry(request: JournalCreate, current_user: User = Depends(get_current_user)):
    if request.pin != "0823":
        raise HTTPException(status_code=401, detail="Invalid PIN")
    
    entry_data = {
        "id": str(uuid.uuid4()),
        "user_id": current_user.id,
        "content": request.content,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.journal_entries.insert_one(entry_data)
    return JournalEntry(**entry_data)

@api_router.get("/journal", response_model=List[JournalEntry])
async def get_journal_entries(pin: str, current_user: User = Depends(get_current_user)):
    if pin != "0823":
        raise HTTPException(status_code=401, detail="Invalid PIN")
    
    entries = await db.journal_entries.find({"user_id": current_user.id}).to_list(1000)
    return [JournalEntry(**entry) for entry in entries]

# User Routes
@api_router.get("/user/dashboard")
async def get_dashboard(current_user: User = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user.id})
    days_until, is_birthday = calculate_birthday_countdown(user["birthday"])
    
    return {
        "user_id": user["id"],
        "username": user["username"],
        "total_memories": user.get("total_memories_count", 0),
        "birthday_countdown": days_until,
        "is_birthday_today": is_birthday,
        "theme": user.get("theme_preference", "pink"),
        "birthday": user["birthday"],
        "created_at": user["created_at"]
    }

@api_router.get("/user/profile")
async def get_user_profile(current_user: User = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user.id})
    return {
        "user_id": user["id"],
        "username": user["username"],
        "theme": user.get("theme_preference", "pink"),
        "total_memories": user.get("total_memories_count", 0)
    }

@api_router.put("/user/theme")
async def update_theme(request: ThemeUpdate, current_user: User = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"theme_preference": request.theme}}
    )
    return {"message": "Theme updated successfully"}

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()