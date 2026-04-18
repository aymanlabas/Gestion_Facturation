import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:3001" });

// ── ARTICLES ─────────────────────────────────────────────────────────────────
export const getArticles = () => API.get("/articles").then(r => r.data);
export const addArticle = (data) => API.post("/articles", data).then(r => r.data);
export const updateArticle = (id, data) => API.put(`/articles/${id}`, data).then(r => r.data);
export const deleteArticle = (id) => API.delete(`/articles/${id}`);

// ── CATEGORIES ───────────────────────────────────────────────────────────────
export const getCategories = () => API.get("/categories").then(r => r.data);
export const addCategory = (data) => API.post("/categories", data).then(r => r.data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data).then(r => r.data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);
