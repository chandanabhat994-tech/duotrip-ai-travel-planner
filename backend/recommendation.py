import json
from datetime import datetime
from pathlib import Path
from typing import Dict, List


DATA_FILE = Path(__file__).resolve().parent / "data" / "destinations.json"


def load_destinations() -> List[Dict]:
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def get_budget_range(budget: int) -> str:
    if budget < 10000:
        return "low"
    if budget <= 20000:
        return "medium"
    return "high"


def get_month_from_date(date_str: str) -> str:
    try:
        date_obj = datetime.strptime(date_str, "%Y-%m-%d")
        return date_obj.strftime("%b").lower()
    except ValueError:
        return ""


def has_date_overlap(start1: str, end1: str, start2: str, end2: str) -> bool:
    try:
        s1 = datetime.strptime(start1, "%Y-%m-%d")
        e1 = datetime.strptime(end1, "%Y-%m-%d")
        s2 = datetime.strptime(start2, "%Y-%m-%d")
        e2 = datetime.strptime(end2, "%Y-%m-%d")
        return max(s1, s2) <= min(e1, e2)
    except ValueError:
        return False


def calculate_budget_score(destination_budget: str, user_budget: str) -> int:
    if destination_budget == user_budget:
        return 25

    compatible_pairs = {
        ("low", "medium"),
        ("medium", "low"),
        ("medium", "high"),
        ("high", "medium")
    }

    if (destination_budget, user_budget) in compatible_pairs:
        return 12

    return 0


def recommend_destinations(traveler1: Dict, traveler2: Dict) -> List[Dict]:
    destinations = load_destinations()

    preferred_continent = ""
    if traveler1.get("preferred_continent", "any").lower() == traveler2.get("preferred_continent", "any").lower():
        preferred_continent = traveler1.get("preferred_continent", "any").lower()

    if preferred_continent and preferred_continent != "any":
        destinations = [
            destination for destination in destinations
            if destination["continent"].lower() == preferred_continent
        ]

    common_interests = list(set(traveler1["interests"]) & set(traveler2["interests"]))
    common_food = list(set(traveler1["food_preferences"]) & set(traveler2["food_preferences"]))

    avg_budget = (traveler1["budget"] + traveler2["budget"]) // 2
    budget_range = get_budget_range(avg_budget)

    date_overlap = has_date_overlap(
        traveler1["start_date"],
        traveler1["end_date"],
        traveler2["start_date"],
        traveler2["end_date"]
    )

    common_trip_type = ""
    if traveler1["preferred_trip_type"].lower() == traveler2["preferred_trip_type"].lower():
        common_trip_type = traveler1["preferred_trip_type"].lower()

    travel_month = get_month_from_date(traveler1["start_date"])

    results = []

    for destination in destinations:
        score = 0
        reasons = []

        destination_interests = [item.lower() for item in destination["interests"]]
        destination_food = [item.lower() for item in destination["food_options"]]
        destination_styles = [item.lower() for item in destination["travel_style"]]

        common_interests_lower = [item.lower() for item in common_interests]
        common_food_lower = [item.lower() for item in common_food]

        interest_matches = len(set(common_interests_lower) & set(destination_interests))
        if interest_matches > 0:
            score += interest_matches * 12
            reasons.append(f"{interest_matches} common interest match(es)")

        food_matches = len(set(common_food_lower) & set(destination_food))
        if food_matches > 0:
            score += food_matches * 8
            reasons.append(f"{food_matches} food preference match(es)")

        traveler1_style = traveler1["travel_style"].lower()
        traveler2_style = traveler2["travel_style"].lower()

        if traveler1_style in destination_styles and traveler2_style in destination_styles:
            score += 20
            reasons.append("both travel styles matched")

        budget_score = calculate_budget_score(destination["budget_range"], budget_range)
        if budget_score > 0:
            score += budget_score
            reasons.append("budget compatibility matched")

        if date_overlap:
            score += 10
            reasons.append("date overlap available")

        if common_trip_type and destination["trip_type"].lower() == common_trip_type:
            score += 15
            reasons.append(f"{common_trip_type} trip type matched")

        if travel_month and travel_month in destination["best_months"]:
            score += 10
            reasons.append("season/month suitability matched")

        if preferred_continent and preferred_continent != "any":
            reasons.append(f"filtered within {destination['continent']}")

        results.append({
            "destination": destination["name"],
            "country": destination["country"],
            "continent": destination["continent"],
            "score": score,
            "estimated_cost_per_person": destination["avg_cost_per_person"],
            "trip_type": destination["trip_type"],
            "image": destination["image"],
            "famous_places": destination["famous_places"],
            "matched_reasons": reasons,
            "weather_summary": destination.get("weather_summary", "Weather information not available"),
            "ideal_trip_days": destination.get("ideal_trip_days", 3),
            "sample_itinerary": destination.get("sample_itinerary", [])
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:6]