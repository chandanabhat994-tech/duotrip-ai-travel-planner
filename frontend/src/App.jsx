import { useState } from "react";
import { motion } from "framer-motion";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const interestOptions = [
  "beaches",
  "food",
  "nature",
  "adventure",
  "culture",
  "shopping",
  "nightlife",
  "mountains",
  "relaxation",
  "history",
  "city life"
];

const foodOptions = [
  "veg",
  "non-veg",
  "seafood",
  "local cuisine",
  "international cuisine",
  "continental"
];

const travelStyleOptions = [
  "relaxed",
  "adventurous",
  "fun",
  "luxury",
  "peaceful",
  "explorative",
  "cultural"
];

const tripTypeOptions = ["domestic", "international"];

const continentOptions = [
  "any",
  "Asia",
  "Europe",
  "Africa",
  "North America",
  "South America",
  "Oceania"
];

const budgetOptions = [
  { label: "Low Budget", value: 8000 },
  { label: "Medium Budget", value: 18000 },
  { label: "High Budget", value: 45000 }
];

const popularPlaces = [
  {
    name: "Goa",
    image: "/places/goa.jpg",
    description: "Sunny beaches, nightlife, shacks, and water sports."
  },
  {
    name: "Manali",
    image: "/places/manali.jpg",
    description: "Snowy mountains, adventure, and scenic beauty."
  },
  {
    name: "Coorg",
    image: "/places/coorg.jpg",
    description: "Coffee estates, greenery, and peaceful relaxation."
  },
  {
    name: "Jaipur",
    image: "/places/jaipur.jpg",
    description: "Royal palaces, culture, shopping, and heritage."
  },
  {
    name: "Dubai",
    image: "/places/dubai.jpg",
    description: "Luxury travel, skyscrapers, shopping, and desert adventures."
  },
  {
    name: "Singapore",
    image: "/places/singapore.jpg",
    description: "Clean city life, attractions, and world-class food."
  }
];

const initialTravelerState = {
  name: "",
  budget: 18000,
  interests: [],
  food_preferences: [],
  travel_style: "relaxed",
  start_date: "",
  end_date: "",
  departure_city: "",
  preferred_trip_type: "domestic",
  preferred_continent: "any"
};

const initialErrors = {
  traveler1: {},
  traveler2: {},
  form: ""
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  }
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12
    }
  }
};

const cardVariant = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: "easeOut" }
  }
};

