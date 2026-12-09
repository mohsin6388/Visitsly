import api from "./axios.js";

export const siteApi = {
  list: () => api.get("/sites").then((r) => r.data),
  uploadBrochure: ({
    siteName,
    label = "",
    city = "",
    location = "",
    brochure,
    images = [],
  }) => {
    const form = new FormData();
    form.append("siteName", siteName);
    if (label) form.append("label", label);
    if (city) form.append("city", city);
    if (location) form.append("location", location);
    if (brochure) form.append("brochure", brochure);
    images.forEach((image) => form.append("images", image));
    return api.post("/sites/brochure", form).then((r) => r.data);
  },
  // Video: an MP4/3GP file (max 16 MB, WhatsApp's limit) OR a link (YouTube etc.).
  uploadVideo: ({
    siteName,
    city = "",
    location = "",
    label = "",
    video,
    url = "",
  }) => {
    const form = new FormData();
    form.append("siteName", siteName);
    if (city) form.append("city", city);
    if (location) form.append("location", location);
    if (label) form.append("label", label);
    if (url) form.append("url", url);
    if (video) form.append("video", video);
    return api
      .post("/sites/videos", form, { timeout: 180000 })
      .then((r) => r.data);
  },
  removeVideo: (id, videoId) =>
    api.delete(`/sites/${id}/videos/${videoId}`).then((r) => r.data),
  deleteProject: (name) =>
    api.post("/sites/delete-project", { name }).then((r) => r.data),
  update: (id, payload) =>
    api.patch(`/sites/${id}`, payload).then((r) => r.data),
  removeBrochure: (id, brochureId) =>
    api.delete(`/sites/${id}/brochures/${brochureId}`).then((r) => r.data),
  removeImage: (id, url) =>
    api.delete(`/sites/${id}/images`, { data: { url } }).then((r) => r.data),
};

export const siteKey = (name) =>
  String(name || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

// WhatsApp only sends videos up to 16 MB (MP4 / 3GP), so the same limit applies here.
export const MAX_VIDEO_MB = 16;
