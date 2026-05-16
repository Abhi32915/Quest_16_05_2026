import React, { useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import "./profile.css";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function Profile() {

  const [avatar, setAvatar] = useState(null);
  const [cover, setCover] = useState(null);
  const [showPosts] = useState(false);
  const [showBadges, setShowBadges] = useState(false);
  const [viewMode, setViewMode] = useState("profile"); // profile | reels
  const [selectedReel, setSelectedReel] = useState(null);
  const [userReels, setUserReels] = useState([]);
  const [username, setUsername] = useState("");
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({
    challenges: 0,
    points: 0,
  });
  
  const [showWallet, setShowWallet] = useState(false);
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState("");

  const [receiver, setReceiver] = useState("");
  const [suggestions, setSuggestions] = useState([]);


  const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      alert("Logout failed");
    } else {
      navigate("/login");
    }
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (file) setAvatar(URL.createObjectURL(file));
  };

  const handleCover = (e) => {
    const file = e.target.files[0];
    if (file) setCover(URL.createObjectURL(file));
  };

 
  
  const badges = [
    { name: "Rookie Explorer", icon: "🌱", points: 500 },
    { name: "Trail Seeker", icon: "🧭", points: 1100 },
    { name: "Path Finder", icon: "🏕️", points: 1800 },
    { name: "Adventurer", icon: "🌄", points: 2600 },
    { name: "Globe Trotter", icon: "🌍", points: 3500 },
    { name: "Summit Hunter", icon: "🏔️", points: 4500 },
    { name: "Elite Explorer", icon: "🔥", points: 5600 },
    { name: "Master Nomad", icon: "⚡", points: 6800 },
    { name: "Legend Traveler", icon: "👑", points: 8100 },
    { name: "Pro Voyager", icon: "🏆", points: 9500 },
  ];
      
  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single();

    if (profile) setUsername(profile.username);

    const { data } = await supabase
      .from("videos")
      .select(`*, profiles ( username )`)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setUserReels(data || []);
  };
  
   // load wallet
  useEffect(() => {
    const loadWallet = async () => {
      const { data } = await supabase
        .from("wallets")
        .select("balance")
        .single();

      if (data) {
        setBalance(data.balance || 0);
      }
    };

    loadWallet();
  }, []);

  // handle payment
  
  const handleAddMoney = () => {
    if (!amount || Number(amount) <= 0) {
      return alert("Enter a valid amount");
    }

    const options = {
      key: "rzp_test_SeTHmyYc0e74Dm",   // 👈 paste your test key
      amount: Number(amount) * 100,          // Razorpay takes paise (₹1 = 100 paise)
      currency: "INR",
      name: "Globe Quest",
      description: "Wallet Top-up",
      image: "/logo.png",                    // optional — your app logo

      // Razorpay prefill (optional but nice UX)
      prefill: {
        name: username,
        // email: userEmail,  // add if you store it in state
      },

      theme: {
        color: "#f97316",                    // matches your app's orange
      },

      handler: async function (response) {
        // response.razorpay_payment_id is the payment ID from Razorpay
        // In test mode this always succeeds — in production you'd verify server-side

        try {
          const { error } = await supabase.rpc("add_balance", {
            amount: Number(amount),
          });

          if (error) throw error;

          setBalance((prev) => prev + Number(amount));
          setAmount("");
          alert(`✅ ₹${amount} added to your wallet!\nPayment ID: ${response.razorpay_payment_id}`);

        } catch (err) {
          console.error("Wallet update failed:", err);
          alert("Payment done but wallet update failed. Contact support.");
        }
      },

      modal: {
        ondismiss: function () {
          console.log("Payment cancelled by user");
        },
      },
    };

    // Guard: check if Razorpay script loaded
    if (!window.Razorpay) {
      return alert("Payment gateway not loaded. Please refresh.");
    }

    const rzp = new window.Razorpay(options);

    // Handle payment failures
    rzp.on("payment.failed", function (response) {
      console.error("Payment failed:", response.error);
      alert(`Payment failed: ${response.error.description}`);
    });

    rzp.open();
  };

  const handleWithdraw = async () => {
    if (!amount) return;

    if (Number(amount) > balance) {
      return alert("Insufficient balance");
    }

    await supabase.rpc("withdraw_balance", {
      amount: Number(amount),
    });

    setBalance((prev) => prev - Number(amount));

    alert("Withdraw successful (demo)");
  };

  const handleSearchUser = async (value) => {
    setReceiver(value);

    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    const { data } = await supabase
      .from("profiles")
      .select("id, username, email")
      .or(`username.ilike.%${value}%,email.ilike.%${value}%`)
      .limit(5);

    setSuggestions(data || []);
  };

  const handleSendMoney = async () => {
    if (!receiver || !amount) {
      return alert("Fill all fields");
    }

    const { data: user } = await supabase
      .from("profiles")
      .select("id")
      .or(`username.eq.${receiver},email.eq.${receiver}`)
      .single();

    if (!user) {
      return alert("User not found");
    }

    if (Number(amount) > balance) {
      return alert("Insufficient balance");
    }

    await supabase.rpc("transfer_balance", {
      receiver_id: user.id,
      amount: Number(amount),
    });

    setBalance((prev) => prev - Number(amount));

    alert("Money sent ✅");
  };
  
  
