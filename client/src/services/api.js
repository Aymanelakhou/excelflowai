
const API_BASE_URL = "/api";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: "Invalid server response",
  }));

  if (!response.ok) {
    throw new Error(data.message || `Request failed: ${response.status}`);
  }

  return data;
}

export async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest("/files/upload", {
    method: "POST",
    body: formData,
  });
}

export async function getMyFiles() {
  return apiRequest("/files");
}

export async function getFilePreview(fileId) {
  return apiRequest(`/files/${fileId}/preview`);
}

export async function deleteMyFiles(fileIds) {
  return apiRequest("/files", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fileIds }),
  });
}
