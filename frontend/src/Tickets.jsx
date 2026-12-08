import { API_BASE } from './api';

import { useMemo, useState } from "react";
import {
  Search,
  Filter,
  Ticket,
  Eye,
  Pencil,
  Trash2,
  X
} from "lucide-react";
import "./Tickets.css";

function Tickets({ tickets, onStatusUpdate }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customer: "",
    email: "",
    title: "",
    description: "",
    priority: "Medium"
  });

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        ticket.title?.toLowerCase().includes(search.toLowerCase()) ||
        ticket.customer?.toLowerCase().includes(search.toLowerCase()) ||
        String(ticket.id).toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        status === "All" || ticket.status === status;

      const matchesPriority =
        priority === "All" || ticket.priority === priority;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, status, priority]);

  function openTicket(ticket, editMode = false) {
    setSelectedTicket(ticket);
    setEditing(editMode);
    setForm({
      customer: ticket.customer || "",
      email: ticket.email || "",
      title: ticket.title || "",
      description: ticket.description || "",
      priority: ticket.priority || "Medium"
    });
  }

  function closeModal() {
    setSelectedTicket(null);
    setEditing(false);
  }

  function handleFormChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSave() {
    if (
      !form.customer.trim() ||
      !form.email.trim() ||
      !form.title.trim() ||
      !form.description.trim()
    ) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_BASE}/tickets/${selectedTicket.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update ticket");
      }

      alert("Ticket updated successfully!");
      window.location.reload();
    } catch (error) {
      alert(error.message);
      setSaving(false);
    }
  }

  async function handleDelete(ticket) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${ticket.id}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_BASE}/tickets/${ticket.id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete ticket");
      }

      alert("Ticket deleted successfully!");
      window.location.reload();
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div className="tickets-page">
      <div className="tickets-heading">
        <div>
          <p className="eyebrow">SUPPORT MANAGEMENT</p>
          <h2>All Tickets</h2>
          <p>Search, filter and manage customer support requests.</p>
        </div>

        <div className="ticket-count">
          <Ticket size={20} />
          {filteredTickets.length} Tickets
        </div>
      </div>

      <div className="ticket-filters">
        <div className="ticket-search">
          <Search size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets or customers..."
          />
        </div>

        <div className="filter-control">
          <Filter size={17} />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="filter-control">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      <div className="content-card tickets-table-card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>TICKET</th>
                <th>CUSTOMER</th>
                <th>STATUS</th>
                <th>PRIORITY</th>
                <th>DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredTickets.length > 0 ? (
                filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>
                      <strong>{ticket.title}</strong>
                      <small>{ticket.id}</small>
                    </td>

                    <td>{ticket.customer}</td>

                    <td>
                      <select
                        className={`status ${ticket.status.toLowerCase().replace(" ", "-")}`}
                        value={ticket.status}
                        onChange={(e) =>
                          onStatusUpdate(ticket.id, e.target.value)
                        }
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>

                    <td>
                      <span className={`priority ${(ticket.priority || "medium").toLowerCase()}`}>
                        {ticket.priority}
                      </span>
                    </td>

                    <td>{ticket.date}</td>

                    <td>
                      <div className="ticket-actions">
                        <button
                          className="action-btn view-btn"
                          title="View ticket"
                          onClick={() => openTicket(ticket)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="action-btn edit-btn"
                          title="Edit ticket"
                          onClick={() => openTicket(ticket, true)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="action-btn delete-btn"
                          title="Delete ticket"
                          onClick={() => handleDelete(ticket)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-tickets">
                    No matching tickets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTicket && (
        <div className="ticket-modal-overlay" onClick={closeModal}>
          <div
            className="ticket-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ticket-modal-header">
              <div>
                <p className="eyebrow">
                  {editing ? "EDIT SUPPORT REQUEST" : "TICKET DETAILS"}
                </p>
                <h2>{editing ? "Edit Ticket" : selectedTicket.id}</h2>
              </div>

              <button className="modal-close" onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            {editing ? (
              <div className="ticket-edit-form">
                <label>Customer Name</label>
                <input
                  name="customer"
                  value={form.customer}
                  onChange={handleFormChange}
                />

                <label>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleFormChange}
                />

                <label>Ticket Title</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                />

                <label>Description</label>
                <textarea
                  name="description"
                  rows="4"
                  value={form.description}
                  onChange={handleFormChange}
                />

                <label>Priority</label>
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleFormChange}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>

                <div className="modal-buttons">
                  <button
                    className="modal-cancel"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>

                  <button
                    className="modal-save"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="ticket-details">
                <div className="detail-item">
                  <span>Ticket Title</span>
                  <strong>{selectedTicket.title}</strong>
                </div>

                <div className="detail-item">
                  <span>Customer</span>
                  <strong>{selectedTicket.customer}</strong>
                </div>

                <div className="detail-item">
                  <span>Email</span>
                  <strong>{selectedTicket.email || "Not available"}</strong>
                </div>

                <div className="detail-item">
                  <span>Description</span>
                  <p>{selectedTicket.description || "No description available."}</p>
                </div>

                <div className="detail-grid">
                  <div className="detail-item">
                    <span>Status</span>
                    <strong>{selectedTicket.status}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Priority</span>
                    <strong>{selectedTicket.priority}</strong>
                  </div>
                </div>

                <div className="detail-item">
                  <span>Created Date</span>
                  <strong>{selectedTicket.date}</strong>
                </div>

                <button
                  className="modal-save full-width"
                  onClick={() => setEditing(true)}
                >
                  <Pencil size={16} />
                  Edit Ticket
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Tickets;

