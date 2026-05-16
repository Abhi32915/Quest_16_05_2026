import React, { useState } from "react";
import "./Login.css";
import { supabase } from "../supabase/supabaseClient";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ✅ LOGIN
  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter both email and password!");
      return;
    }

    setLoading(true);

    try {
      const {data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert(error.message);
        setLoading(false);
        return;
      }
      console.log("Login successful:", data)

      // ✅ WAIT FOR SESSION TO BE AVAILABLE
      const { data: sessionData } = await supabase.auth.getSession();

      if (sessionData.session) {
        console.log("Session ready:", sessionData.session);

        // small delay ensures sync across app
        setTimeout(() => {
          navigate("/home", { replace: true });
        }, 300);
      } else {
        alert("Login failed (no session)");
      }

    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }

    setLoading(false);
  };

  // ✅ RESET PASSWORD
  const handleForgotPassword = async () => {
    if (!email) {
      alert("Enter your email first");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) alert(error.message);
    else alert("Password reset email sent!");
  };

  return (
    <div className="login-container">
      <div className="overlay"></div>

      <div className="login-card">
        <div className="logo">
          🧭 <span>GLOBE QUEST</span>
        </div>

        <p className="welcome">Welcome back, Explorer!</p>

        <input
          type="email"
          placeholder="Email Address"
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* LOGIN BUTTON */}
        <button className="btn" onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>

        {/* RESET PASSWORD */}
        <p className="forgot">
          Forgot Password?
          <span
            onClick={handleForgotPassword}
            style={{ color: "blue", cursor: "pointer", marginLeft: "5px" }}
          >
            Reset
          </span>
        </p>

        {/* SIGNUP */}
        <p className="signup">
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/signup")}
            style={{ cursor: "pointer", color: "blue" }}
          >
            Sign Up
          </span>
        </p>
      </div>
    </div>
  );
}