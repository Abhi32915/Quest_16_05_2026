import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Layout from "./Layout";

// pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import FeedPage from "./pages/FeedPage";
import Dashboard from "./pages/Dashboard";
import Explore from "./pages/ExplorePage";
import Community from "./pages/Community";
import Profile from "./pages/Profile";
import CreateChallenge from "./pages/CreateChallenge";
import UploadReel from "./pages/UploadReel";
import AdminPanel from "./pages/AdminPanel";  // admin panel




export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* AUTH */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* APP (MAIN LAYOUT) */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/login" replace />} /> {/* 👈 Add this */}
          <Route path="home" element={<Home />} />
          <Route path="feed" element={<FeedPage />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="explore" element={<Explore />} />
          <Route path="community" element={<Community />} />
          <Route path="profile" element={<Profile />} />
          <Route path="create-challenge" element={<CreateChallenge />} />
          <Route path="upload-reel" element={<UploadReel />} />
          <Route path="admin-review-panel" element={<AdminPanel />} />
        
        </Route>

        {/* DEFAULT REDIRECT */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}