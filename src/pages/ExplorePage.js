import React, { useEffect, useState } from "react";
import "./ExplorePage.css";
import { getExplorePlaces } from "../supabase/exploreService";
import { createExplore } from "../supabase/exploreService";

export default function Explore() {
  const [places, setPlaces] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [cardImageIndex, setCardImageIndex] = useState({});

  const [suggestion, setSuggestion] = useState({ title: "", location: "", category: "", description: "" });

  const categories = [
    "All", "Trending", "Nature", "Horror", "Ancient",
    "Forest", "Untouched", "Hidden Gems", "Abandoned", "Islands",
  ];

  const handleTouchStart = (id, e) => {
    const touch = e.touches[0];
    setCardImageIndex(prev => ({ ...prev, [`${id}_startX`]: touch.clientX }));
  };

  const handleTouchEnd = (id, images, e) => {
    const startX = cardImageIndex[`${id}_startX`];
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;
    if (Math.abs(diff) < 50) return;
    const currentIdx = cardImageIndex[id] || 0;
    if (diff > 0) {
      setCardImageIndex(prev => ({ ...prev, [id]: Math.min(currentIdx + 1, images.length - 1) }));
    } else {
      setCardImageIndex(prev => ({ ...prev, [id]: Math.max(currentIdx - 1, 0) }));
    }
  };

  useEffect(() => {
    const load = async () => {
      const { data } = await getExplorePlaces();
      setPlaces(data || []);
    };
    load();
  }, []);

  const handleSubmit = async () => {
    if (!suggestion.title?.trim() || !suggestion.location?.trim()) {
      alert("Title and location are required");
      return;
    }

    const { error } = await createExplore({
      title: suggestion.title,
      location: suggestion.location,
      category: suggestion.category,
      description: suggestion.description,
    });

    if (error) {
      console.error(error);
      alert("Failed to submit ❌");
    } else {
      alert("Submitted successfully ✅");
      setSuggestion({ title: "", location: "", category: "", description: "" });
    }
  };

  // ✅ FIXED: filtered is now properly defined before return
  const filtered = places.filter((p) => {
    const searchMatch =
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase());
    const categoryMatch =
      activeCategory === "All" ||
      p.category === activeCategory ||
      p.category?.includes(activeCategory);
    return searchMatch && categoryMatch;
  });

  return (
    <div className="explore-page">
      <div className="explore-header">
        <h1 className="explore-title">🧭 Explore</h1>
        <p className="explore-quote">"What we have seen is a drop, what we have not is an ocean."</p>
      </div>

      <input
        className="search"
        placeholder="Explore Unexplored..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="categories">
        {categories.map((cat) => (
          <span
            key={cat}
            className={activeCategory === cat ? "chip active" : "chip"}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </span>
        ))}
      </div>

      <div className="places">
        {/* ✅ FIXED: swipe logic is now inside return, old map removed */}
        {filtered.map((place) => {
          const imgIndex = cardImageIndex[place.id] || 0;
          const images = place.images || [];
          return (
            <div
              key={place.id}
              className="place-card"
              onTouchStart={(e) => handleTouchStart(place.id, e)}
              onTouchEnd={(e) => handleTouchEnd(place.id, images, e)}
            >
              <img src={images[imgIndex]} alt="" />

              {images.length > 1 && (
                <div className="image-dots">
                  {images.map((_, i) => (
                    <span key={i} className={`dot ${i === imgIndex ? "active" : ""}`} />
                  ))}
                </div>
              )}

              <div className="overlay">
                <div>
                  <h2>{place.title}</h2>
                  <p>📍 {place.location}</p>
                </div>
                <button className="explore-btn">Explore →</button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bottom-section">
        {!showForm ? (
          <button className="cant-find-btn" onClick={() => setShowForm(true)}>
            Can't find a place? Suggest one
          </button>
        ) : (
          <div className="suggestion-form">
            <input
              className="pace"
              placeholder="Title"
              onChange={(e) => setSuggestion((prev) => ({ ...prev, title: e.target.value }))}
            />
            <input
              className="pace"
              placeholder="Location"
              onChange={(e) => setSuggestion((prev) => ({ ...prev, location: e.target.value }))}
            />
            <input
              className="pace"
              placeholder="Category"
              onChange={(e) => setSuggestion((prev) => ({ ...prev, category: e.target.value }))}
            />
            <textarea
              className="pace"
              placeholder="Description"
              onChange={(e) => setSuggestion((prev) => ({ ...prev, description: e.target.value }))}
            />
            <button className="suggestion-submit" onClick={handleSubmit}>Submit Suggestion</button>
            <button className="suggestion-submit" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
}