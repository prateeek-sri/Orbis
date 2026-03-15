"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function ProfileProjectsTab({ userId, isOwn }) {
  const [data, setData] = useState({ created: [], joined: [], contributed: [], private: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetch(`/api/users/${userId}/projects`, { credentials: "include" })
      .then((res) => res.json())
      .then((d) => {
        if (!cancelled) setData({ created: d.created || [], joined: d.joined || [], contributed: d.contributed || [], private: !!d.private });
      })
      .catch(() => { if (!cancelled) setData({ created: [], joined: [], contributed: [], private: false }); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [userId]);

  if (loading) return <p className="text-muted-foreground">Loading projects…</p>;

  if (data.private && !isOwn) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">This profile is private. Follow to see their projects.</p>
        </CardContent>
      </Card>
    );
  }

  const ProjectList = ({ list, title, emptyMsg }) => (
    <div>
      <h3 className="font-semibold mb-2">{title}</h3>
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyMsg}</p>
      ) : (
        <ul className="space-y-2">
          {list.map((p) => (
            <li key={p._id}>
              <Link href={`/projects/${p._id}`} className="text-primary hover:underline font-medium">{p.title}</Link>
              {p.difficulty && <span className="text-muted-foreground text-sm ml-2">{p.difficulty}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <ProjectList list={data.created} title="Created" emptyMsg="No projects created yet." />
      <ProjectList list={data.joined} title="Joined" emptyMsg="No joined projects (accepted by owner)." />
      <ProjectList list={data.contributed} title="Contributed" emptyMsg="No contributed projects (synced via GitHub or added by owner)." />
    </div>
  );
}
