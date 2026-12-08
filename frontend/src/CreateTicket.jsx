import { API_BASE } from './api';

import { useState } from "react";
import { Ticket, Send } from "lucide-react";
import "./CreateTicket.css";

function CreateTicket({ onSubmit }) {
  const [form, setForm] = useState({
    customer: "",
    email: "",
    title: "",
    description: "",
    priority: "Medium"
  });

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

 async function handleSubmit(e) {
  e.preventDefault();

  try {
    const response = await fetch(`${API_BASE}/ticket`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
            customer: form.customer,
            email: form.email,
            title: form.title,
            description: form.description,
            priority: form.priority
        })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Ticket creation failed");
    }

    alert("Ticket submitted successfully!");

    onSubmit(form);

    setForm({
      customer: "",
      email: "",
      title: "",
      description: "",
      priority: "Medium"
    });

  } catch (error) {
    alert(error.message);
  }
}

  return (
    <div className="create-ticket-page">
      <div className="form-heading">
        <div>
          <p className="eyebrow">SUPPORT MANAGEMENT</p>
          <h2>Create New Ticket</h2>
          <p>Enter the customer's details and support request.</p>
        </div>
        <div className="form-icon"><Ticket size={25} /></div>
      </div>

      <form className="ticket-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label>Customer Name</label>
            <input name="customer" value={form.customer} onChange={handleChange} placeholder="Enter customer name" required />
          </div>

          <div className="field">
            <label>Email Address</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="customer@example.com" required />
          </div>

          <div className="field full">
            <label>Ticket Title</label>
            <input name="title" value={form.title} onChange={handleChange} placeholder="Briefly describe the issue" required />
          </div>

          <div className="field full">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Explain the customer's issue..." rows="5" required />
          </div>

          <div className="field">
            <label>Priority</label>
            <select name="priority" value={form.priority} onChange={handleChange}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button className="submit-ticket" type="submit">
            <Send size={17} /> Create Ticket
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateTicket;

