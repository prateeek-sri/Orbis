"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Code, Plus, Users, FolderOpen, X, Search } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import DebounceSearch from "@/components/DebounceSearch";
import { SKILLS } from "@/lib/skills";
import { fetchProjects, searchProjects } from "@/lib/api";

export default function ProjectsFeed() {
  const { user, loading: authLoading } = useAuthRedirect({ requireAuth: true });
  const [projects, setProjects] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const staticSkills = SKILLS.slice(0, 12);
  const extraTags = selectedTags.filter((tag) => !staticSkills.includes(tag));

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSearch = async (query) => {
    const res = await fetch(`/api/user/skills?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const list = await res.json();
    return Array.isArray(list) ? list : [];
  };

  useEffect(() => {
    if (!user) return;
    let canceled = false;

    async function fetchProjectsEffect() {
      setLoading(true);
      setError(null);
      try {
        let data;
        if (selectedTags.length > 0) {
          data = await searchProjects({ tags: selectedTags, excludeIds: [] });
        } else {
          data = await fetchProjects();
        }
        if (!canceled) setProjects(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!canceled) setError("Failed to load projects");
      } finally {
        if (!canceled) setLoading(false);
      }
    }

    fetchProjectsEffect();
    return () => { canceled = true; };
  }, [selectedTags, user]);

  if (authLoading || loading) {
    return <div className="max-w-7xl mx-auto p-8 animate-pulse text-center">Loading Workspaces...</div>;
  }

  const createdProjects = projects.filter((p) => p.owner === user?.username);
  const joinedProjects = projects.filter(
    (p) => p.collaborators?.some((c) => c.username === user?.username) && p.owner !== user?.username
  );
  const publicProjects = projects.filter(
    (p) => !createdProjects.some((cp) => cp._id === p._id) && !joinedProjects.some((jp) => jp._id === p._id)
  );

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex flex-col sm:flex-row justify-between items-end gap-4 border-b pb-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">My Workspaces</h1>
          <p className="text-muted-foreground text-lg">Manage the projects you own or have joined.</p>
        </div>
        <Link href="/projects/create">
          <Button size="lg" className="rounded-full shadow-md hover:shadow-lg transition-all">
            <Plus className="mr-2" size={18} /> New Workspace
          </Button>
        </Link>
      </div>

      <div className="space-y-12">
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <FolderOpen className="text-primary" size={22} />
            <h2 className="text-2xl font-semibold">Created by Me</h2>
          </div>
          {createdProjects.length === 0 ? (
            <div className="text-center py-10 bg-secondary/5 border-2 border-dashed rounded-2xl">
              <p className="text-muted-foreground">You haven't created any workspaces yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {createdProjects.map((p) => <ProjectCard key={p._id} project={p} isOwner={true} />)}
            </div>
          )}
        </section>

        {joinedProjects.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-2">
              <Users className="text-primary" size={22} />
              <h2 className="text-2xl font-semibold">Collaborations</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {joinedProjects.map((p) => <ProjectCard key={p._id} project={p} isOwner={false} />)}
            </div>
          </section>
        )}
      </div>

      <div className="pt-12 border-t space-y-8">
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Search size={28} className="text-primary" /> Explore Projects
            </h2>
            <p className="text-muted-foreground">Find new opportunities based on your skills.</p>
          </div>

          <div className="bg-secondary/10 p-6 rounded-2xl space-y-4">
            <div className="flex flex-wrap gap-2">
              {staticSkills.map((tag) => (
                <Button
                  key={tag}
                  variant={selectedTags.includes(tag) ? "default" : "outline"}
                  size="sm"
                  className="rounded-full"
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </Button>
              ))}
              {extraTags.map((tag) => (
                <Button
                  key={tag}
                  variant="default"
                  size="sm"
                  className="rounded-full bg-black text-white hover:bg-zinc-800"
                  onClick={() => toggleTag(tag)}
                >
                  {tag} <X size={14} className="ml-2" />
                </Button>
              ))}
              {selectedTags.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setSelectedTags([])}>
                  Clear All
                </Button>
              )}
            </div>
            
            <div className="w-full max-w-md">
              <DebounceSearch
                placeholder="Search more skills to filter..."
                fetchOptions={handleSearch}
                onSelect={(skill) => !selectedTags.includes(skill) && setSelectedTags([...selectedTags, skill])}
                disabledOptions={selectedTags}
              />
            </div>
          </div>
        </div>

        {publicProjects.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg italic">No other projects found matching these filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publicProjects.map((p) => <ProjectCard key={p._id} project={p} isOwner={false} />)}
          </div>
        )}
      </div>

      {error && (
        <div className="fixed bottom-4 right-4 bg-destructive text-destructive-foreground px-6 py-3 rounded-full shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, isOwner }) {
  return (
    <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col h-full border-border/50 bg-card">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start gap-4 mb-2">
          <CardTitle className="text-xl leading-tight line-clamp-2">{project.title}</CardTitle>
          {isOwner && <Badge className="bg-primary/10 text-primary hover:bg-primary/20 shrink-0">Owner</Badge>}
        </div>
        <CardDescription className="line-clamp-2 text-sm">
          {project.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-grow space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {project.tags?.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
        </div>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground bg-secondary/20 p-3 rounded-lg">
          <div className="flex justify-between items-center">
            <span>Members</span>
            <span className="font-medium text-foreground">{(project.collaboratorsCount ?? 0) + 1}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-0 pb-5">
        <Link href={`/projects/${project._id}`} className="w-full">
          <Button className="w-full flex justify-between" variant={isOwner ? "default" : "outline"}>
            <span>{isOwner ? "Manage" : "View Project"}</span>
            <span className="text-xs opacity-60">
              {project.createdAt ? formatDistanceToNow(new Date(project.createdAt), { addSuffix: true }) : "recently"}
            </span>
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}