// fetch history
  useEffect(() => {
    const fetchHistory = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data, error } = await supabase
        .from("travel_record")
        .select("title, location, points, created_at") 
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
      } else {
        setHistory(data || []);
      }
    };

    fetchHistory();
  }, []);


  //  calculate stats
  useEffect(() => {
    const fetchStats = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const userId = userData.user.id;

      // ✅ 1. count challenges
      const { count } = await supabase
        .from("travel_record")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId);

      // ✅ 2. sum points
      const { data } = await supabase
        .from("travel_record")
        .select("points")
        .eq("user_id", userId);

      const totalPoints =
        data?.reduce((sum, item) => sum + (item.points || 0), 0) || 0;

      setStats({
        challenges: count || 0,
        points: totalPoints,
      });
    };

    fetchStats();
  }, []);


  const posts = Array(9).fill("https://picsum.photos/300");


  // profile section starts here
  return (
    <div className="profile">

      {/* COVER */}
      <div
        className="cover"
        style={{ backgroundImage: cover ? `url(${cover})` : undefined }}
      >
        <label className="cover-upload">
          📸
          <input type="file" onChange={handleCover} />
        </label>

        <div className="avatar-wrapper">
          <div className="avatar">
            {avatar ? <img src={avatar} alt="" /> : "😊"}
            <label className="avatar-upload">
              📷
              <input type="file" onChange={handleAvatar} />
            </label>
          </div>
        </div>
      </div>

      {/* PROFILE INFO */}
      <div className="profile-center">
        <h2>{username}</h2>
        <p className="sub">📍 Nomad · 0 countries</p>
        <div className="level">🏅 Explorer</div>
      </div>

      {/* PROGRESS */}
      <div className="progress-section">
        <div className="progress-text">
          <h3>Collect moments, not things.~ Anonymous</h3>
          {/* <span> 2,500/4,000 pts</span> */}
        </div>
        <div className="progress-bar">
          <div className="progress-fill"></div>
        </div>
      </div>

      {/* STATS */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">🌍</span>
          <h2>0</h2>
          <p>Countries</p>
        </div>

        <div className="stat-card">
          <span className="stat-icon purple">🎯</span>
          <h2>{stats.challenges}</h2>
          {/* <h2>17</h2> */}
          <p>Challenges</p>
        </div>

        <div className="stat-card">
          <span className="stat-icon orange">⭐</span>
          <h2>{stats.points}</h2>
          {/* <h2>2,500</h2> */}
          <p>Points</p>
        </div>

        <div
          className="stat-card clickable"
          onClick={() => setViewMode("reels")}
        >
          <span className="stat-icon">🎬</span>
          <h2>{userReels.length}</h2>
          <p>Make Post</p>
        </div>
      </div>
      {viewMode === "reels" && (
        <div className="reels-grid-view">

          <div className="view-header">
            <button onClick={() => setViewMode("profile")}>
              ⬅️ Back
            </button>
            <h3>My Contribution</h3>
            <button onClick={() => navigate("/upload-reel")}>
              ➕ Upload
            </button>
          </div>

          <div className="reels-grid">
            {userReels.map((reel) => (
              <div
                key={reel.id}
                className="reels-card"
                onClick={() => setSelectedReel(reel)}
              >
                <video src={reel.video_url} />
              </div>
            ))}
          </div>

        </div>
      )}
      {/* FIX 2: stats-grid closed here — was never closed in original */}

      {/* PROFILE VIEW MODE CONTENT */}
      {viewMode === "profile" && (
        <>
          {/* WALLET */}
          {/* FIX 3: removed double-nested duplicate wallet-card div */}
          {/* 💰 WALLET */}
          <div className="wallet-box">
            <div
              className="wallet-header"
              onClick={() => setShowWallet((prev) => !prev)}
              style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <h3>💰 Wallet</h3>
              <span>{showWallet ? "▲" : "▼"}</span>
            </div>

            {showWallet && (
              <>
                <h2 className="wallet-balance">₹{balance}</h2>

                {/* AMOUNT */}
                <input
                  type="number"
                  placeholder="Enter amount"
                  className="wallet-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />

                {/* QUICK AMOUNTS */}
                <div className="amount-grid">
                  {[200, 500, 1000, 5000].map((amt) => (
                    <button
                      key={amt}
                      className="quick-btn"
                      onClick={() => setAmount(amt)}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>

                {/* ACTIONS */}
                <div className="wallet-actions">
                  <button className="add-btn" onClick={handleAddMoney}>
                    Add Money
                  </button>
                  <button className="withdraw-btn" onClick={handleWithdraw}>
                    Withdraw
                  </button>
                </div>

                {/* SEND */}
                <div className="send-box">
                  <input
                    type="text"
                    placeholder="Username or Email"
                    value={receiver}
                    onChange={(e) => handleSearchUser(e.target.value)}
                    className="wallet-input"
                  />

                  {/* SUGGESTIONS */}
                  {suggestions.length > 0 && (
                    <div className="suggestions">
                      {suggestions.map((u) => (
                        <div
                          key={u.id}
                          className="suggestion-item"
                          onClick={() => {
                            setReceiver(u.email);
                            setSuggestions([]);
                          }}
                        >
                          <strong>{u.username}</strong>
                          <span>{u.email}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button className="send-btn" onClick={handleSendMoney}>
                    Send Money
                  </button>
                </div>    
              </>           
            )}
          </div>            

          {/* FIX 4: bare {} with JSX inside a div replaced with proper conditional rendering */}
          {!showPosts ? (
            <>
              {/* BADGES */}
              <div className="section">
                <div className="section-header">
                  <h3>Badges</h3>
                  <span className="view-all" onClick={() => setShowBadges(true)}>
                    View all
                  </span>
                </div>

                <div className="badges">
                  {badges.slice(0, 6).map((b, i) => (
                    <div key={i} className="badge">
                      <div className="badge-icon">{b.icon}</div>
                      <p>{b.name}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* BADGE POPUP */}
              {showBadges && (
                <div className="popup" onClick={() => setShowBadges(false)}>
                  <div
                    className="popup-content"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="popup-header">
                      <h3>All Badges</h3>
                      <button onClick={() => setShowBadges(false)}>✖</button>
                    </div>

                    <div className="badges">
                      {badges.map((b, i) => (
                        <div key={i} className="badge">
                          <div className="badge-icon">{b.icon}</div>
                          <p>{b.name}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* HISTORY */}
              <div className="section">
                <div className="section-header">
                  <h3>Travel History</h3>
                  <span className="see-all">See all ›</span>
                </div>

                <div className="history">
                  {history.map((h, i) => (
                    <div key={i} className="history-card">

                      {/* LEFT SIDE */}
                      <div className="history-left">

                        {/* ✅ small completed tick */}
                        <div className="history-icon">✔</div>

                        <div>
                          <h4>{h.title}</h4>

                          <p>📍 {h.location}</p>

                          {/* ✅ only date */}
                          <small>
                            {new Date(h.created_at).toLocaleDateString()}
                          </small>
                        </div>
                      </div>

                      {/* RIGHT SIDE → POINTS */}
                      {h.points !== null && (
                        <span className="points">⭐ {h.points}</span>
                      )}

                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="posts-grid">
              {posts.map((p, i) => (
                <img key={i} src={p} alt="" />
              ))}
            </div>
          )}
        </>
      )}

      {/* REEL MODAL */}
      {selectedReel && (
        <div className="reel-modal">
          <button className="close-btn" onClick={() => setSelectedReel(null)}>✕</button>

          {/* ✅ Wrap these two together */}
          <div className="modal-video-wrapper">
            <video
              src={selectedReel.video_url}
              className="modal-video"
              autoPlay
              loop
              controls
            />
          </div>

        </div>
      )}



      {/* LOGOUT */}
      <div className="logout-container">
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>

    </div>
  );
}