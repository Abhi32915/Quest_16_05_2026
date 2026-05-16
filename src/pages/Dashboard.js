import React, { useEffect, useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import "./Dashboard.css";

export default function Dashboard() {
  const [submittedCount, setSubmittedCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);
  const [challengeData, setChallengeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab]= useState("all");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      // ✅ USER
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) return;

      const userId = userData.user.id;

      // ✅ USER CHALLENGES
      const { data: userChallenges, error } = await supabase
        .from("user_challenges")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
        return;
      }

      // ✅ COUNTS
      const submitted = userChallenges.filter(
        (c) => c.status === "submitted"
      ).length;

      const approved = userChallenges.filter(
        (c) => c.status === "Completed"
      ).length;

      setSubmittedCount(submitted);
      setApprovedCount(approved);

      // ✅ GET ALL DETAILS
      const finalData = await Promise.all(
        userChallenges.map(async (item) => {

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
            .eq("user_id", userId)
            .single();

          return {
            ...item,
            challenge,
            proof,
          };
        })
      );

      setChallengeData(finalData);

    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const filteredChallenges =
    activeTab === "all"
      ? challengeData
      : challengeData.filter(
          (item) => item.status === activeTab
        );

  return (
    <div className="dashboard-page">

      {/* TITLE */}
      <h2 className="dashboard-title">
        📊 My Challenges
      </h2>

      {/* STATS */}
      <div className="dashboard-stats">

        <div className="dashboard-card">
          <h3>{submittedCount}</h3>
          <p>Pending </p>
        </div>

        <div className="dashboard-card">
          <h3>{approvedCount}</h3>
          <p>Approved</p>
        </div>

      </div>

      {/* FILTER TABS */}
      <div className="dashboard-tabs">

        <button
          className={activeTab === "all" ? "active" : ""}
          onClick={() => setActiveTab("all")}
        >
          All
        </button>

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
      <div className="dashboard-list">

        {challengeData.length === 0 ? (
          <p>No challenges found</p>
        ) : (
          filteredChallenges.map((item) => (
            <div
              key={item.id}
              className="dashboard-item"
            >

              {/* IMAGE */}
              <img
                src={
                  item.proof?.images ||
                  item.challenge?.image_url
                }
                alt=""
                className="dashboard-image"
              />

              {/* INFO */}
              <div className="dashboard-info">

                <h3>
                  {item.challenge?.title || "Challenge"}
                </h3>

                <p>
                  📍 {item.challenge?.location || "Unknown"}
                </p>

                <p>
                  🎯 Difficulty:{" "}
                  {item.challenge?.difficulty || "N/A"}
                </p>

                <p>
                  📌 Status:{" "}
                  <span
                    className={
                      item.status === "Completed"
                        ? "approved"
                        : item.status === "rejected"
                        ? "rejected"
                        : "submitted"
                    }
                  >
                    {item.status}
                  </span>
                </p>

                <p>
                  🕒 Joined:{" "}
                  {new Date(item.created_at).toLocaleDateString()}
                </p>

              </div>

            </div>
          ))
        )}

      </div>

    </div>
  );
}