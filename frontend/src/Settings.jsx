
import { useState } from "react";
import {
  User,
  Building2,
  Bell,
  Palette,
  Save,
  CheckCircle
} from "lucide-react";
import "./Settings.css";

const defaultSettings = {
  adminName: "Admin User",
  email: "admin@ticketflow.com",
  workspace: "Team Workspace",
  theme: "light",
  emailNotifications: true,
  ticketNotifications: true,
  statusNotifications: true
};

function Settings() {
  const [settings, setSettings] = useState(() => {
    try {
      return {
        ...defaultSettings,
        ...JSON.parse(localStorage.getItem("ticketflow-settings") || "{}")
      };
    } catch {
      return defaultSettings;
    }
  });

  const [saved, setSaved] = useState(false);

  function updateSetting(name, value) {
    setSettings((previous) => ({
      ...previous,
      [name]: value
    }));
    setSaved(false);
  }

  function saveSettings() {
    localStorage.setItem("ticketflow-settings", JSON.stringify(settings));
    document.documentElement.setAttribute("data-theme", settings.theme);
    setSaved(true);
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <p className="eyebrow">APPLICATION CONFIGURATION</p>
          <h2>Settings</h2>
          <p>Manage your account, workspace and preferences.</p>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-section-title">
          <User />
          <div>
            <h3>Admin Profile</h3>
            <p>Manage administrator information.</p>
          </div>
        </div>

        <div className="settings-fields">
          <label>
            Admin Name
            <input
              value={settings.adminName}
              onChange={(e) => updateSetting("adminName", e.target.value)}
            />
          </label>

          <label>
            Email Address
            <input
              type="email"
              value={settings.email}
              onChange={(e) => updateSetting("email", e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-section-title">
          <Building2 />
          <div>
            <h3>Workspace</h3>
            <p>Customize your support workspace.</p>
          </div>
        </div>

        <label className="settings-full-field">
          Workspace Name
          <input
            value={settings.workspace}
            onChange={(e) => updateSetting("workspace", e.target.value)}
          />
        </label>
      </div>

      <div className="settings-card">
        <div className="settings-section-title">
          <Palette />
          <div>
            <h3>Appearance</h3>
            <p>Choose your application theme.</p>
          </div>
        </div>

        <div className="theme-options">
          <button
            className={`theme-option ${settings.theme === "light" ? "selected" : ""}`}
            onClick={() => updateSetting("theme", "light")}
          >
            <span className="theme-preview light-preview" />
            Light Mode
          </button>

          <button
            className={`theme-option ${settings.theme === "dark" ? "selected" : ""}`}
            onClick={() => updateSetting("theme", "dark")}
          >
            <span className="theme-preview dark-preview" />
            Dark Mode
          </button>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-section-title">
          <Bell />
          <div>
            <h3>Notification Preferences</h3>
            <p>Choose which application notifications you want.</p>
          </div>
        </div>

        <div className="settings-toggles">
          <label className="settings-toggle-row">
            <span>
              <strong>Email Notifications</strong>
              <small>Receive email workflow notifications.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) => updateSetting("emailNotifications", e.target.checked)}
            />
          </label>

          <label className="settings-toggle-row">
            <span>
              <strong>New Ticket Notifications</strong>
              <small>Notify when a new support ticket is created.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.ticketNotifications}
              onChange={(e) => updateSetting("ticketNotifications", e.target.checked)}
            />
          </label>

          <label className="settings-toggle-row">
            <span>
              <strong>Status Update Notifications</strong>
              <small>Notify when ticket status changes.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.statusNotifications}
              onChange={(e) => updateSetting("statusNotifications", e.target.checked)}
            />
          </label>
        </div>
      </div>

      <div className="settings-save-row">
        {saved && (
          <span className="settings-saved">
            <CheckCircle size={17} /> Settings saved
          </span>
        )}

        <button className="settings-save-button" onClick={saveSettings}>
          <Save size={17} /> Save Settings
        </button>
      </div>
    </div>
  );
}

export default Settings;
