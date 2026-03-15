export async function fetchProjects() {
  const res = await fetch("/api/projects");
  const data = await res.json();
  return data;
}

export async function fetchProject(id) {
  const res = await fetch(`/api/projects/${id}`);
  const data = await res.json();
  return data;
}

export async function searchProjects({ tags = [], excludeIds = [] } = {}) {
  const res = await fetch("/api/projects/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tags, excludeIds }),
  });

  const data = await res.json();
  return data;
}

export async function createProject(data) {
  const res = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function requestToJoinProject(projectId) {
  const res = await fetch(`/api/projects/${projectId}/request`, {
    method: "POST",
  });
  return res.json();
}

export async function acceptRequest(projectId, userId) {
  const res = await fetch(`/api/projects/${projectId}/accept/${userId}`, {
    method: "POST",
  });
  return res.json();
}

export async function rejectRequest(projectId, userId) {
  const res = await fetch(`/api/projects/${projectId}/reject/${userId}`, {
    method: "POST",
  });
  return res.json();
}

export async function fetchTasks(projectId) {
  const res = await fetch(`/api/projects/${projectId}/tasks`);
  return res.json();
}

export async function createTask(projectId, data) {
  const res = await fetch(`/api/projects/${projectId}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateTask(projectId, data) {
  const res = await fetch(`/api/projects/${projectId}/tasks`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteTask(projectId, taskId) {
  const res = await fetch(`/api/projects/${projectId}/tasks`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taskId }),
  });
  return res.json();
}
