import React, { useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import { useNavigate } from "react-router-dom";
import "./Signup.css";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async () => {
    if (!email || !password || !username) {
      alert("Please fill in all fields!");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters!");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      const { error: userError } = await supabase
        .from("User")
        .insert([
          {
            id: data.user.id,
            email,
            username,
          },
        ]);

      if (userError) {
        console.error("User insert error:", userError.message);
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .insert([
          {
            id: data.user.id,
            username,
            points: 0,
            countries: 0,
            challenges: 0,
            streak: 0,
            level: 1,
          },
        ]);

      if (profileError) {
        console.error("FULL PROFILE ERROR:", profileError);
        // console.error("Profile insert error:", profileError.message);
        alert("Account created but profile setup failed");
      }
    }

    setLoading(false);
    navigate("/"); // optional redirect
  }; // ✅ CLOSE FUNCTION HERE

  // ✅ RETURN MUST BE HERE (component level)
  return (
    <div className="signup-container">
      <div className="signup-bg">
        <div className="globe globe-1"></div>
        <div className="globe globe-2"></div>
        <div className="globe globe-3"></div>
      </div>

      <div className="signup-card">
        <div className="signup-header">
          <span className="signup-icon">🌍</span>
          <h1>GLOBE QUEST</h1>
          <p>Start your adventure today</p>
        </div>

        <div className="signup-form">
          <div className="input-group">
            <span className="input-icon">👤</span>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="signup-input"
            />
          </div>

          <div className="input-group">
            <span className="input-icon">✉️</span>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="signup-input"
            />
          </div>

          <div className="input-group">
            <span className="input-icon">🔒</span>
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="signup-input"
            />
          </div>

          <button
            className="signup-btn"
            onClick={handleSignup}
            disabled={loading}
          >
            {loading ? "Creating account..." : "🚀 Create Account"}
          </button>

          <p className="login-link">
            Already an explorer?{" "}
            <span onClick={() => navigate("/")} className="link">
              Sign In
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}