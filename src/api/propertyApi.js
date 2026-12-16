import api from "./axios.js";

export const propertyApi = {
  list: (params) => api.get("/properties", { params }).then((r) => r.data),
  get: (id) => api.get(`/properties/${id}`).then((r) => r.data),
  create: (payload) => api.post("/properties", payload).then((r) => r.data),
  update: (id, payload) =>
    api.patch(`/properties/${id}`, payload).then((r) => r.data),

  // body: { availableUnits } ya { delta: -1 }
  updateAvailability: (id, towerId, mixId, body) =>
    api
      .patch(
        `/properties/${id}/towers/${towerId}/unit-mix/${mixId}/availability`,
        body,
      )
      .then((r) => r.data),

  remove: (id) => api.delete(`/properties/${id}`).then((r) => r.data),
  bulkDelete: (ids) =>
    api.post("/properties/bulk-delete", { ids }).then((r) => r.data),
  importPreview: (file) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post("/properties/import/preview", form, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
  importConfirm: (rows) =>
    api.post("/properties/import/confirm", { rows }).then((r) => r.data),
  // Export goes through the axios client so the auth token is sent (blob = file download).
  exportFile: () => api.get("/properties/export", { responseType: "blob" }),

  uploadBrochure: ({ brochure, images = [] }) => {
    const form = new FormData();

    if (brochure) {
      form.append("brochure", brochure);
    }

    images.forEach((image) => {
      form.append("images", image);
    });

    return api.post("/properties/brochure", form).then((r) => r.data);
  },

  // Review flow: extract first (nothing is saved), then confirm the edited details.
  extractBrochure: ({ brochure, images = [] }) => {
    const form = new FormData();
    if (brochure) form.append("brochure", brochure);
    images.forEach((image) => form.append("images", image));
    // Upload + Cloudinary + AI extraction can take a while.
    return api
      .post("/properties/brochure/extract", form, { timeout: 180000 })
      .then((r) => r.data);
  },
  // Builder: upload floor plans / master plan / legal documents (images or PDF, up to 10 files).
  // Response: { data: { urls: [...], files: [{ url, publicId, originalName, type }] } }
  uploadFloorPlans: (files = []) => {
    const form = new FormData();
    files.forEach((f) => form.append("files", f));
    return api
      .post("/properties/floor-plans", form, { timeout: 120000 })
      .then((r) => r.data);
  },

  confirmBrochure: (payload) =>
    api
      .post("/properties/brochure/confirm", payload, { timeout: 60000 })
      .then((r) => r.data),
};
