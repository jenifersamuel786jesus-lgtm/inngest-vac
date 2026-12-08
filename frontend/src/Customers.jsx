
import { useMemo, useState } from "react";
import {
  Users,
  Search,
  Mail,
  Ticket,
  Clock,
  CheckCircle,
  Eye,
  ArrowLeft
} from "lucide-react";
import "./Customers.css";

function Customers({ tickets }) {
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const customers = useMemo(() => {
    const groups = {};

    tickets.forEach((ticket) => {
      const name = ticket.customer?.trim() || "Unknown Customer";
      const email = ticket.email?.trim().toLowerCase() || "";
      const key = email || name.toLowerCase();

      if (!groups[key]) {
        groups[key] = {
          id: key,
          name,
          email: ticket.email || "",
          tickets: []
        };
      }

      groups[key].tickets.push(ticket);
    });

    return Object.values(groups).map((customer) => ({
      ...customer,
      total: customer.tickets.length,
      open: customer.tickets.filter(t => t.status === "Open").length,
      inProgress: customer.tickets.filter(t => t.status === "In Progress").length,
      resolved: customer.tickets.filter(t => t.status === "Resolved").length
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [tickets]);

  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    customer.email.toLowerCase().includes(search.toLowerCase())
  );

  if (selectedCustomer) {
    const customer = customers.find(
      (item) => item.id === selectedCustomer
    );

    if (!customer) {
      setSelectedCustomer(null);
      return null;
    }

    return (
      <div className="customers-page">
        <button
          className="customer-back"
          onClick={() => setSelectedCustomer(null)}
        >
          <ArrowLeft size={17} /> Back to Customers
        </button>

        <div className="customer-profile-card">
          <div className="customer-large-avatar">
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2>{customer.name}</h2>
            <p>{customer.email || "Email not available"}</p>
            <span className="customer-since">
              {customer.total} support ticket{customer.total !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        <div className="customer-stat-grid">
          <div className="customer-stat">
            <Ticket />
            <span>Total Tickets</span>
            <strong>{customer.total}</strong>
          </div>
          <div className="customer-stat">
            <Clock />
            <span>Open Tickets</span>
            <strong>{customer.open}</strong>
          </div>
          <div className="customer-stat">
            <CheckCircle />
            <span>Resolved Tickets</span>
            <strong>{customer.resolved}</strong>
          </div>
        </div>

        <div className="content-card customer-history">
          <div className="customer-section-heading">
            <div>
              <h3>Ticket History</h3>
              <p>All support requests submitted by this customer.</p>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>TICKET</th>
                  <th>STATUS</th>
                  <th>PRIORITY</th>
                  <th>DATE</th>
                </tr>
              </thead>
              <tbody>
                {customer.tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>
                      <strong>{ticket.title}</strong>
                      <small>{ticket.id}</small>
                    </td>
                    <td>
                      <span className={`status ${ticket.status.toLowerCase().replace(" ", "-")}`}>
                        {ticket.status}
                      </span>
                    </td>
                    <td>
                      <span className={`priority ${(ticket.priority || "medium").toLowerCase()}`}>
                        {ticket.priority || "Medium"}
                      </span>
                    </td>
                    <td>{ticket.date || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="customers-page">
      <div className="customers-heading">
        <div>
          <p className="eyebrow">CUSTOMER MANAGEMENT</p>
          <h2>All Customers</h2>
          <p>View customers and their support history.</p>
        </div>
        <div className="customer-count">
          <Users size={20} />
          {customers.length} Customers
        </div>
      </div>

      <div className="customer-search">
        <Search size={19} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer name or email..."
        />
      </div>

      {filteredCustomers.length > 0 ? (
        <div className="customer-grid">
          {filteredCustomers.map((customer) => (
            <div className="customer-card" key={customer.id}>
              <div className="customer-card-top">
                <div className="customer-avatar">
                  {customer.name.charAt(0).toUpperCase()}
                </div>
                <span className="customer-ticket-count">
                  {customer.total} Tickets
                </span>
              </div>

              <h3>{customer.name}</h3>

              <p className="customer-email">
                <Mail size={15} />
                {customer.email || "Email not available"}
              </p>

              <div className="customer-card-stats">
                <span>Open <strong>{customer.open}</strong></span>
                <span>In Progress <strong>{customer.inProgress}</strong></span>
                <span>Resolved <strong>{customer.resolved}</strong></span>
              </div>

              <button
                className="customer-view-button"
                onClick={() => setSelectedCustomer(customer.id)}
              >
                <Eye size={16} /> View Customer
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="customer-empty">
          <Users size={35} />
          <h3>No customers found</h3>
          <p>
            {search
              ? "Try another name or email."
              : "Customers will appear here when support tickets are submitted."}
          </p>
        </div>
      )}
    </div>
  );
}

export default Customers;
