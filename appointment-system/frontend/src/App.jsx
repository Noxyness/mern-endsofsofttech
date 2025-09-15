import React, { useEffect, useState } from "react";
import {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from "./api/appointment";

function App() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({
    name: "",
    contact: "",
    date: "",
    time: "",
    status: "Pending",
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  // Fetch appointments
  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await getAppointments();
      setAppointments(res.data);
    } catch (err) {
      console.error("Fetch error:", err.response?.data || err.message);
    }
  };

  // Min date for date picker
  const getMinDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 2);
    return today.toISOString().split("T")[0];
  };

  // Handle form submit (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validations
    if (!form.name || !form.contact || !form.date || !form.time) {
      alert("All fields are required");
      return;
    }
    if (!/^\d{10,11}$/.test(form.contact)) {
      alert("Contact must be 10-11 digits");
      return;
    }
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 2);
    if (new Date(form.date) < minDate) {
      alert("Date must be at least 2 days from now");
      return;
    }

    try {
      if (editingId) {
        // Update
        const res = await updateAppointment(editingId, form);
        setAppointments(
          appointments.map((a) => (a._id === editingId ? res.data : a))
        );
        setEditingId(null);
      } else {
        // Create
        const res = await createAppointment(form);
        setAppointments([...appointments, res.data]);
      }
      setForm({ name: "", contact: "", date: "", time: "", status: "Pending" });
    } catch (err) {
      console.error("Backend error:", err.response?.data);
      alert(err.response?.data?.message || "Error saving appointment");
    }
  };

  // Delete appointment
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this appointment?")) return;
    try {
      await deleteAppointment(id);
      setAppointments(appointments.filter((a) => a._id !== id));
    } catch (err) {
      console.error("Delete error:", err.response?.data);
      alert("Error deleting appointment");
    }
  };

  // Edit appointment
  const handleEdit = (appt) => {
    setForm({
      name: appt.name,
      contact: appt.contact,
      date: appt.date.substring(0, 10),
      time: appt.time,
      status: appt.status,
    });
    setEditingId(appt._id);
  };

  // Change status
  const handleStatusChange = async (appt, newStatus) => {
    try {
      const res = await updateAppointment(appt._id, { ...appt, status: newStatus });
      setAppointments(
        appointments.map((a) => (a._id === appt._id ? res.data : a))
      );
    } catch (err) {
      console.error("Status update error:", err.response?.data);
      alert("Error updating status");
    }
  };

  // Filter appointments by search
  const filteredAppointments = appointments.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.contact.includes(search) ||
      a.date.includes(search) ||
      a.time.includes(search) ||
      a.status.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "20px" }}>
      <h1>Appointments</h1>

      {/* Search */}
      <input
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: "10px", padding: "5px", width: "200px" }}
      />

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Contact"
          value={form.contact}
          onChange={(e) => setForm({ ...form, contact: e.target.value })}
        />
        <input
          type="date"
          value={form.date}
          min={getMinDate()}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
        <input
          type="time"
          value={form.time}
          onChange={(e) => setForm({ ...form, time: e.target.value })}
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <button type="submit">{editingId ? "Update" : "Add"}</button>
      </form>

      {/* Table */}
      <table border="1" cellPadding="5" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            {["Name", "Contact", "Date", "Time", "Status", "Actions"].map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filteredAppointments.map((appt) => (
            <tr key={appt._id}>
              <td>{appt.name}</td>
              <td>{appt.contact}</td>
              <td>{appt.date.substring(0, 10)}</td>
              <td>{appt.time}</td>
              <td
                style={{
                  color:
                    appt.status === "Pending"
                      ? "orange"
                      : appt.status === "Completed"
                      ? "green"
                      : "red",
                  fontWeight: "bold",
                }}
              >
                {appt.status}
              </td>
              <td>
                <button onClick={() => handleEdit(appt)}>Edit</button>
                <button onClick={() => handleDelete(appt._id)}>Delete</button>
                {appt.status !== "Completed" && (
                  <button onClick={() => handleStatusChange(appt, "Completed")}>
                    Mark Completed
                  </button>
                )}
                {appt.status !== "Cancelled" && (
                  <button onClick={() => handleStatusChange(appt, "Cancelled")}>
                    Cancel
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
