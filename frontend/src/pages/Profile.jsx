
import { useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  Building2,
  Save,
  Pencil,
  CircleUserRound,
} from "lucide-react";

const defaultProfile = {
  name: "Admin",
  email: "admin@example.com",
  role: "System Administrator",
  department: "Operations",
  organization: "GreenGrid AI",
};

export default function Profile() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("greengrid-profile");
      return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });

  const [editing, setEditing] = useState(false);

  const updateField = (key, value) => {
    setProfile((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const saveProfile = (event) => {
    event.preventDefault();

    if (!profile.name.trim() || !profile.email.trim()) {
      alert("Please enter your name and email.");
      return;
    }

    localStorage.setItem("greengrid-profile", JSON.stringify(profile));
    setEditing(false);
    alert("Profile saved successfully!");
  };

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your GreenGrid AI administrator information.</p>
        </div>

        {!editing && (
          <button
            className="profile-edit-btn"
            onClick={() => setEditing(true)}
          >
            <Pencil size={17} /> Edit Profile
          </button>
        )}
      </div>

      <section className="profile-card">
        <div className="profile-banner">
          <div className="profile-avatar">
            <CircleUserRound size={55} />
          </div>
          <div>
            <h2>{profile.name}</h2>
            <p>{profile.role}</p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="profile-form">
          <h3>Personal Information</h3>

          <div className="profile-grid">
            <label>
              <span><User size={16} /> Full Name</span>
              <input
                value={profile.name}
                disabled={!editing}
                onChange={(e) => updateField("name", e.target.value)}
                required
              />
            </label>

            <label>
              <span><Mail size={16} /> Email Address</span>
              <input
                type="email"
                value={profile.email}
                disabled={!editing}
                onChange={(e) => updateField("email", e.target.value)}
                required
              />
            </label>

            <label>
              <span><ShieldCheck size={16} /> Role</span>
              <input value={profile.role} disabled />
            </label>

            <label>
              <span><Building2 size={16} /> Department</span>
              <input
                value={profile.department}
                disabled={!editing}
                onChange={(e) => updateField("department", e.target.value)}
              />
            </label>

            <label>
              <span><Building2 size={16} /> Organization</span>
              <input
                value={profile.organization}
                disabled={!editing}
                onChange={(e) => updateField("organization", e.target.value)}
              />
            </label>
          </div>

          {editing && (
            <div className="profile-form-actions">
              <button
                type="button"
                className="profile-cancel-btn"
                onClick={() => {
                  const saved = localStorage.getItem("greengrid-profile");
                  setProfile(saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile);
                  setEditing(false);
                }}
              >
                Cancel
              </button>

              <button type="submit" className="profile-save-btn">
                <Save size={17} /> Save Profile
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
