import axios from "axios";

const API = "http://localhost:8000/api/appointments";

// GET all
export const getAppointments = () => axios.get(API);

// CREATE
export const createAppointment = (data) => axios.post(API, data);

// UPDATE
export const updateAppointment = (id, data) => axios.put(`${API}/${id}`, data);

// DELETE
export const deleteAppointment = (id) => axios.delete(`${API}/${id}`);

