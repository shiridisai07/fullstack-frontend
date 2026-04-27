import React, { useState } from "react";
import { ConfigProvider, Input, Button, Switch, Select, Modal, Divider, message } from "antd";
import { Settings as SettingsIcon, User, Lock, Bell, Eye, Palette, Globe, Link2, Shield, Download, Trash2, Smartphone, LogOut, Moon, Sun, ChevronRight } from "lucide-react";
import { deleteAccount, updateProfile } from "../services/api";
import { useNavigate } from "react-router-dom";
import styles from "./Settings.module.css";

const { Option } = Select;

export default function SettingsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const [messageApi, contextHolder] = message.useMessage();
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [settings, setSettings] = useState({
    name: user?.name || "Student",
    email: user?.email || "student@email.com",
    phone: user?.phone || "+1 (555) 000-0000",
    emailNotifs: true,
    pushNotifs: true,
    jobAlerts: true,
    marketingEmails: false,
    profilePublic: true,
    resumeVisible: true,
    showActivity: true,
    language: "en",
    twoFactor: false,
  });

  const update = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    try {
      if (user) {
        const updated = { ...user, name: settings.name, email: settings.email, phone: settings.phone };
        localStorage.setItem("user", JSON.stringify(updated));
        setUser(updated);
      }
      messageApi.success("Settings saved successfully!");
    } catch { messageApi.error("Failed to save settings"); }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      await deleteAccount(user.id);
      localStorage.removeItem("user");
      messageApi.success("Account deleted.");
      setTimeout(() => navigate("/login"), 500);
    } catch (e) {
      messageApi.error(e.message || "Failed to delete account");
    } finally { setDeleting(false); setShowDelete(false); }
  };

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  const sections = [
    {
      title: "Profile", icon: <User size={20}/>, items: [
        { label: "Full Name", render: <Input value={settings.name} onChange={e => update("name", e.target.value)} /> },
        { label: "Email Address", render: <Input value={settings.email} onChange={e => update("email", e.target.value)} /> },
        { label: "Phone Number", render: <Input value={settings.phone} onChange={e => update("phone", e.target.value)} /> },
      ]
    },
    {
      title: "Security", icon: <Lock size={20}/>, items: [
        { label: "Change Password", render: <Button icon={<Lock size={16}/>}>Update Password</Button> },
        { label: "Two-Factor Authentication", render: <Switch checked={settings.twoFactor} onChange={v => update("twoFactor", v)} />, desc: "Add an extra layer of security with OTP verification." },
        { label: "Active Sessions", render: <Button icon={<Smartphone size={16}/>}>Manage Devices</Button> },
      ]
    },
    {
      title: "Notifications", icon: <Bell size={20}/>, items: [
        { label: "Email Notifications", render: <Switch checked={settings.emailNotifs} onChange={v => update("emailNotifs", v)} /> },
        { label: "Push Notifications", render: <Switch checked={settings.pushNotifs} onChange={v => update("pushNotifs", v)} /> },
        { label: "Job Alert Emails", render: <Switch checked={settings.jobAlerts} onChange={v => update("jobAlerts", v)} /> },
        { label: "Marketing Emails", render: <Switch checked={settings.marketingEmails} onChange={v => update("marketingEmails", v)} /> },
      ]
    },
    {
      title: "Privacy", icon: <Eye size={20}/>, items: [
        { label: "Public Profile", render: <Switch checked={settings.profilePublic} onChange={v => update("profilePublic", v)} />, desc: "Allow recruiters and other students to view your profile." },
        { label: "Resume Visibility", render: <Switch checked={settings.resumeVisible} onChange={v => update("resumeVisible", v)} />, desc: "Make your resume searchable by employers." },
        { label: "Show Activity Status", render: <Switch checked={settings.showActivity} onChange={v => update("showActivity", v)} /> },
      ]
    },
    {
      title: "Preferences", icon: <Palette size={20}/>, items: [
        { label: "Language", render: <Select value={settings.language} onChange={v => update("language", v)} style={{ width: 200 }}><Option value="en">English</Option><Option value="es">Spanish</Option><Option value="fr">French</Option><Option value="hi">Hindi</Option></Select> },
        { label: "Connected Accounts", render: <Button icon={<Link2 size={16}/>}>Manage Connections</Button> },
      ]
    },
    {
      title: "Data & Account", icon: <Shield size={20}/>, items: [
        { label: "Export My Data", render: <Button icon={<Download size={16}/>}>Download Data</Button>, desc: "Get a copy of all your SkillBridge data." },
        { label: "Delete Account", render: <Button danger icon={<Trash2 size={16}/>} onClick={() => setShowDelete(true)}>Delete Account</Button>, desc: "Permanently delete your account and all data." },
      ]
    },
  ];

  return (
    <ConfigProvider theme={themeConfig}>
      {contextHolder}
      <div className={styles.container}>
        <div className={styles.topBar}>
          <h1 className={styles.pageTitle}><SettingsIcon size={26}/> Settings</h1>
          <Button type="primary" onClick={handleSave}>Save Changes</Button>
        </div>

        <div className={styles.sectionsGrid}>
          {sections.map((sec, si) => (
            <div key={si} className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionIcon}>{sec.icon}</span>
                <h3 className={styles.sectionTitle}>{sec.title}</h3>
              </div>
              <div className={styles.settingsList}>
                {sec.items.map((item, ii) => (
                  <div key={ii} className={styles.settingRow}>
                    <div className={styles.settingLabel}>
                      <span className={styles.labelText}>{item.label}</span>
                      {item.desc && <span className={styles.labelDesc}>{item.desc}</span>}
                    </div>
                    <div className={styles.settingControl}>{item.render}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* DELETE MODAL */}
        <Modal
          open={showDelete}
          onCancel={() => setShowDelete(false)}
          title="Delete Account"
          okText="Yes, Delete My Account"
          okButtonProps={{ danger: true, loading: deleting }}
          onOk={handleDeleteAccount}
        >
          <div className={styles.deleteModal}>
            <Trash2 size={48} color="#ef4444"/>
            <p><strong>This action is permanent.</strong></p>
            <p>All your data, applications, certificates, and profile information will be permanently deleted and cannot be recovered.</p>
          </div>
        </Modal>
      </div>
    </ConfigProvider>
  );
}
