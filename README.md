# DuoTrip

**DuoTrip** is an AI-powered travel and experience planner designed for **two users**. It collects travel preferences such as **budget, interests, food choices, travel style, dates, trip type, and continent**, then recommends mutually suitable destinations with **weather summary, famous places, itinerary suggestions, and cost-aware trip options**.

---
Checkout - https://duotrip-ai-travel-planner.vercel.app/
---

## Project Overview

Collaborative travel planning is often difficult because two travelers may have different priorities, budgets, and travel preferences. DuoTrip solves this by identifying common interests and balancing both users’ choices to generate destination recommendations that work for both people.

The system uses a recommendation engine to:
- compare shared traveler preferences
- filter destinations by trip type and continent
- score destinations based on compatibility
- generate a more personalized trip-planning experience

---

## Features

- Two-traveler preference matching
- Global destination recommendation dataset
- Continent-based filtering
- Budget-aware matching
- Trip type filtering
- Weather summary for destinations
- Famous places preview
- Mini itinerary generation
- Top recommendation spotlight
- Preference summary section
- Animated React UI with Framer Motion
- FastAPI backend recommendation engine

---

## Tech Stack

### Frontend
- React
- CSS
- Framer Motion

### Backend
- FastAPI
- Python

### Data
- JSON dataset for global destinations

---

## Project Structure

```bash
DuoTrip/
│
├── backend/
│   ├── data/
│   │   └── destinations.json
│   ├── main.py
│   ├── models.py
│   ├── recommendation.py
│   └── venv/
│
├── frontend/
│   ├── public/
│   │   └── places/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
