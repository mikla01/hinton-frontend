import client from "./client";

const unwrap = (p) => p.then((r) => r.data);

const crud = (base) => ({
  list: (params) => unwrap(client.get(base, { params })),
  create: (body) => unwrap(client.post(base, body)),
  update: (id, body) => unwrap(client.patch(`${base}${id}/`, body)),
  remove: (id) => unwrap(client.delete(`${base}${id}/`)),
});

export const auth = {
  login: (username, password) => unwrap(client.post("/auth/token/", { username, password })),
  me: () => unwrap(client.get("/auth/me/")),
  updateMe: (body) => unwrap(client.patch("/auth/me/", body)),
  getApiToken: () => unwrap(client.get("/auth/api-token/")),
  rotateApiToken: () => unwrap(client.post("/auth/api-token/")),
};

export const invitations = {
  list: () => unwrap(client.get("/invitations/")),
  create: (email) => unwrap(client.post("/invitations/", { email })),
  revoke: (id) => unwrap(client.post(`/invitations/${id}/revoke/`)),
  resend: (id) => unwrap(client.post(`/invitations/${id}/resend/`)),
  inspect: (token) => unwrap(client.get("/invitations/inspect/", { params: { token } })),
  accept: (body) => unwrap(client.post("/invitations/accept/", body)),
};

export const dashboard = {
  summary: () => unwrap(client.get("/dashboard/")),
};

export const actionsApi = {
  ...crud("/actions/"),
  approve: (id) => unwrap(client.post(`/actions/${id}/approve/`)),
  done: (id) => unwrap(client.post(`/actions/${id}/done/`)),
  snooze: (id, days = 1) => unwrap(client.post(`/actions/${id}/snooze/`, { days })),
  dismiss: (id) => unwrap(client.post(`/actions/${id}/dismiss/`)),
};

export const appointmentsApi = {
  ...crud("/appointments/"),
  confirm: (id) => unwrap(client.post(`/appointments/${id}/confirm/`)),
  dismiss: (id) => unwrap(client.post(`/appointments/${id}/dismiss/`)),
};

export const mailboxesApi = {
  ...crud("/mailboxes/"),
  test: (id) => unwrap(client.post(`/mailboxes/${id}/test/`)),
  scan: (id) => unwrap(client.post(`/mailboxes/${id}/scan/`)),
};

export const trustedSourcesApi = crud("/trusted-sources/");
export const emailsApi = crud("/emails/");

export const documentsApi = {
  ...crud("/documents/"),
  upload: (file, { password = "", source_label = "" } = {}) => {
    const fd = new FormData();
    fd.append("file", file);
    if (password) fd.append("password", password);
    if (source_label) fd.append("source_label", source_label);
    return unwrap(client.post("/documents/upload/", fd));
  },
};

export const biomarkersApi = {
  list: (params) => unwrap(client.get("/biomarkers/", { params })),
};
