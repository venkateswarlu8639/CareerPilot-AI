
import os
from io import BytesIO

from dotenv import load_dotenv
from groq import Groq
from pydantic import BaseModel
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

app = FastAPI(
    title="CareerPilot AI",
    description="AI Powered Job and Placement Assistant"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5174",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to CareerPilot AI!",
        "status": "Running successfully"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF resume."
        )

    content = await file.read()

    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="File size must be below 5 MB."
        )

    try:
        reader = PdfReader(BytesIO(content))

        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""

        if not text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in PDF."
            )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read this PDF."
        )

    skills = [
        "Python", "Java", "SQL", "Excel",
        "Power BI", "Machine Learning",
        "Artificial Intelligence", "React",
        "JavaScript", "HTML", "CSS",
        "FastAPI", "MongoDB", "AWS",
        "Data Analysis"
    ]

    found_skills = []

    for skill in skills:
        if skill.lower() in text.lower():
            found_skills.append(skill)

    missing_skills = [
        skill for skill in skills
        if skill not in found_skills
    ]

    score = min(
        100,
        round((len(found_skills) / len(skills)) * 100)
    )

    return {
        "filename": file.filename,
        "resume_score": score,
        "skills_identified": found_skills,
        "missing_skills": missing_skills,
        "total_skills": len(found_skills),
        "extracted_text": text[:3000],
        "message": "Resume analyzed successfully!"
    }


# JOB RECOMMENDATION ENGINE

JOB_ROLES = [
    {
        "role": "Python Developer",
        "skills": ["Python", "SQL", "Git", "FastAPI"]
    },
    {
        "role": "Data Analyst",
        "skills": ["Python", "SQL", "Excel", "Power BI"]
    },
    {
        "role": "AI/ML Engineer",
        "skills": [
            "Python", "Machine Learning",
            "Artificial Intelligence", "SQL"
        ]
    },
    {
        "role": "Full Stack Developer",
        "skills": ["HTML", "CSS", "JavaScript", "React", "MongoDB"]
    },
    {
        "role": "Backend Developer",
        "skills": ["Python", "FastAPI", "SQL", "MongoDB"]
    }
]


@app.post("/recommend-jobs")
async def recommend_jobs(payload: dict):
    user_skills = [
        skill.lower()
        for skill in payload.get("skills", [])
    ]

    recommendations = []

    for job in JOB_ROLES:
        required_skills = job["skills"]

        matched = [
            skill for skill in required_skills
            if skill.lower() in user_skills
        ]

        missing = [
            skill for skill in required_skills
            if skill.lower() not in user_skills
        ]

        score = round(
            (len(matched) / len(required_skills)) * 100
        )

        recommendations.append({
            "role": job["role"],
            "match_percentage": score,
            "matched_skills": matched,
            "missing_skills": missing
        })

    recommendations.sort(
        key=lambda x: x["match_percentage"],
        reverse=True
    )

    return {
        "recommendations": recommendations
    }


# AI CAREER ASSISTANT - GROQ API

class ChatRequest(BaseModel):
    message: str


@app.post("/career-assistant")
def career_assistant(request: ChatRequest):
    if not client:
        raise HTTPException(
            status_code=500,
            detail="Groq API key is not configured."
        )

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are CareerPilot AI, a helpful career mentor. "
                        "Help students with placements, resumes, Python, "
                        "SQL, Data Analytics, interviews and career planning. "
                        "Give practical, beginner-friendly answers."
                    )
                },
                {
                    "role": "user",
                    "content": request.message
                }
            ],
            max_tokens=1500
        )

        return {
            "reply": response.choices[0].message.content
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Groq API error: {str(e)}"
        )
