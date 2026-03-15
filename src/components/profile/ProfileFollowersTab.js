"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function ProfileFollowersTab({ userId, isOwn, initialUser, onUpdate }) {
  const [profile, setProfile] = useState(initialUser || null);
  const [loading, setLoading] = useState(!initialUser);

  useEffect(() => {
    if (!userId) return;
    if (initialUser && initialUser._id === userId) {
      setProfile(initialUser);
      setLoading(false);
      return;
    }
    let cancelled = false;
    fetch(`/api/users/${userId}`, { credentials: "include" })
      .then((res) => res.json())
      .then((d) => {
        console.log("API Response:", d); // Check the profile data in the console
        if (!cancelled) setProfile(d);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, initialUser?._id]);

  // If profile is still loading or not found, show loading message
  if (loading || !profile) return <p className="text-muted-foreground">Loading…</p>;

  const followers = profile.followers || [];
  const following = profile.following || [];
  const canSee = profile.canSeeFull !== false;

  return (
    <Card>
      <CardContent className="pt-6 space-y-6">
        <div className="flex gap-6 text-sm text-muted-foreground">
          <span>
            <strong className="text-foreground">{followers.length}</strong> followers
          </span>
          <span>
            <strong className="text-foreground">{following.length}</strong> following
          </span>
        </div>

        {canSee ? (
          <>
            {/* Followers Section */}
            <div>
              <h3 className="font-semibold mb-2">Followers</h3>
              {followers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No followers yet.</p>
              ) : (
                <ul className="space-y-2">
                  {followers.map((u) => (
                    <li key={u._id}>
                      <Link href={`/profile/${u._id}`} className="flex items-center gap-2 hover:underline">
                        <Avatar className="h-8 w-8">
                          {/* Use user's avatar or fallback to default */}
                          <AvatarImage
                            src={u.avatar || "https://th.bing.com/th/id/OIP.7rsHO_9VaZ0PT3AbZiEwCgHaHa?w=186&h=186&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"}
                          />
                          <AvatarFallback>{u.username?.[0] || "?"}</AvatarFallback>
                        </Avatar>
                        <span>{u.username || "Unknown User"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Following Section */}
            <div>
              <h3 className="font-semibold mb-2">Following</h3>
              {following.length === 0 ? (
                <p className="text-sm text-muted-foreground">Not following anyone yet.</p>
              ) : (
                <ul className="space-y-2">
                  {following.map((u) => (
                    <li key={u._id}>
                      <Link href={`/profile/${u._id}`} className="flex items-center gap-2 hover:underline">
                        <Avatar className="h-8 w-8">
                          {/* Use user's avatar or fallback to default */}
                          <AvatarImage
                            src={u.avatar || "https://th.bing.com/th/id/OIP.7rsHO_9VaZ0PT3AbZiEwCgHaHa?w=186&h=186&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"}
                          />
                          <AvatarFallback>{u.username?.[0] || "?"}</AvatarFallback>
                        </Avatar>
                        <span>{u.username || "Unknown User"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        ) : (
          <p className="text-muted-foreground">Follow this user to see their followers and following list.</p>
        )}
      </CardContent>
    </Card>
  );
}