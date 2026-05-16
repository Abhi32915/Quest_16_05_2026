import { useState } from "react";
import { supabase } from "../supabase/supabaseClient";
import { useNavigate } from "react-router-dom";
import "./uploadReel.css"

export default function UploadReel() {
  const [video, setVideo] = useState(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [hashtags, setHashtags] = useState("");

  const navigate = useNavigate();

  const handleUpload = async () => {
    if (!video) return alert("Please select a video");

    // ✅ get user ONCE
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("You are not logged in");
      navigate("/login");
      return;
    }

    const fileName = `user-${user.id}/${Date.now()}-${video.name}`;

    // ✅ upload to STORAGE (videos bucket)
    const { error: uploadError } = await supabase.storage
      .from("videos")
      .upload(fileName, video);

    if (uploadError) {
      alert("Upload failed");
      console.error(uploadError);
      return;
    }

    // ✅ get public URL
    const { data } = supabase.storage
      .from("videos")
      .getPublicUrl(fileName);

    const video_url = data.publicUrl;

    // ✅ insert into DATABASE (reels table)
    const { error: dbError } = await supabase.from("videos").insert([
      {
        user_id: user.id,
        video_url,
        caption,
        location,
        hashtags,
      },
    ]);

    if (dbError) {
      alert("Database error");
      console.error(dbError);
      return;
    }

    alert("Reel uploaded!");

    // ✅ go back to profile
    navigate("/profile");
  };

  return (
    <div className="upload-container">
      <div className="upload-card">
        <h2>Upload Reel</h2>

        <label className="file-upload">
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setVideo(e.target.files[0])}
          />
          <span>🎬 Choose Video</span>
        </label>
        {video && (
          <p className="file-name">
            🎬 {video.name.length > 25 
              ? video.name.slice(0, 25) + "..." 
              : video.name}
          </p>
        )}

        <input
          className="upload-input"
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        <input
          className="upload-input"
          placeholder="📍 Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <input
          className="upload-input"
          placeholder="#hashtags (comma separated)"
          value={hashtags}
          onChange={(e) => setHashtags(e.target.value)}
        />

        <button className="upload-btn" onClick={handleUpload}>
          Upload Reel
        </button>
      </div>
    </div>
  );
}