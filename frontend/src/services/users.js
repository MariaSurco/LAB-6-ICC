import api from "./api";

export async function listUsers({ search = "", lastKey = null, limit = 20 } = {}) {
  const response = await api.get("/api/users", {
    params: {
      search: search || undefined,
      last_key: lastKey || undefined,
      limit,
    },
  });
  return response.data;
}

export async function getUser(id) {
  const response = await api.get(`/api/users/${id}`);
  return response.data;
}

function buildFormData(data, imageFile) {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });
  if (imageFile) {
    formData.append("image", imageFile);
  }
  return formData;
}

export async function createUser(data, imageFile) {
  const formData = buildFormData(data, imageFile);
  const response = await api.post("/api/users", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function updateUser(id, data, imageFile) {
  const formData = buildFormData(data, imageFile);
  const response = await api.put(`/api/users/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function deleteUser(id) {
  await api.delete(`/api/users/${id}`);
}
