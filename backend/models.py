from pydantic import BaseModel
from typing import List


class Traveler(BaseModel):
    name: str
    budget: int
    interests: List[str]
    food_preferences: List[str]
    travel_style: str
    start_date: str
    end_date: str
    departure_city: str
    preferred_trip_type: str
    preferred_continent: str


class DuoTripRequest(BaseModel):
    traveler1: Traveler
    traveler2: Traveler