import client from "./client";

export async function listApplications(params = {}) {
  const { data } = await client.get("/applications", { params });
  return data;
}

export async function createApplication(payload) {
  const { data } = await client.post("/applications", payload);
  return data;
}

export async function updateApplication(id, payload) {
  const { data } = await client.patch(`/applications/${id}`, payload);
  return data;
}

export async function deleteApplication(id) {
  await client.delete(`/applications/${id}`);
}

export async function exportApplicationsCsv() {
  const response = await client.get("/applications/export.csv", {
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "job_applications.csv");
  document.body.appendChild(link);
  link.click();
  link.remove();
}
