import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import "./FeedPage.css";

export default function FeedPage() {
  const [videos, setVideos] = useState([]);
  const [user, setUser] = useState(null);

  const [likes, setLikes] = useState({});
  const [likedVideos, setLikedVideos] = useState({});
  const [comments, setComments] = useState({});
  const [showComments, setShowComments] = useState(null);

  // ✅ TRUE = muted
  const [mutedVideos, setMutedVideos] = useState({});

  const [activeTab, setActiveTab] = useState("feed");
  const [commentInputs, setCommentInputs] = useState({});

  const videoRefs = useRef([]);

  // ✅ GET USER
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };

    getUser();
  }, []);

  // ✅ FETCH VIDEOS
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("*, profiles(username)")
        .order("created_at", { ascending: false });

      if (error) return;

      // ✅ RANDOM ORDER
      const shuffled = [...(data || [])]
      .map((item) => ({
        item,
        sort: Math.random(),
      }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ item }) => item);

      setVideos(shuffled);

      // ❤️ LIKES
      const { data: allLikes } = await supabase
        .from("likes")
        .select("target_id, user_id")
        .eq("target_type", "video");

      const likeCounts = {};
      const likedMap = {};

      allLikes?.forEach((like) => {
        likeCounts[like.target_id] =
          (likeCounts[like.target_id] || 0) + 1;

        if (like.user_id === user.id) {
          likedMap[like.target_id] = true;
        }
      });

      setLikes(likeCounts);
      setLikedVideos(likedMap);


      

      // 💬 COMMENTS
      const commentMap = {};

      await Promise.all(
        shuffled.map(async (v) => {
          const { data } = await supabase
            .from("comments")
            .select("*")
            .eq("target_type", "video")
            .eq("target_id", v.id)
            .order("created_at", {
              ascending: false,
            });

          commentMap[v.id] = data || [];
        })
      );

      setComments(commentMap);
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    const channel = supabase
      .channel("comments-realtime")

      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
        },
        (payload) => {

          const comment = payload.new;

          setComments((prev) => {

            const existing =
              prev[comment.target_id] || [];

            // ✅ PREVENT DUPLICATE
            const alreadyExists = existing.some(
              (c) => c.id === comment.id
            );

            if (alreadyExists) return prev;

            return {
              ...prev,

              [comment.target_id]: [
                comment,
                ...existing,
              ],
            };
          });
        }
      )

      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // ❤️ LIKE
  const handleLike = async (videoId) => {
    if (!user) return;

    const alreadyLiked = likedVideos[videoId];

    if (alreadyLiked) {
      await supabase
        .from("likes")
        .delete()
        .eq("user_id", user.id)
        .eq("target_type", "video")
        .eq("target_id", videoId);

      setLikedVideos((prev) => ({
        ...prev,
        [videoId]: false,
      }));

      setLikes((prev) => ({
        ...prev,
        [videoId]: Math.max((prev[videoId] || 1) - 1, 0),
      }));

    } else {
      await supabase.from("likes").insert([
        {
          user_id: user.id,
          target_type: "video",
          target_id: videoId,
        },
      ]);

      setLikedVideos((prev) => ({
        ...prev,
        [videoId]: true,
      }));

      setLikes((prev) => ({
        ...prev,
        [videoId]: (prev[videoId] || 0) + 1,
      }));
    }
  };

  // 💬 COMMENT
  const handleComment = async (videoId) => {
    const text = commentInputs[videoId];

    if (!text?.trim() || !user) return;

    // ✅ GET REAL USERNAME
    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single();

    const username =
      profile?.username || "user";

    // ✅ INSERT COMMENT
    const { data, error } = await supabase
      .from("comments")
      .insert([
        {
          user_id: user.id,
          username,
          target_type: "video",
          target_id: videoId,
          text,
        },
      ])
      .select()
      .single();

    if (error) {
      console.log(error);
      return;
    }

    // ✅ UPDATE UI INSTANTLY
    setComments((prev) => ({
      ...prev,
      [videoId]: [
        data,
        ...(prev[videoId] || []),
      ],
    }));

    // ✅ CLEAR INPUT
    setCommentInputs((prev) => ({
      ...prev,
      [videoId]: "",
    }));
  };

  useEffect(() => {
    const refreshHandler = async () => {

      const { data, error } = await supabase
        .from("videos")
        .select("*, profiles(username)")
        .order("created_at", {
          ascending: false,
        });

      if (error) return;

      // ✅ RANDOM AGAIN
      const shuffled = [...(data || [])]
        .map((item) => ({
          item,
          sort: Math.random(),
        }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ item }) => item);

      setVideos(shuffled);

      // ✅ GO TOP
      const container = document.querySelector(
        ".feed-container"
      );

      if (container) {
        container.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    };

    window.addEventListener(
      "refresh-feed",
      refreshHandler
    );

    return () => {
      window.removeEventListener(
        "refresh-feed",
        refreshHandler
      );
    };
  }, []);

  // 🎯 AUTOPLAY
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;

          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.7 }
    );

    videoRefs.current.forEach((video) => {
      if (video) observer.observe(video);
    });

    return () => observer.disconnect();
  }, [videos]);

  // ✅ START FROM TOP
  useEffect(() => {
    const container = document.querySelector(
      ".feed-container"
    );

    if (container) {
      container.scrollTo({
        top: 0,
        behavior: "instant",
      });
    }
  }, []);

  // ✅ PREVENT RESTORE
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // ✅ KEEP THIS LAST
  if (!user) return <div>Loading...</div>;
 
  return (
    <div className="feed-page">

      {/* TOP TABS */}
      <div className="feed-tabs">
        <button
          className={activeTab === "feed" ? "active-tab" : ""}
          onClick={() => setActiveTab("feed")}
        >
          Feed
        </button>

        <button
          className={activeTab === "following" ? "active-tab" : ""}
          onClick={() => setActiveTab("following")}
        >
          Raw 
        </button>
      </div>

      {/* VIDEOS */}
      <div className="feed-container">

        {videos.map((post, index) => (
          <div key={post.id} className="reel">

            {/* VIDEO */}
            <video
              ref={(el) => (videoRefs.current[index] = el)}
              src={post.video_url}
              className="reel-video"
              playsInline
              autoPlay
              muted={mutedVideos[post.id] || false}
              loop

              // ✅ CLICK TO TOGGLE MUTE
              onClick={() => {
                setMutedVideos((prev) => ({
                  ...prev,
                  [post.id]: !prev[post.id],
                }));
              }}
            />

            {/* OVERLAY */}
            <div className="reel-overlay">

              {/* LEFT */}
              <div className="reel-info">
                <h3>
                  @{post.profiles?.username || "user"}
                </h3>

                <p>
                  {post.caption || "Travel moment 🌍"}
                </p>
              </div>

              {/* RIGHT */}
              <div className="reel-actions">

                {activeTab === "feed" ? (
                  <>
                    {/* ❤️ LIKE */}
                    <div
                      className={`action-item ${
                        likedVideos[post.id]
                          ? "liked"
                          : ""
                      }`}
                      onClick={() => handleLike(post.id)}
                    >
                      ❤️
                      <span>
                        {likes[post.id] || 0}
                      </span>
                    </div>

                    {/* 💬 COMMENTS */}
                    <div
                      className="action-item"
                      onClick={() => setShowComments(post.id)}
                    >
                      💬
                      <span>
                        {(comments[post.id] || []).length}
                      </span>
                    </div>
                  </>
                ) : (
                  // ✅ FOLLOWING TAB
                  <div className="verdict-actions">

                    <button className="legit-btn">
                      Looks Legit
                    </button>

                    <button className="fishy-btn">
                      Looks Fishy
                    </button>

                  </div>
                )}
              </div>
            </div>


            {/* MUTE INDICATOR */}
            <div className="mute-indicator">
              {mutedVideos[post.id] ? "🔇" : "🔊"}
            </div>

          </div>
        ))}
      </div>

      {/* COMMENTS MODAL */}
      {showComments && (
        <div
          className="comments-modal"
          onClick={() => setShowComments(null)}
        >

          <div
            className="comments-sheet"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="comments-header">
              <h3>Comments</h3>

              <button
                onClick={() => setShowComments(null)}
              >
                ✕
              </button>
            </div>

            {/* COMMENTS LIST */}
            <div className="comments-list">

              {(comments[showComments] || []).map(
                (comment, i) => (
                  <div
                    key={i}
                    className="single-comment"
                  >

                    <h4>
                      @
                      {comment.username || "user"}
                    </h4>

                    <p>{comment.text}</p>
                  </div>
                )
              )}

            </div>

            {/* INPUT */}
            <div className="comment-modal-input">

              <input
                type="text"
                placeholder="Write comment..."
                value={
                  commentInputs[showComments] || ""
                }
                onChange={(e) =>
                  setCommentInputs((prev) => ({
                    ...prev,
                    [showComments]: e.target.value,
                  }))
                }
              />

              <button
                onClick={() =>
                  handleComment(showComments)
                }
              >
                Send
              </button>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}