function App() {
  const [traveler1, setTraveler1] = useState(initialTravelerState);
  const [traveler2, setTraveler2] = useState(initialTravelerState);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(initialErrors);
  const [summary, setSummary] = useState(null);

  const handleInputChange = (traveler, setTraveler, key, value) => {
    setTraveler({
      ...traveler,
      [key]: key === "budget" ? Number(value) : value
    });
  };

  const handleEventInputChange = (traveler, setTraveler, e) => {
    const { name, value } = e.target;
    handleInputChange(traveler, setTraveler, name, value);
  };

  const handleMultiSelect = (traveler, setTraveler, field, value) => {
    const currentValues = traveler[field];
    const updatedValues = currentValues.includes(value)
      ? currentValues.filter((item) => item !== value)
      : [...currentValues, value];

    setTraveler({
      ...traveler,
      [field]: updatedValues
    });
  };

  const validateTraveler = (traveler, travelerLabel) => {
    const travelerErrors = {};

    if (!traveler.name.trim()) {
      travelerErrors.name = `${travelerLabel} name is required`;
    }

    if (traveler.interests.length === 0) {
      travelerErrors.interests = `Select at least one interest for ${travelerLabel}`;
    }

    if (traveler.food_preferences.length === 0) {
      travelerErrors.food_preferences = `Select at least one food preference for ${travelerLabel}`;
    }

    if (!traveler.start_date) {
      travelerErrors.start_date = `${travelerLabel} start date is required`;
    }

    if (!traveler.end_date) {
      travelerErrors.end_date = `${travelerLabel} end date is required`;
    }

    if (traveler.start_date && traveler.end_date && traveler.start_date > traveler.end_date) {
      travelerErrors.end_date = `${travelerLabel} end date must be after start date`;
    }

    if (!traveler.departure_city.trim()) {
      travelerErrors.departure_city = `${travelerLabel} departure city is required`;
    }

    return travelerErrors;
  };

  const validateForm = () => {
    const traveler1Errors = validateTraveler(traveler1, "Traveler 1");
    const traveler2Errors = validateTraveler(traveler2, "Traveler 2");

    let formError = "";
    if (
      traveler1.start_date &&
      traveler1.end_date &&
      traveler2.start_date &&
      traveler2.end_date
    ) {
      const latestStart =
        traveler1.start_date > traveler2.start_date
          ? traveler1.start_date
          : traveler2.start_date;

      const earliestEnd =
        traveler1.end_date < traveler2.end_date
          ? traveler1.end_date
          : traveler2.end_date;

      if (latestStart > earliestEnd) {
        formError = "Both travelers must have at least some overlapping travel dates.";
      }
    }

    const newErrors = {
      traveler1: traveler1Errors,
      traveler2: traveler2Errors,
      form: formError
    };

    setErrors(newErrors);

    return (
      Object.keys(traveler1Errors).length === 0 &&
      Object.keys(traveler2Errors).length === 0 &&
      !formError
    );
  };

  const getBudgetLabelFromValue = (budget) => {
    if (budget <= 10000) return "Low";
    if (budget <= 25000) return "Medium";
    return "High";
  };

  const buildPreferenceSummary = (t1, t2) => {
    const commonInterests = t1.interests.filter((item) => t2.interests.includes(item));
    const commonFood = t1.food_preferences.filter((item) =>
      t2.food_preferences.includes(item)
    );
    const sharedTripType =
      t1.preferred_trip_type === t2.preferred_trip_type ? t1.preferred_trip_type : "mixed";
    const sharedContinent =
      t1.preferred_continent === t2.preferred_continent ? t1.preferred_continent : "any";
    const avgBudget = Math.round((t1.budget + t2.budget) / 2);

    return {
      commonInterests,
      commonFood,
      sharedTripType,
      sharedContinent,
      avgBudget,
      budgetLevel: getBudgetLabelFromValue(avgBudget)
    };
  };

  const handleClearForm = () => {
    setTraveler1(initialTravelerState);
    setTraveler2(initialTravelerState);
    setResult(null);
    setErrors(initialErrors);
    setSummary(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    const payload = {
      traveler1,
      traveler2
    };

    try {
      const response = await fetch(`${API_BASE_URL}/recommend`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      setResult(data);
      setSummary(buildPreferenceSummary(traveler1, traveler2));
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const renderChipGroup = (title, options, selectedValues, onToggle, errorMessage) => (
    <div className="input-group">
      <label>{title}</label>
      <div className="chip-group">
        {options.map((option) => (
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ y: -2 }}
            type="button"
            key={option}
            className={`chip ${selectedValues.includes(option) ? "chip-active" : ""}`}
            onClick={() => onToggle(option)}
          >
            {option}
          </motion.button>
        ))}
      </div>
      {errorMessage && <p className="field-error">{errorMessage}</p>}
    </div>
  );

  const getScoreLabel = (score) => {
    if (score >= 80) return "Excellent Match";
    if (score >= 60) return "Strong Match";
    if (score >= 40) return "Good Match";
    return "Possible Match";
  };

  const getBudgetLabel = (cost) => {
    if (cost <= 10000) return "Budget Friendly";
    if (cost <= 25000) return "Mid Range";
    return "Premium";
  };

  const buildTopSummary = (topRecommendation) => {
    if (!topRecommendation) return "";

    const reasons = topRecommendation.matched_reasons || [];
    const firstTwoReasons = reasons.slice(0, 2).join(", ");

    return `${topRecommendation.destination} stands out as the strongest shared option for both travelers. It aligns well with your combined preferences, budget, and trip style${firstTwoReasons ? `, especially through ${firstTwoReasons}` : ""}.`;
  };

  const renderTravelerForm = (title, traveler, setTraveler, travelerErrors) => (
    <motion.div
      variants={cardVariant}
      whileHover={{ y: -4 }}
      className="traveler-card"
    >
      <div className="card-header">
        <h2>{title}</h2>
        <span className="badge">Traveler Profile</span>
      </div>

      <div className="input-group">
        <label>Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter name"
          value={traveler.name}
          onChange={(e) => handleEventInputChange(traveler, setTraveler, e)}
        />
        {travelerErrors.name && <p className="field-error">{travelerErrors.name}</p>}
      </div>

      <div className="input-group">
        <label>Budget</label>
        <select
          name="budget"
          value={traveler.budget}
          onChange={(e) => handleEventInputChange(traveler, setTraveler, e)}
        >
          {budgetOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label} (₹{option.value})
            </option>
          ))}
        </select>
      </div>

      <div className="input-group">
        <label>Preferred Continent</label>
        <select
          name="preferred_continent"
          value={traveler.preferred_continent}
          onChange={(e) => handleEventInputChange(traveler, setTraveler, e)}
        >
          {continentOptions.map((continent) => (
            <option key={continent} value={continent}>
              {continent}
            </option>
          ))}
        </select>
      </div>

      {renderChipGroup(
        "Interests",
        interestOptions,
        traveler.interests,
        (value) => handleMultiSelect(traveler, setTraveler, "interests", value),
        travelerErrors.interests
      )}

      {renderChipGroup(
        "Food Preferences",
        foodOptions,
        traveler.food_preferences,
        (value) => handleMultiSelect(traveler, setTraveler, "food_preferences", value),
        travelerErrors.food_preferences
      )}

      <div className="input-group">
        <label>Travel Style</label>
        <select
          name="travel_style"
          value={traveler.travel_style}
          onChange={(e) => handleEventInputChange(traveler, setTraveler, e)}
        >
          {travelStyleOptions.map((style) => (
            <option key={style} value={style}>
              {style}
            </option>
          ))}
        </select>
      </div>

      <div className="date-row">
        <div className="input-group">
          <label>Start Date</label>
          <input
            type="date"
            name="start_date"
            value={traveler.start_date}
            onChange={(e) => handleEventInputChange(traveler, setTraveler, e)}
          />
          {travelerErrors.start_date && <p className="field-error">{travelerErrors.start_date}</p>}
        </div>

        <div className="input-group">
          <label>End Date</label>
          <input
            type="date"
            name="end_date"
            value={traveler.end_date}
            onChange={(e) => handleEventInputChange(traveler, setTraveler, e)}
          />
          {travelerErrors.end_date && <p className="field-error">{travelerErrors.end_date}</p>}
        </div>
      </div>

      <div className="input-group">
        <label>Departure City</label>
        <input
          type="text"
          name="departure_city"
          placeholder="Enter city"
          value={traveler.departure_city}
          onChange={(e) => handleEventInputChange(traveler, setTraveler, e)}
        />
        {travelerErrors.departure_city && <p className="field-error">{travelerErrors.departure_city}</p>}
      </div>

      <div className="input-group">
        <label>Preferred Trip Type</label>
        <select
          name="preferred_trip_type"
          value={traveler.preferred_trip_type}
          onChange={(e) => handleEventInputChange(traveler, setTraveler, e)}
        >
          {tripTypeOptions.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );

  const topRecommendation = result?.recommendations?.[0];

  return (
    <div className="page">
      <motion.section
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="hero-section"
      >
        <div className="hero-overlay"></div>
        <p className="hero-tag">AI Travel Matching Platform</p>
        <motion.h1
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          DuoTrip
        </motion.h1>
        <p className="subtitle">
          Plan the perfect trip for two by balancing both travelers&apos; interests,
          budget, style, and preferences.
        </p>
      </motion.section>

      <motion.section
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="popular-section"
      >
        <div className="section-top">
          <h2>Explore Famous Places</h2>
          <p>Get inspired with popular destinations before planning your trip.</p>
        </div>

        <motion.div variants={staggerContainer} className="popular-grid">
          {popularPlaces.map((place, index) => (
            <motion.div
              key={index}
              variants={cardVariant}
              whileHover={{ y: -6, scale: 1.01 }}
              className="popular-card"
            >
              <div className="popular-card-title">{place.name}</div>
              <img src={place.image} alt={place.name} />
              <div className="popular-card-content">
                <p>{place.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.section>

      <motion.form
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        onSubmit={handleSubmit}
        className="main-form"
      >
        <div className="planner-header">
          <h2>Plan Your Trip</h2>
          <p>Choose preferences for both travelers and discover the best destination match.</p>
        </div>

        {errors.form && <div className="form-error-banner">{errors.form}</div>}

        <motion.div variants={staggerContainer} className="form-grid">
          {renderTravelerForm("Traveler 1", traveler1, setTraveler1, errors.traveler1)}
          {renderTravelerForm("Traveler 2", traveler2, setTraveler2, errors.traveler2)}
        </motion.div>

        <div className="button-wrap dual-buttons">
          <motion.button
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="submit-btn"
          >
            {loading ? "Finding Matches..." : "Find Matching Destinations"}
          </motion.button>

          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            className="clear-btn"
            onClick={handleClearForm}
          >
            Clear Form
          </motion.button>
        </div>
      </motion.form>

      {summary && (
        <motion.section
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="summary-section"
        >
          <div className="summary-card">
            <h2>Preference Summary</h2>
            <div className="summary-grid">
              <div className="summary-box">
                <span className="summary-label">Common Interests</span>
                <div className="tag-wrap">
                  {summary.commonInterests.length > 0 ? (
                    summary.commonInterests.map((item, idx) => (
                      <span key={idx} className="info-tag">{item}</span>
                    ))
                  ) : (
                    <span className="empty-text">No exact overlap</span>
                  )}
                </div>
              </div>

              <div className="summary-box">
                <span className="summary-label">Common Food Choices</span>
                <div className="tag-wrap">
                  {summary.commonFood.length > 0 ? (
                    summary.commonFood.map((item, idx) => (
                      <span key={idx} className="info-tag">{item}</span>
                    ))
                  ) : (
                    <span className="empty-text">No exact overlap</span>
                  )}
                </div>
              </div>

              <div className="summary-box">
                <span className="summary-label">Trip Type</span>
                <span className="summary-value">{summary.sharedTripType}</span>
              </div>

              <div className="summary-box">
                <span className="summary-label">Preferred Continent</span>
                <span className="summary-value">{summary.sharedContinent}</span>
              </div>

              <div className="summary-box">
                <span className="summary-label">Average Budget</span>
                <span className="summary-value">₹{summary.avgBudget}</span>
              </div>

              <div className="summary-box">
                <span className="summary-label">Budget Level</span>
                <span className="summary-value">{summary.budgetLevel}</span>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {topRecommendation && (
        <motion.section
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="spotlight-section"
        >
          <motion.div
            whileHover={{ y: -4 }}
            className="spotlight-card"
          >
            <div className="spotlight-left">
              <span className="spotlight-chip">Top Recommendation</span>
              <h2>{topRecommendation.destination}</h2>
              <p className="spotlight-location">
                {topRecommendation.country}, {topRecommendation.continent}
              </p>
              <p className="spotlight-summary">{buildTopSummary(topRecommendation)}</p>

              <div className="spotlight-stat-row">
                <div className="spotlight-stat">
                  <span className="spotlight-stat-label">Match Score</span>
                  <span className="spotlight-stat-value">{topRecommendation.score}</span>
                </div>
                <div className="spotlight-stat">
                  <span className="spotlight-stat-label">Trip Type</span>
                  <span className="spotlight-stat-value">{topRecommendation.trip_type}</span>
                </div>
                <div className="spotlight-stat">
                  <span className="spotlight-stat-label">Ideal Days</span>
                  <span className="spotlight-stat-value">{topRecommendation.ideal_trip_days}</span>
                </div>
                <div className="spotlight-stat">
                  <span className="spotlight-stat-label">Per Person</span>
                  <span className="spotlight-stat-value">₹{topRecommendation.estimated_cost_per_person}</span>
                </div>
              </div>

              <div className="spotlight-pill-row">
                <span className="result-pill top-pill">Top Match</span>
                <span className="result-pill match-pill">{getScoreLabel(topRecommendation.score)}</span>
                <span className="result-pill budget-pill">
                  {getBudgetLabel(topRecommendation.estimated_cost_per_person)}
                </span>
              </div>
            </div>

            <motion.div
              className="spotlight-right"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <img
                src={topRecommendation.image || "/places/default.jpg"}
                alt={topRecommendation.destination}
                className="spotlight-image"
              />
            </motion.div>
          </motion.div>
        </motion.section>
      )}

      {result && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="results-section"
        >
          <h2>{result.message}</h2>
          <motion.div variants={staggerContainer} className="results-grid">
            {result.recommendations?.map((item, index) => (
              <motion.div
                key={index}
                variants={cardVariant}
                whileHover={{ y: -5 }}
                className={`result-card ${index === 0 ? "top-result-card" : ""}`}
              >
                <div className="result-title-bar">
                  <div>
                    <h3>{item.destination}</h3>
                    <p>
                      {item.country}, {item.continent}
                    </p>
                  </div>

                  <div className="result-badge-stack">
                    {index === 0 && <span className="result-pill top-pill">Top Match</span>}
                    <span className="result-pill match-pill">{getScoreLabel(item.score)}</span>
                    <span className="result-pill budget-pill">
                      {getBudgetLabel(item.estimated_cost_per_person)}
                    </span>
                  </div>
                </div>

                <div className="result-image-wrap">
                  <img
                    src={item.image || "/places/default.jpg"}
                    alt={item.destination}
                    className="result-image"
                  />
                  <div className="result-rank">#{index + 1}</div>
                </div>

                <div className="result-content">
                  <div className="result-stats">
                    <div className="stat-box">
                      <span className="stat-label">Match Score</span>
                      <span className="stat-value">{item.score}</span>
                    </div>
                    <div className="stat-box">
                      <span className="stat-label">Trip Type</span>
                      <span className="stat-value">{item.trip_type}</span>
                    </div>
                    <div className="stat-box">
                      <span className="stat-label">Per Person</span>
                      <span className="stat-value">₹{item.estimated_cost_per_person}</span>
                    </div>
                  </div>

                  {item.weather_summary && (
                    <div className="reasons-box">
                      <h4>Weather</h4>
                      <p>{item.weather_summary}</p>
                    </div>
                  )}

                  {item.sample_itinerary && item.sample_itinerary.length > 0 && (
                    <div className="reasons-box">
                      <h4>Mini Itinerary ({item.ideal_trip_days} days)</h4>
                      <ul>
                        {item.sample_itinerary.map((plan, idx) => (
                          <li key={idx}>{plan}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.famous_places && item.famous_places.length > 0 && (
                    <div className="reasons-box">
                      <h4>Famous Places</h4>
                      <div className="tag-wrap">
                        {item.famous_places.map((place, idx) => (
                          <span key={idx} className="info-tag">
                            {place}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.matched_reasons && item.matched_reasons.length > 0 && (
                    <div className="reasons-box">
                      <h4>Why this matched</h4>
                      <ul>
                        {item.matched_reasons.map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

export default App;