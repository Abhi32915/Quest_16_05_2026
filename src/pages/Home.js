import React, { useEffect, useState } from "react";
import "./home.css";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase/supabaseClient";

export default function Home() {
  const navigate = useNavigate();

  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [showSubmit, setShowSubmit] = useState(false);
  const [proofImages, setProofImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [videoLinks, setVideoLinks] = useState([""]);
  const [challenges, setChallenges] = useState([]);
  const [user, setUser] = useState(null);
  const [activeChallenge, setActiveChallenge] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    getUser();
  }, []);
  console.log("login sudces fs", currentImageIndex)

  useEffect(() => {
    const fetchChallenges = async () => {
      const { data } = await supabase
        .from("challenges")
        .select("*")
        .order("created_at", { ascending: false });
      setChallenges(data || []);
    };
    fetchChallenges();
  }, []);

  useEffect(() => {
    if (!user) return;
    const getActive = async () => {
      const { data } = await supabase
        .from("user_challenges")
        .select("*, challenges(*)")
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();
      setActiveChallenge(data || null);
    };
    getActive();
  }, [user]);

  const handleAccept = async (challenge) => {
    if (!user) return alert("Login first");
    if (activeChallenge) return alert("⚠️ Complete current challenge first");

    const { data: insertedData, error } = await supabase
      .from("user_challenges")
      .insert([
        {
          user_id: user.id,
          challenge_id: challenge.id,
          status: "active",
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Insert error:", error.message);
      return;
    }

    // ✅ now this works
    setActiveChallenge({
      ...insertedData,
      challenges: challenge,
    });

    setSelectedChallenge(null);
  };

  const handleComplete = () => setShowSubmit(true);
  const handleUploadProof = () => setShowSubmit(true);


  const handleSubmitProof = async () => {
    if (!activeChallenge || !user) return;
    try {
      let imageUrls = [];
      for (let file of proofImages) {
        const path = `proofs/${user.id}/${Date.now()}_${file.name}`;
        await supabase.storage.from("challenge-proofs").upload(path, file);
        const { data } = supabase.storage
          .from("challenge-proofs")
          .getPublicUrl(path);
        imageUrls.push(data.publicUrl);
      }

      await supabase.from("challenge_proofs").insert([
        {
          user_id: user.id,
          challenge_id: activeChallenge.challenge_id,
          images: imageUrls,
          videos: videoLinks.filter((v) => v),
        },
      ]);

      const { data, error } = await supabase
        .from("user_challenges")
        .update({ status: "submitted" }) // change is to Completed
        .eq("id", activeChallenge.id)
        .select();
      console.log("UPDATE RESULT:", data, error); 


      const reward = activeChallenge.challenges?.points || 100;
      await supabase.rpc("add_points", { user_id: user.id, amount: reward });

      alert("🎉 Proof Submitted!");  //submitted s
      setShowSubmit(false);
      setActiveChallenge(null);
      setProofImages([]);
      setPreviewImages([]);
      setVideoLinks([""]);
    } catch (err) {
      console.error(err);
      alert("Error submitting proof");
    }
  };


  const filtered = challenges.filter((item) => {
    const searchMatch =
      item.location?.toLowerCase().includes(search.toLowerCase()) ||
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      (item.tags &&
        item.tags.join(" ").toLowerCase().includes(search.toLowerCase()));
    const difficultyMatch =
      difficultyFilter === "All" ||
      item.difficulty?.toLowerCase() === difficultyFilter.toLowerCase();
    return searchMatch && difficultyMatch;
  });

  return (
    <>
      {/* ===== MAIN PAGE ===== */}
      <div className="home">

        {/* HERO */}
        <div className="hero">
          <h1>🌍 Globe Quest</h1>
          <h4>"Life is either a daring adventure or nothing at all." ~ Helen Keller</h4>
          <input
            className="search"
            placeholder="Search by location or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="filter-bar">
            {["All", "Beginner", "Intermediate", "Advanced", "Expert"].map((level) => (
              <span
                key={level}
                className={difficultyFilter === level ? "active" : ""}
                onClick={() => setDifficultyFilter(level)}
              >
                {level}
              </span>
            ))}
          </div>
        </div>

        {/* ONGOING CHALLENGE */}
        {activeChallenge && (
          <div className="active-card">
            <h3>🔥 Ongoing Challenge</h3>
            <img src={activeChallenge.challenges.image_url} alt="" />
            <h2>{activeChallenge.challenges.title}</h2>
            <div className="challenge-actions">
              <button className="accept-btn" onClick={handleUploadProof}>
                📸 Upload
              </button>
              <button className="accept-btn" onClick={handleComplete}>
                ✅ Complete
              </button>
            </div>
          </div>
        )}

        {/* GRID */}
        <div className="grid">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="challenge-card"
              onClick={() => {
                setSelectedChallenge(item);
                setCurrentImageIndex(0);
              }}
            >
              <img src={item.image_url} alt="" />
              <div className="card-overlay">
                <div className="card-left">
                  <h3>{item.title}</h3>
                  <p>📍 {item.location}</p>
                </div>
                <div className={`card-tag ${item.difficulty?.toLowerCase()}`}>
                  {item.difficulty}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FAB */}
        <button className="fab" onClick={() => navigate("/create-challenge")}>
          +
        </button>

      </div>

      {/* ===== CHALLENGE PREVIEW MODAL (outside .home) ===== */}
      {selectedChallenge && (
        <div
          className="challenge-modal"
          onClick={() => setSelectedChallenge(null)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="cl"
              onClick={() => setSelectedChallenge(null)}
            >
              ✕
            </button>

            <div className="image-slider">
              <img src={selectedChallenge.image_url} alt="" />
            </div>

            <div className="modal-info">
              <h2>{selectedChallenge.title}</h2>
              <p>{selectedChallenge.location}</p>

              {!activeChallenge ? (
                <button
                  className="accept-btn"
                  onClick={() => handleAccept(selectedChallenge)}
                >
                  🚀 Accept Challenge
                </button>
              ) : activeChallenge.challenge_id === selectedChallenge.id ? (
                <div className="challenge-actions">
                  <button className="accept-btn" onClick={handleUploadProof}>
                    📸 Upload
                  </button>
                  <button className="accept-btn" onClick={handleComplete}>
                    ✅ Complete
                  </button>
                </div>
              ) : (
                <button className="locked-btn" disabled>
                  🔒 Locked
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== PROOF SUBMIT MODAL (outside .home) ===== */}
      {showSubmit && (
        <div
          className="challenge-modal"
          onClick={() => setShowSubmit(false)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="cl"
              onClick={() => setShowSubmit(false)}
            >
              ✕
            </button>

            <div className="modal-info">
              <h2>Submit Proof</h2>

              <input className="video-link123"
                type="file" 
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files);
                  setProofImages(files);
                  setPreviewImages(files.map((f) => URL.createObjectURL(f)));
                }}
              />

              <div className="preview-grid">
                {previewImages.map((img, i) => (
                  <img key={i} src={img} alt="" />
                ))}
              </div>

              {videoLinks.map((link, i) => (
                <input className="video-link123"
                  key={i}
                  placeholder="Video link"
                  value={link}
                  onChange={(e) => {
                    const updated = [...videoLinks];
                    updated[i] = e.target.value;
                    setVideoLinks(updated);
                  }}
                />
              ))}

              <button onClick={() => setVideoLinks([...videoLinks, ""])}>
                + Add Link
              </button>

              <button className="accept-btn" onClick={handleSubmitProof}>
                Submit Proof ✅
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}