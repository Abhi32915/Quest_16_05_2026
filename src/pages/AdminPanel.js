import React, { useEffect, useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import "./AdminPanel.css";

export default function AdminPanel() {

  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [activeTab, setActiveTab] = useState("submitted");

  useEffect(() => {
    loadData();
  }, []);

  // ✅ LOAD EVERYTHING
  const loadData = async () => {


    // USERS
    const { data: userData } = await supabase
      .from("User")
      .select("*");

    setUsers(userData || []);

    // USER CHALLENGES
    const { data: challengeData } = await supabase
      .from("user_challenges")
      .select("*")
      .order("created_at", { ascending: false });

    // GET CHALLENGE DETAILS + PROOFS
    const finalData = await Promise.all(
      (challengeData || []).map(async (item) => {

        // challenge details
        const { data: challenge } = await supabase
          .from("challenges")
          .select("*")
          .eq("id", item.challenge_id)
          .single();

        // proof
        const { data: proof } = await supabase
          .from("challenge_proofs")
          .select("*")
          .eq("challenge_id", item.challenge_id)
          .eq("user_id", item.user_id)
          .single();

        // user details
        const { data: user } = await supabase
          .from("User")
          .select("*")
          .eq("id", item.user_id)
          .single();

        return {
          ...item,
          challenge,
          proof,
          user,
        };
      })
    );

    setChallenges(finalData);
    
  };

  // ✅ APPROVE
  const handleApprove = async (id) => {

    await supabase
      .from("user_challenges")
      .update({
        status: "Completed",
      })
      .eq("id", id);

    loadData();
  };

  // ✅ REJECT
  const handleReject = async (id) => {

    await supabase
      .from("user_challenges")
      .update({
        status: "rejected",
      })
      .eq("id", id);

    loadData();
  };

  // ✅ FILTER
  const filteredChallenges = challenges.filter(
    (c) => c.status === activeTab
  );

  return (
    <div className="admin-page">

      {/* TITLE */}
      <h1 className="admin-title">
        ⚙️ Admin Panel
      </h1>

      {/* STATS */}
      <div className="admin-stats">

        <div className="admin-card">
          <h2>{users.length}</h2>
          <p>Total Users</p>
        </div>

        <div className="admin-card">
          <h2>
            {
              challenges.filter(
                (c) => c.status === "submitted"
              ).length
            }
          </h2>
          <p>Pending Approval</p>
        </div>

      </div>

      {/* USERS */}
      <div className="admin-section">

        <h2>👥 Users</h2>

        <div className="admin-users">

          {users.map((user) => (
            <div
              key={user.id}
              className="admin-user-card"
            >
              <p>
                <strong>{user.username}</strong>
              </p>

              <p>{user.email}</p>
            </div>
          ))}

        </div>
      </div>

      {/* TABS */}
      <div className="admin-tabs">

        <button
          className={activeTab === "submitted" ? "active" : ""}
          onClick={() => setActiveTab("submitted")}
        >
          Pending
        </button>

        <button
          className={activeTab === "Completed" ? "active" : ""}
          onClick={() => setActiveTab("Completed")}
        >
          Approved
        </button>

        <button
          className={activeTab === "rejected" ? "active" : ""}
          onClick={() => setActiveTab("rejected")}
        >
          Rejected
        </button>

      </div>

      {/* CHALLENGES */}
      <div className="admin-challenges">

        {filteredChallenges.map((item) => (

          <div
            key={item.id}
            className="admin-challenge-card"
          >

            {/* IMAGE */}
            <img
              src={
                item.proof?.images ||
                item.challenge?.image_url
              }
              alt=""
              className="admin-proof-image"
            />

            {/* INFO */}
            <div className="admin-info">

              <h3>
                {item.challenge?.title}
              </h3>

              <p>
                👤 {item.user?.username}
              </p>

              <p>
                📍 {item.challenge?.location}
              </p>

              <p>
                🎯 {item.challenge?.difficulty}
              </p>

              <p>
                📌 {item.status}
              </p>

              {/* ACTIONS */}
              {item.status === "submitted" && (
                <div className="admin-actions">

                  <button
                    className="approve-btn"
                    onClick={() => handleApprove(item.id)}
                  >
                    Approve
                  </button>

                  <button
                    className="reject-btn"
                    onClick={() => handleReject(item.id)}
                  >
                    Reject
                  </button>

                </div>
              )}

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}