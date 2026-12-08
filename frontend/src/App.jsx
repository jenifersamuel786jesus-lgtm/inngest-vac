import { API_BASE } from './api';
import { useEffect, useState } from "react";
import CreateTicket from "./CreateTicket";
import Customers from "./Customers";
import Tickets from "./Tickets";
import Settings from "./Settings";

import {
  LayoutDashboard,
  Ticket,
  Users,
  Settings as SettingsIcon,
  Bell,
  Search,
  Plus,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  Menu,
  X
} from "lucide-react";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  
const [tickets, setTickets] = useState([
    { id: "TK-1001", title: "Unable to login", customer: "Alex Morgan", status: "Open", priority: "High", date: "Dec 08, 2026" },
    { id: "TK-1002", title: "Payment not processed", customer: "Sarah Wilson", status: "In Progress", priority: "Medium", date: "Dec 08, 2026" },
    { id: "TK-1003", title: "Account access issue", customer: "James Cooper", status: "Resolved", priority: "Low", date: "Dec 07, 2026" },
    { id: "TK-1004", title: "Application error", customer: "Emily Davis", status: "Open", priority: "High", date: "Dec 07, 2026" },
    { id: "TK-1005", title: "Email notification issue", customer: "Daniel Smith", status: "In Progress", priority: "Medium", date: "Dec 06, 2026" }
  ]);

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Tickets", icon: Ticket },
    { name: "Customers", icon: Users },
    { name: "Settings", icon: SettingsIcon }
  ];

  const stats = [
  {
    title: "Total Tickets",
    value: tickets.length,
    change: "Live",
    icon: Ticket,
    color: "purple"
  },
  {
    title: "Open Tickets",
    value: tickets.filter(t => t.status === "Open").length,
    change: "Live",
    icon: AlertCircle,
    color: "orange"
  },
  {
    title: "In Progress",
    value: tickets.filter(t => t.status === "In Progress").length,
    change: "Live",
    icon: Clock,
    color: "blue"
  },
  {
    title: "Resolved",
    value: tickets.filter(t => t.status === "Resolved").length,
    change: "Live",
    icon: CheckCircle,
    color: "green"
  }
];
const [notifications, setNotifications] = useState([]);
const [notificationOpen, setNotificationOpen] = useState(false);

