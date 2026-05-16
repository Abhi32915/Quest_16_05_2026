import React, { useEffect, useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import "./Community.css";

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("posts");
  const [leaders, setLeaders] = useState([]);

  useEffect(() => {
    if (activeTab !== "leaderboard") return;

    const fetchLeaders = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .order("points", { ascending: false })
        .limit(20);

      setLeaders(data || []);
    };

    fetchLeaders();
  }, [activeTab]);

  useEffect(() => {
    fetchUser();
    fetchPosts();
  }, []);

  const fetchUser = async () => {
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
  };

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch error:", error.message);
    } else {
      setPosts(data);
    }
  };

  const addPost = async () => {
    if (!newPost.trim()) return;

    if (!user) {
      alert("You must be logged in");
      return;
    }

    const { error } = await supabase.from("posts").insert([
      {
        user_id: user.id,
        username: user.email?.split("@")[0],
        text: newPost,
        location: newLocation,
      },
    ]);

    if (error) {
      console.error("Insert error:", error.message);
      alert("Post failed: " + error.message);
      return;
    }

    await fetchPosts();
    setNewPost("");
    setNewLocation("");
  };

  return (
    <div className="community-page">
      {/* HEADER */}
      <div className="community-header">
        <h2>🌍 Community</h2>
        <p>"Traveling alone, you may see the sights; but traveling together, you discover the world." ~ Anonymous</p>
      </div>

      <div className="tabs">
        <button
          className={activeTab === "posts" ? "active" : ""}
          onClick={() => setActiveTab("posts")}
        >
          Community
        </button>

        <button
          className={activeTab === "leaderboard" ? "active" : ""}
          onClick={() => setActiveTab("leaderboard")}
        >
          Leaderboard
        </button>
      </div>

      {activeTab === "leaderboard" && (
        <div className="leaderboard">
          {leaders.map((leader, index) => (
            <div key={leader.id} className="leader-card">
              <div className="rank">
                {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`}
              </div>
              <div className="leader-info">
                <div className="avatar">🌍</div>
                <div>
                  <h4>@{leader.username}</h4>
                  <span>Level {leader.level}</span>
                </div>
              </div>
              <div className="leader-stats">
                <span>🌍 {leader.countries}</span>
                <span>🏆 {leader.challenges}</span>
                <span>⭐ {leader.points}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* POST BOX & POSTS - Only show when "posts" tab is active */}
      {activeTab === "posts" && (
        <>
          <div className="post-box">
            <textarea
              placeholder="Share your travel story..."
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
            />
            <input
              placeholder="📍 Location"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
            />
            <button onClick={addPost}>Post</button>
          </div>

          <div className="posts">
            {posts.map((post) => (
              <div key={post.id} className="post-card">
                <div className="post-top">
                  <div className="user">
                    <div className="avatar">🌍</div>
                    <div>
                      <h4>@{post.username}</h4>
                      <span>{new Date(post.created_at).toDateString()}</span>
                    </div>
                  </div>
                  <div className="location">📍 {post.location || "Unknown"}</div>
                </div>
                <p className="post-text">{post.text}</p>
                <div className="hashtags">
                  {(post.text.match(/#\w+/g) || []).map((tag, i) => (
                    <span key={i}>{tag}</span>
                  ))}
                </div>
                <div className="post-actions">
                  <span>❤️</span>
                  <span>💬</span>
                  <span>🔁</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}