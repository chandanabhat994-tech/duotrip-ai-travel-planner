from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import DuoTripRequest
from recommendation import recommend_destinations

app = FastAPI(title="DuoTrip API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://duotrip-ai-travel-planner.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Welcome to DuoTrip API"}

@app.post("/recommend")
def recommend_trip(data: DuoTripRequest):
    traveler1 = data.traveler1.model_dump()
    traveler2 = data.traveler2.model_dump()

    recommendations = recommend_destinations(traveler1, traveler2)

    return {
        "message": "Top destination matches found successfully",
        "recommendations": recommendations
    }