"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Github, Mail, User as UserIcon, Users, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";

import { ProfileAboutTab } from "@/components/profile/ProfileAboutTab";
import { ProfileProjectsTab } from "@/components/profile/ProfileProjectsTab";
import { ProfileFollowersTab } from "@/components/profile/ProfileFollowersTab";

export default function PublicProfilePage() {
  const params = useParams();
  const userId = params?.id;

  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("about");

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);

  useEffect(() => {
    if (!userId) return;

    fetch(`/api/users/${userId}`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setProfile(data))
      .finally(() => setLoadingProfile(false));
  }, [userId]);

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
    });

  // Upload avatar
  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const base64 = await fileToBase64(file);
      await fetch(`/api/users/${profile._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ avatar: base64 }),
      });
      setProfile((prev) => ({ ...prev, avatar: base64 }));
    } catch (err) {
      console.error(err);
    } finally {
      setAvatarUploading(false);
    }
  };

  // Upload banner
  const handleBannerChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBannerUploading(true);
    try {
      const base64 = await fileToBase64(file);
      await fetch(`/api/users/${profile._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ banner: base64 }),
      });
      setProfile((prev) => ({ ...prev, banner: base64 }));
    } catch (err) {
      console.error(err);
    } finally {
      setBannerUploading(false);
    }
  };

  const toggleFollow = async () => {
    if (!userId || followLoading) return;
    setFollowLoading(true);
    try {
      const method = profile?.isFollowing ? "DELETE" : "POST";
      await fetch(`/api/users/${userId}/follow`, { method, credentials: "include" });
      const next = await fetch(`/api/users/${userId}`, { credentials: "include" }).then((r) => r.json());
      setProfile(next);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loadingProfile)
    return <p className="text-center py-12 text-muted-foreground animate-pulse">Loading Profile...</p>;

  if (!profile || profile.error)
    return <p className="text-destructive p-12 text-center font-medium">User not found.</p>;

  const isOwn = profile.isSelf === true;

  return (
    <div className="w-full min-h-screen bg-background animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row min-h-screen">

        {/* EXTREME LEFT SIDEBAR */}
        <aside className="w-full md:w-64 lg:w-72 border-r bg-card shrink-0">
          <div className="sticky top-0 p-6 space-y-6">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground px-2 mb-4">
                Profile
              </h2>
              <nav className="flex flex-col gap-1">
                <Button
                  variant={activeTab === "about" ? "secondary" : "ghost"}
                  className="justify-start font-medium h-10 cursor-pointer"
                  onClick={() => setActiveTab("about")}
                >
                  <UserIcon size={18} className="mr-3 text-primary" />
                  About
                </Button>

                <Button
                  variant={activeTab === "projects" ? "secondary" : "ghost"}
                  className="justify-start font-medium h-10 cursor-pointer"
                  onClick={() => setActiveTab("projects")}
                >
                  <Briefcase size={18} className="mr-3 text-primary" />
                  Projects
                </Button>

                <Button
                  variant={activeTab === "followers" ? "secondary" : "ghost"}
                  className="justify-start font-medium h-10 cursor-pointer"
                  onClick={() => setActiveTab("followers")}
                >
                  <Users size={18} className="mr-3 text-primary" />
                  Followers
                </Button>
              </nav>
            </div>

            {/* Minimal section for stats or additional info if needed later */}
            <div className="pt-6 border-t px-2">
              <p className="text-xs text-muted-foreground italic">
                Viewing {isOwn ? "your profile" : `${profile.username}'s profile`}
              </p>
            </div>
          </div>
        </aside>

        {/* RIGHT CONTENT AREA */}
        <main className="flex-1 flex flex-col min-w-0 bg-muted/5">

          {/* PROFILE HEADER */}
          <div className="w-full border-b bg-card">
             {/* Banner Section */}
            <div className="h-48 bg-gradient-to-br from-primary/20 via-background to-background relative">
              {isOwn && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
              )}
              {profile.banner ? (
                <img
                  src={profile.banner}
                  alt="Banner"
                  className="h-48 w-full object-cover"
                />
              ) : null}
            </div>
            {/* Avatar Section */}
            <div className="absolute bottom-5 left-10 border-4 border-background rounded-2xl h-32 w-32 flex items-center justify-center overflow-hidden bg-muted shadow-2xl relative">
              {profile.avatar ? (
                <img src={profile.avatar} className="w-full h-full object-cover" alt="Avatar" />
              ) : (
                <UserIcon size={50} className="text-muted-foreground/40" />
              )}

              {isOwn && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              )}

              {avatarUploading && (
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center text-white text-sm">
                  Uploading...
                </div>
              )}
            </div>

            <div className="pb-8 px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                  {profile.basicInfo.name || profile.username || "Unnamed User"}
                </h1>
                <p className="text-lg text-muted-foreground font-medium">@{profile.username}</p>

                <div className="flex flex-wrap gap-6 mt-4">
                  {/* <span className="flex items-center gap-2 text-sm font-medium text-foreground/70">
                    <Mail size={16} className="text-primary" /> {profile.email}
                  </span> */}
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground/70">
                    <Github size={16} className="text-primary" />
                    {profile.githubId ? "Account Linked" : "No GitHub Connected"}
                  </span>
                </div>
              </div>

              {!isOwn && (
                <Button
                  onClick={toggleFollow}
                  disabled={followLoading}
                  size="lg"
                  className="rounded-full px-8 shadow-lg hover:shadow-primary/30 transition-all active:scale-95"
                >
                  {followLoading ? "..." : profile.isFollowing ? "Unfollow" : "Follow User"}
                </Button>
              )}
            </div>
          </div>

          {/* TAB CONTENT */}
          <div className="p-10">
            <div className="max-w-5xl">
              {activeTab === "about" && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-400">
                  <ProfileAboutTab user={profile} isOwn={isOwn} />
                </div>
              )}

              {activeTab === "projects" && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-400">
                  <ProfileProjectsTab userId={profile._id} isOwn={isOwn} />
                </div>
              )}

              {activeTab === "followers" && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-400">
                  <ProfileFollowersTab
                    userId={profile._id}
                    isOwn={isOwn}
                    initialUser={profile}
                  />
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
