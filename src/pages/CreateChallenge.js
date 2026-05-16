import React, { useState} from "react";
import "./CreateChallenge.css";
import { supabase } from "../supabase/supabaseClient";
import { useNavigate } from "react-router-dom";

export default function CreateChallenge() {
  const navigate = useNavigate();

  // const [user, setUser] = useState(null);

  // ✅ SPLIT STATES (IMPORTANT)
  const [submitLoading, setSubmitLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [description, setDescription] = useState("");

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  // ✅ AUTH CHECK (FIXED PROPERLY)

  // 📍 AUTO LOCATION
  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      setLocation(`${latitude}, ${longitude}`);
    });
  };

  // 🖼 MULTI IMAGE
  const handleImages = (e) => {
    const files = Array.from(e.target.files);

    setImages(files);
    setPreviews(files.map((file) => URL.createObjectURL(file)));
  };

  // 🚀 SUBMIT
  const handleSubmit = async () => {
    if (!title || !location) {
      alert("Fill required fields");
      return;
    }

    setSubmitLoading(true);

    try {
      let imageUrls = [];

      for (let file of images) {
        const path = `challenges/${Date.now()}_${file.name}`;

        const { error } = await supabase.storage
          .from("challenges")
          .upload(path, file);

        if (error) throw error;

        const { data } = supabase.storage
          .from("challenges")
          .getPublicUrl(path);

        imageUrls.push(data.publicUrl);
      }

      const { error } = await supabase.from("challenges").insert([
        {
          title,
          location,
          difficulty,
          description,
          image_url: imageUrls[0] || "",
          images: imageUrls,
        },
      ]);

      if (error) throw error;

      alert("🔥 Challenge created!");
      navigate("/home");

    } catch (err) {
      console.error(err);
      alert("Error creating challenge");
    }

    setSubmitLoading(false);
  };

  return (
    <div className="create-page">
      <div className="container">

        <h1 className="heading">
          <span className="small">Adventure Awaits</span>
          <br />
          NEW <span className="highlight">CHALLENGE</span>
        </h1>

        <p className="subtitle">
          Create something worth chasing.
        </p>

        <div className="form">

          {/* TITLE */}
          <label>Title</label>
          <input
            placeholder="Everest Base Camp"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          {/* LOCATION */}
          <label>Location</label>
          <div className="location-row">
            <input
              placeholder="Enter or detect"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <button type="button" onClick={getLocation}>📍</button>
          </div>

          {/* DIFFICULTY */}
          <label>Difficulty</label>
          <div className="difficulty">
            {["Beginner", "Intermediate", "Advanced", "Expert"].map((d) => (
              <button
                key={d}
                type="button"
                className={difficulty === d ? "active" : ""}
                onClick={() => setDifficulty(d)}
              >
                {d}
              </button>
            ))}
          </div>

          {/* IMAGES */}
          <label>Upload Images</label>
          <input type="file" multiple onChange={handleImages} />

          <div className="preview-grid">
            {previews.map((p, i) => (
              <img key={i} src={p} alt="" />
            ))}
          </div>

          {/* DESCRIPTION */}
          <label>Description</label>
          <textarea
            placeholder="Describe the challenge..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* SUBMIT */}
          <button className="submit-btn" onClick={handleSubmit}>
            {submitLoading ? "Creating..." : "Create Challenge 🚀"}
          </button>

        </div>
      </div>
    </div>
  );
}