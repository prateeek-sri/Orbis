"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import DebounceSearch from "@/components/DebounceSearch";

// --- SUB-COMPONENTS ---

/** * 1. CORE SECTION: Handles Bio, Skills, Username, Avatar, and Privacy 
 */
function CoreProfileSection({ form, setForm, handleChange, fetchSkills, addSkill, removeSkill }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border">
        <div>
          <Label htmlFor="private" className="text-base cursor-pointer">Private account</Label>
          <p className="text-xs text-muted-foreground">Only followers see projects</p>
        </div>
        <Switch 
          id="private" 
          checked={form.isPrivate} 
          onCheckedChange={(v) => setForm((p) => ({ ...p, isPrivate: v }))} 
          className="cursor-pointer"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Username</Label>
          <Input value={form.username} onChange={(e) => handleChange(null, "username", e.target.value)} className="mt-1" />
        </div>
        {/* <div>
          <Label>Avatar URL</Label>
          <Input value={form.avatar} onChange={(e) => handleChange(null, "avatar", e.target.value)} className="mt-1" placeholder="https://..." />
        </div> */}
      </div>
      <div>
        <Label>Bio</Label>
        <Textarea value={form.bio} onChange={(e) => handleChange(null, "bio", e.target.value)} rows={3} className="mt-1" />
      </div>

      <div>
        <Label>Skills</Label>
        <div className="mt-1">
          <DebounceSearch placeholder="Add skill..." fetchOptions={fetchSkills} onSelect={addSkill} disabledOptions={form.skills} />
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {form.skills.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 text-sm">
              {s} 
              <button type="button" onClick={() => removeSkill(s)} className="text-destructive hover:font-bold cursor-pointer ml-1">×</button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** * 2. BASIC INFO SECTION: Handles Identity, Location, Work, and Education 
 */
function BasicInfoSection({ basicInfo, handleChange, addEntry, removeEntry }) {
  return (
    <div className="space-y-4 pt-4 border-t">
      <h4 className="font-semibold text-lg">Basic info</h4>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Name</Label>
          <Input value={basicInfo.name} onChange={(e) => handleChange("basicInfo", "name", e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label>Gender</Label>
          <select 
            value={basicInfo.gender} 
            onChange={(e) => handleChange("basicInfo", "gender", e.target.value)} 
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm cursor-pointer"
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <Label>Birthday</Label>
          <Input type="date" value={basicInfo.birthday?.toString().slice(0, 10) || ""} onChange={(e) => handleChange("basicInfo", "birthday", e.target.value)} className="mt-1" />
        </div>
        <div><Label>Country</Label><Input value={basicInfo.location?.country} onChange={(e) => handleChange("basicInfo", "location", { country: e.target.value })} className="mt-1" /></div>
        <div><Label>State</Label><Input value={basicInfo.location?.state} onChange={(e) => handleChange("basicInfo", "location", { state: e.target.value })} className="mt-1" /></div>
        <div><Label>City</Label><Input value={basicInfo.location?.city} onChange={(e) => handleChange("basicInfo", "location", { city: e.target.value })} className="mt-1" /></div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6 mt-4">
        <div>
          <Label>Work (max 4)</Label>
          {basicInfo.work.map((w, i) => (
            <div key={i} className="flex gap-2 mt-1">
              <Input value={w} onChange={(e) => handleChange("basicInfo", "work", e.target.value, i)} />
              <Button type="button" variant="ghost" size="sm" onClick={() => removeEntry("work", i)} className="cursor-pointer text-destructive">Remove</Button>
            </div>
          ))}
          {basicInfo.work.length < 4 && <Button type="button" variant="outline" size="sm" className="mt-2 cursor-pointer" onClick={() => addEntry("work")}>+ Add Work</Button>}
        </div>
        <div>
          <Label>Education (max 4)</Label>
          {basicInfo.education.map((e, i) => (
            <div key={i} className="flex gap-2 mt-1">
              <Input value={e} onChange={(ev) => handleChange("basicInfo", "education", ev.target.value, i)} />
              <Button type="button" variant="ghost" size="sm" onClick={() => removeEntry("education", i)} className="cursor-pointer text-destructive">Remove</Button>
            </div>
          ))}
          {basicInfo.education.length < 4 && <Button type="button" variant="outline" size="sm" className="mt-2 cursor-pointer" onClick={() => addEntry("education")}>+ Add Education</Button>}
        </div>
      </div>
    </div>
  );
}

/** * 3. CONTACT SECTION: Handles Social Links 
 */
function ContactLinksSection({ account, handleChange }) {
  return (
    <div className="space-y-4 pt-4 border-t">
      <h4 className="font-semibold text-lg">Contact & links</h4>
      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(account).map(([k, v]) => (
          <div key={k}>
            <Label className="capitalize">{k}</Label>
            <Input 
              value={v} 
              onChange={(e) => handleChange("account", k, e.target.value)} 
              className="mt-1" 
              placeholder={`Enter ${k} URL`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// --- MAIN COMPONENT ---

const emptyBasic = {
  name: "",
  gender: "",
  birthday: "",
  location: { country: "", state: "", city: "" },
  work: [],
  education: [],
};
const emptyAccount = { github: "", linkedin: "", leetcode: "", gmail: "", portfolio: "" };

export function ProfileAboutTab({ user, isOwn, onSave }) {
  const [form, setForm] = useState({
    username: "",
    avatar: "",
    bio: "",
    skills: [],
    isPrivate: false,
    basicInfo: { ...emptyBasic },
    account: { ...emptyAccount },
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user) return;
    setForm({
      username: user.username || "",
      avatar: user.avatar || "",
      bio: user.bio || "",
      skills: user.skills || [],
      isPrivate: !!user.isPrivate,
      basicInfo: { ...emptyBasic, ...user.basicInfo, location: { ...emptyBasic.location, ...user.basicInfo?.location } },
      account: { ...emptyAccount, ...user.account },
    });
  }, [user]);

  const fetchSkills = async (query) => {
    const res = await fetch(`/api/user/skills?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const list = await res.json();
    return Array.isArray(list) ? list : [];
  };

  const addSkill = async (skill) => {
    if (!skill || form.skills.includes(skill)) return;
    try {
      const res = await fetch("/api/user/skills", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skill, action: "add" }),
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok && data.skills) setForm((p) => ({ ...p, skills: data.skills }));
    } catch {}
  };

  const removeSkill = (skill) => {
    fetch("/api/user/skills", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skill, action: "remove" }),
      credentials: "include",
    }).then((res) => res.json()).then((data) => {
      if (data.skills) setForm((p) => ({ ...p, skills: data.skills }));
    });
  };

  const handleChange = (section, field, value, index = null) => {
    if (section === "basicInfo") {
      if (field === "work" || field === "education") {
        const arr = [...form.basicInfo[field]];
        arr[index] = value;
        setForm((p) => ({ ...p, basicInfo: { ...p.basicInfo, [field]: arr } }));
      } else if (field === "location") {
        setForm((p) => ({
          ...p,
          basicInfo: { ...p.basicInfo, location: { ...p.basicInfo.location, ...value } },
        }));
      } else {
        setForm((p) => ({ ...p, basicInfo: { ...p.basicInfo, [field]: value } }));
      }
    } else if (section === "account") {
      setForm((p) => ({ ...p, account: { ...p.account, [field]: value } }));
    } else {
      setForm((p) => ({ ...p, [field]: value }));
    }
  };

  const addEntry = (field) => {
    if (form.basicInfo[field].length >= 4) return;
    setForm((p) => ({
      ...p,
      basicInfo: { ...p.basicInfo, [field]: [...p.basicInfo[field], ""] },
    }));
  };

  const removeEntry = (field, index) => {
    setForm((p) => ({
      ...p,
      basicInfo: { ...p.basicInfo, [field]: p.basicInfo[field].filter((_, i) => i !== index) },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save");
      setSuccess("Changes saved successfully.");
      onSave?.();
    } catch (e) {
      setError(e.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  // READ-ONLY VIEW FOR OTHERS
  if (!isOwn) {
    return (
      <Card>
        <CardContent className="pt-6 space-y-4">
          {form.bio && <p className="text-muted-foreground whitespace-pre-wrap">{form.bio}</p>}
          {form.basicInfo?.name && <p><span className="font-medium">Name:</span> {form.basicInfo.name}</p>}
          {form.basicInfo?.location && (form.basicInfo.location.country || form.basicInfo.location.city) && (
            <p><span className="font-medium">Location:</span> {[form.basicInfo.location.city, form.basicInfo.location.state, form.basicInfo.location.country].filter(Boolean).join(", ")}</p>
          )}
          {form.skills?.length > 0 && (
            <div>
              <span className="font-medium block mb-1">Skills</span>
              <div className="flex flex-wrap gap-1">
                {form.skills.map((s) => (
                  <span key={s} className="rounded-full bg-muted px-2 py-0.5 text-sm">{s}</span>
                ))}
              </div>
            </div>
          )}
          <div>
            <span className="font-medium block mb-1">Links</span>
            <div className="flex flex-wrap gap-2">
              {form.account?.github && <a href={form.account.github.startsWith("http") ? form.account.github : `https://github.com/${form.account.github}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">GitHub</a>}
              {form.account?.linkedin && <a href={form.account.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">LinkedIn</a>}
              {form.account?.portfolio && <a href={form.account.portfolio} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Portfolio</a>}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // EDIT VIEW FOR OWNER
  return (
    <Card className="border-2 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl">About Profile</CardTitle>
        <p className="text-sm text-muted-foreground">Manage your workspace and personal details.</p>
      </CardHeader>
      <CardContent className="space-y-10">
        {error && <p className="text-sm p-2 bg-destructive/10 text-destructive rounded">{error}</p>}
        {success && <p className="text-sm p-2 bg-green-500/10 text-green-600 rounded">{success}</p>}

        {/* SECTION 1 */}
        <CoreProfileSection 
          form={form} 
          setForm={setForm} 
          handleChange={handleChange} 
          fetchSkills={fetchSkills} 
          addSkill={addSkill} 
          removeSkill={removeSkill} 
        />

        {/* SECTION 2 */}
        <BasicInfoSection 
          basicInfo={form.basicInfo} 
          handleChange={handleChange} 
          addEntry={addEntry} 
          removeEntry={removeEntry} 
        />

        {/* SECTION 3 */}
        <ContactLinksSection 
          account={form.account} 
          handleChange={handleChange} 
        />

        <div className="pt-6 border-t">
          <Button onClick={handleSave} disabled={saving} className="w-full md:w-auto px-10 cursor-pointer">
            {saving ? "Saving…" : "Save all changes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}