const unreadCount = notifications.filter(
  (notification) => !notification.is_read
).length;
async function handleCreateTicket() {
  try {
    const response = await fetch(`${API_BASE}/tickets`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error("Failed to refresh tickets");
    }

    setTickets(data.map((ticket) => ({
      ...ticket,
      id: `TK-${String(ticket.id).padStart(4, "0")}`,
      date: ticket.created_at
        ? new Date(ticket.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric"
          })
        : "—"
    })));

    setActivePage("Dashboard");
  } catch (error) {
    alert(error.message);
  }
}
async function handleStatusUpdate(ticketId, newStatus) {
  try {
    const response = await fetch(`${API_BASE}/tickets/${ticketId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: newStatus })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Status update failed");
    }

    setTickets((previousTickets) =>
      previousTickets.map((ticket) =>
        ticket.id === ticketId
          ? { ...ticket, status: newStatus }
          : ticket
      )
    );
  } catch (error) {
    alert(error.message);
  }
}
useEffect(() => {
  async function loadTickets() {
    try {
      const response = await fetch(`${API_BASE}/tickets`);
      const data = await response.json();

      if (response.ok) {
        setTickets(data.map((ticket) => ({
  ...ticket,
  id: `TK-${String(ticket.id).padStart(4, "0")}`,
  date: ticket.created_at
    ? new Date(ticket.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric"
      })
    : "—"
})));
      }
    } catch (error) {
      console.error("Failed to load tickets:", error);
    }
  }

  loadTickets();
}, []);
async function loadNotifications() {
  try {
    const response = await fetch(`${API_BASE}/notifications`);
    const data = await response.json();

    if (response.ok) {
      setNotifications(data);
    }
  } catch (error) {
    console.error("Failed to load notifications:", error);
  }
}

async function handleMarkRead(id) {
  try {
    const response = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: "PATCH"
    });

    if (!response.ok) {
      throw new Error("Could not mark notification as read");
    }

    await loadNotifications();
  } catch (error) {
    alert(error.message);
  }
}

async function handleMarkAllRead() {
  try {
    const response = await fetch(`${API_BASE}/notifications/read-all`, {
      method: "POST"
    });

    if (!response.ok) {
      throw new Error("Could not mark notifications as read");
    }

    await loadNotifications();
  } catch (error) {
    alert(error.message);
  }
}
useEffect(() => {
  loadNotifications();
}, []);
  return (
    <div className="app-layout">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Ticket size={23} /></div>
          <span>Ticket<span className="brand-highlight">Flow</span></span>
          <button className="close-menu" onClick={() => setMenuOpen(false)}><X /></button>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">T</div>
          <div>
            <strong>Team Workspace</strong>
            <small>Support Center</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need help?</strong>
            <p>Visit our help center for support.</p>
            <button onClick={() => alert("Help center coming soon!")}>Visit Help Center</button>
          </div>
          <div className="profile">
            <div className="profile-avatar">AD</div>
            <div className="profile-info">
              <strong>Admin User</strong>
              <small>Administrator</small>
            </div>
            <SettingsIcon size={18} />
          </div>
        </div>
      </aside>

      {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(true)}><Menu /></button>
          <div className="breadcrumb">Workspace <span>/</span> {activePage}</div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Search"><Search /></button>
           <div className="notification-container">
  <button
    className="icon-button notification"
    aria-label="Notifications"
    onClick={() => {
      setNotificationOpen(!notificationOpen);
      loadNotifications();
    }}
  >
    <Bell />
    {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
  </button>

  {notificationOpen && (
    <div className="notification-dropdown">
      <div className="notification-heading">
        <strong>Notifications</strong>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead}>Mark all read</button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="no-notifications">No notifications yet.</p>
      ) : (
        notifications.map((notification) => (
          <div
            key={notification.id}
            className={`notification-item ${notification.is_read ? "" : "unread"}`}
          >
            <div>
              <strong>{notification.title}</strong>
              <p>{notification.message}</p>
              <small>
                {notification.created_at
                  ? new Date(notification.created_at).toLocaleString()
                  : ""}
              </small>
            </div>

            {!notification.is_read && (
              <button
                onClick={() => handleMarkRead(notification.id)}
              >
                Mark read
              </button>
            )}
          </div>
        ))
      )}
    </div>
  )}
</div>
            <div className="top-avatar">AD</div>
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h1>{activePage}</h1>
              <p className="subtitle">Welcome back! Here's what's happening with your support center.</p>
            </div>
            <button className="primary-button" onClick={() => setActivePage("Create Ticket")}>
              <Plus size={18} /> Create Ticket
            </button>
          </div>
          {activePage === "Create Ticket" ? (
              <CreateTicket onSubmit={handleCreateTicket} />
            ) : activePage === "Tickets" ? (
                <Tickets
                  tickets={tickets}
                  onStatusUpdate={handleStatusUpdate}
                />
              ) : activePage === "Customers" ? (
                  <Customers tickets={tickets} />
                ) : activePage === "Settings" ? (
                  <Settings />
                ) : activePage === "Dashboard" ? (
            <>
              <div className="stats-grid">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div className="stat-card" key={stat.title}>
                      <div className="stat-top">
                        <span>{stat.title}</span>
                        <div className={`stat-icon ${stat.color}`}><Icon size={20} /></div>
                      </div>
                      <h2
                          style={{
                            color: "#20243a",
                            opacity: 1,
                            WebkitTextFillColor: "#20243a",
                            fontSize: "32px",
                            fontWeight: 800
                          }}
                        >
                          {stat.value}
                      </h2>
                      <div className="stat-footer">
                        <span className="positive"><ArrowUpRight size={15} /> {stat.change}</span>
                        <span>vs last month</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Recent Tickets</h3>
                    <p>Track and manage your latest support requests.</p>
                  </div>
                  <button className="secondary-button" onClick={() => setActivePage("Tickets")}>View all</button>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>TICKET</th>
                        <th>CUSTOMER</th>
                        <th>STATUS</th>
                        <th>PRIORITY</th>
                        <th>DATE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tickets.map((ticket) => (
                        <tr key={ticket.id}>
                          <td>
                            <strong>{ticket.title}</strong>
                            <small>{ticket.id}</small>
                          </td>
                          <td>{ticket.customer}</td>
                          <td><span className={`status ${ticket.status.toLowerCase().replace(" ", "-")}`}>{ticket.status}</span></td>
                          <td><span className={`priority ${ticket.priority.toLowerCase()}`}>{ticket.priority}</span></td>
                          <td>{ticket.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bottom-grid">
                <div className="content-card workflow-card">
                  <h3>Workflow Activity</h3>
                  <p>Powered by Inngest</p>
                  <div className="workflow-item">
                    <div className="workflow-icon green"><CheckCircle /></div>
                    <div><strong>API Integration</strong><small>Ticket processing workflow</small></div>
                    <span className="completed">Completed</span>
                  </div>
                  <div className="workflow-item">
                    <div className="workflow-icon blue"><Ticket /></div>
                    <div><strong>Database Integration</strong><small>Ticket storage workflow</small></div>
                    <span className="completed">Completed</span>
                  </div>
                  <div className="workflow-item">
                    <div className="workflow-icon purple"><Bell /></div>
                    <div><strong>Email Integration</strong><small>Notification workflow</small></div>
                    <span className="completed">Completed</span>
                  </div>
                </div>

                <div className="content-card system-card">
                  <h3>System Overview</h3>
                  <p>Your application components</p>
                  <div className="system-row"><span>Frontend</span><span className="system-online">● Active</span></div>
                  <div className="system-row"><span>Backend API</span><span className="system-online">● Active</span></div>
                  <div className="system-row"><span>Inngest</span><span className="system-online">● Active</span></div>
                  <div className="system-row"><span>SQLite</span><span className="system-online">● Active</span></div>
                </div>
              </div>
            </>
          ) : (
            <div className="content-card placeholder-card">
              <div className="placeholder-icon"><Ticket size={30} /></div>
              <h3>{activePage} section</h3>
              <p>This section will be developed in the next steps.</p>
              <button className="primary-button" onClick={() => setActivePage("Dashboard")}>Back to Dashboard</button>
            </div>
          )}

          <footer>© 2026 TicketFlow. Built with React.js and Inngest.</footer>
        </section>
      </main>
    </div>
  );
}

export default App;

