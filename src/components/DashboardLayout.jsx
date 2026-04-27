import React from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { 
  LayoutDashboard, Briefcase, Clock, Settings, LogOut, User, Menu,
  Bookmark, GraduationCap, FileText, CheckSquare, Award, BookOpen, 
  Calendar, MessageSquare, Bell, FolderKanban, Trophy, Users, Crown, HelpCircle,
  Check, CheckCheck, Circle, X, Trash2, Filter
} from "lucide-react";
import styles from "./DashboardLayout.module.css";

// ── NOTIFICATION DATA ──
const NOTIFICATIONS = [
  { id: 1, type: "job", title: "New job match: Frontend Intern at Google", time: "2 min ago", read: false, priority: "high" },
  { id: 2, type: "application", title: "Your application to Figma was viewed", time: "1 hour ago", read: false, priority: "normal" },
  { id: 3, type: "interview", title: "Interview reminder: TechNova tomorrow at 10 AM", time: "3 hours ago", read: false, priority: "high" },
  { id: 4, type: "certificate", title: "Certificate ready: JavaScript Fundamentals", time: "Yesterday", read: true, priority: "normal" },
  { id: 5, type: "referral", title: "Ravi Kumar signed up using your referral!", time: "2 days ago", read: true, priority: "normal" },
  { id: 6, type: "system", title: "SkillBridge v2.0 is here! Check out new features.", time: "3 days ago", read: true, priority: "low" },
];

// ── QUICK MESSAGES DATA ──
const QUICK_CHATS = [
  { id: 1, name: "Sarah Chen", role: "Recruiter · Google", avatar: "SC", online: true, unread: 2, lastMsg: "We'd love to schedule an interview!", time: "2m" },
  { id: 2, name: "Prof. James Park", role: "Mentor", avatar: "JP", online: true, unread: 0, lastMsg: "Great work on your portfolio!", time: "1h" },
  { id: 3, name: "Maria Gonzalez", role: "Admin", avatar: "MG", online: false, unread: 1, lastMsg: "Your hours have been approved.", time: "3h" },
];

const typeIcons = { job: "💼", application: "📄", interview: "📅", certificate: "🏆", referral: "🎁", system: "⚙️" };

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = React.useState(JSON.parse(localStorage.getItem("user") || "null"));
  const [showNotifs, setShowNotifs] = React.useState(false);
  const [showQuickChat, setShowQuickChat] = React.useState(false);
  const [notifs, setNotifs] = React.useState(NOTIFICATIONS);

  React.useEffect(() => {
    const handleStorageChange = () => {
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
    };
    const interval = setInterval(handleStorageChange, 2000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdowns when clicking outside
  React.useEffect(() => {
    const handleClick = (e) => {
      if (!e.target.closest(`.${styles.dropdownWrapper}`)) {
        setShowNotifs(false);
        setShowQuickChat(false);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  if (!user) return null;

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  const markRead = (id) => setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const deleteNotif = (id) => setNotifs(prev => prev.filter(n => n.id !== id));
  const unreadCount = notifs.filter(n => !n.read).length;
  const quickUnread = QUICK_CHATS.reduce((a, c) => a + c.unread, 0);

  const isStudent = user.role === "student";

  const studentLinks = [
    { category: "Core", items: [
      { path: "/student", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
      { path: "/portfolio", label: "Profile & Portfolio", icon: <User size={18} /> },
    ]},
    { category: "Career", items: [
      { path: "/jobs", label: "Browse Jobs", icon: <Briefcase size={18} /> },
      { path: "/saved-jobs", label: "Saved Jobs", icon: <Bookmark size={18} /> },
      { path: "/internships", label: "Internships", icon: <GraduationCap size={18} /> },
      { path: "/hours", label: "Log Hours", icon: <Clock size={18} /> },
    ]},
    { category: "Preparation", items: [
      { path: "/resume-builder", label: "Resume Builder", icon: <FileText size={18} /> },
      { path: "/assessments", label: "Skill Assessments", icon: <CheckSquare size={18} /> },
      { path: "/interviews", label: "Interviews", icon: <Calendar size={18} /> },
    ]},
    { category: "Network", items: [
      { path: "/messages", label: "Messages", icon: <MessageSquare size={18} /> },
      { path: "/leaderboard", label: "Leaderboard", icon: <Trophy size={18} /> },
      { path: "/referrals", label: "Referrals", icon: <Users size={18} /> },
    ]},
  ];

  const adminLinks = [
    { category: "Operations", items: [
      { path: "/admin", label: "Overview", icon: <LayoutDashboard size={18} /> },
      { path: "/admin/students", label: "Student Management", icon: <Users size={18} /> },
      { path: "/admin/jobs", label: "Manage Jobs", icon: <Briefcase size={18} /> },
      { path: "/admin/applications", label: "Applications", icon: <FolderKanban size={18} /> },
      { path: "/admin/hours", label: "Log Hours", icon: <Clock size={18} /> },
    ]},
    { category: "Finance & Growth", items: [
      { path: "/admin/payments", label: "Payments", icon: <Crown size={18} /> },
      { path: "/admin/referrals", label: "Referrals", icon: <Users size={18} /> },
      { path: "/admin/notifications", label: "Notifications", icon: <Bell size={18} /> },
    ]},
    { category: "System", items: [
      { path: "/admin/support", label: "Support Tickets", icon: <HelpCircle size={18} /> },
      { path: "/admin/settings", label: "System Settings", icon: <Settings size={18} /> },
    ]},
  ];

  let pageTitle = "Dashboard";
  if (isStudent) {
    studentLinks.forEach(group => {
      const match = group.items.find(l => l.path === location.pathname);
      if (match) pageTitle = match.label;
    });
  } else {
    adminLinks.forEach(group => {
      const match = group.items.find(l => l.path === location.pathname);
      if (match) pageTitle = match.label;
    });
  }

  return (
    <div className={styles.layoutContainer}>
      {/* SIDEBAR */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.brandTitle}>SkillBridge{!isStudent && " Admin"}</div>
        </div>

        <nav className={styles.navMenu}>
          {isStudent ? (
            studentLinks.map(group => (
              <div key={group.category} className={styles.navGroup}>
                <div className={styles.navGroupTitle}>{group.category}</div>
                {group.items.map(link => (
                  <Link key={link.path} to={link.path} className={`${styles.navItem} ${location.pathname === link.path ? styles.active : ""}`}>
                    <span className={styles.icon}>{link.icon}</span>{link.label}
                  </Link>
                ))}
              </div>
            ))
          ) : (
            adminLinks.map(group => (
              <div key={group.category} className={styles.navGroup}>
                <div className={styles.navGroupTitle}>{group.category}</div>
                {group.items.map(link => (
                  <Link key={link.path} to={link.path} className={`${styles.navItem} ${location.pathname === link.path ? styles.active : ""}`}>
                    <span className={styles.icon}>{link.icon}</span>{link.label}
                  </Link>
                ))}
              </div>
            ))
          )}
        </nav>

        <div className={styles.sidebarFooter}>
          {isStudent && (
             <Link to="/premium" className={styles.premiumBtn}>
               <Crown size={16} /> Upgrade to Premium
             </Link>
          )}
          <div style={{display: 'flex', gap: '8px', padding: '0 16px', marginTop: '16px'}}>
            <Link to="/help" className={`${styles.navItem} ${styles.navItemSmall}`} style={{flex: 1, margin: 0, justifyContent: 'center'}}>
              <HelpCircle size={16} />
            </Link>
            <Link to="/settings" className={`${styles.navItem} ${styles.navItemSmall}`} style={{flex: 1, margin: 0, justifyContent: 'center'}}>
              <Settings size={16} />
            </Link>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className={styles.mainArea}>
        {/* TOP HEADER */}
        <header className={styles.topHeader}>
          <div className={styles.headerLeft}>
            <h1 className={styles.pageTitle}>{pageTitle}</h1>
          </div>
          <div className={styles.headerRight}>

            {/* ── NOTIFICATIONS DROPDOWN ── */}
            <div className={styles.dropdownWrapper}>
              <button className={styles.headerIconBtn} onClick={(e) => { e.stopPropagation(); setShowNotifs(!showNotifs); setShowQuickChat(false); }}>
                <Bell size={20} />
                {unreadCount > 0 && <span className={styles.badgeCount}>{unreadCount}</span>}
              </button>
              {showNotifs && (
                <div className={styles.dropdownPanel}>
                  <div className={styles.dropdownHeader}>
                    <h3>Notifications</h3>
                    <button className={styles.dropdownAction} onClick={markAllRead}>Mark all read</button>
                  </div>
                  <div className={styles.dropdownScroll}>
                    {notifs.map(n => (
                      <div key={n.id} className={`${styles.notifItem} ${!n.read ? styles.notifUnread : ""}`} onClick={() => markRead(n.id)}>
                        <span className={styles.notifIcon}>{typeIcons[n.type]}</span>
                        <div className={styles.notifBody}>
                          <span className={styles.notifText}>{n.title}</span>
                          <span className={styles.notifTime}>{n.time}</span>
                        </div>
                        {n.priority === "high" && <span className={styles.notifPriority}>!</span>}
                        <button className={styles.notifDelete} onClick={(e) => { e.stopPropagation(); deleteNotif(n.id); }}><X size={14}/></button>
                      </div>
                    ))}
                    {notifs.length === 0 && <div className={styles.dropdownEmpty}>No notifications</div>}
                  </div>
                  <Link to="/notifications" className={styles.dropdownFooter} onClick={() => setShowNotifs(false)}>View All Notifications</Link>
                </div>
              )}
            </div>

            {/* ── QUICK MESSAGES DROPDOWN ── */}
            <div className={styles.dropdownWrapper}>
              <button className={styles.headerIconBtn} onClick={(e) => { e.stopPropagation(); setShowQuickChat(!showQuickChat); setShowNotifs(false); }}>
                <MessageSquare size={20} />
                {quickUnread > 0 && <span className={styles.badgeCount}>{quickUnread}</span>}
              </button>
              {showQuickChat && (
                <div className={styles.dropdownPanel}>
                  <div className={styles.dropdownHeader}>
                    <h3>Messages</h3>
                  </div>
                  <div className={styles.dropdownScroll}>
                    {QUICK_CHATS.map(c => (
                      <Link key={c.id} to="/messages" className={styles.chatItem} onClick={() => setShowQuickChat(false)}>
                        <div className={styles.chatAvatar}>
                          {c.avatar}
                          {c.online && <span className={styles.chatOnline}></span>}
                        </div>
                        <div className={styles.chatBody}>
                          <div className={styles.chatNameRow}>
                            <span className={styles.chatName}>{c.name}</span>
                            <span className={styles.chatTime}>{c.time}</span>
                          </div>
                          <span className={styles.chatRole}>{c.role}</span>
                          <span className={styles.chatPreview}>{c.lastMsg}</span>
                        </div>
                        {c.unread > 0 && <span className={styles.chatUnread}>{c.unread}</span>}
                      </Link>
                    ))}
                  </div>
                  <Link to="/messages" className={styles.dropdownFooter} onClick={() => setShowQuickChat(false)}>Open Messages</Link>
                </div>
              )}
            </div>

            <div className={styles.userInfo}>
              <span className={styles.userName}>{user.name}</span>
              <div className={styles.userAvatar}>
                 {user.avatar ? <img src={user.avatar} alt="Avatar" style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} /> : (user.name?.charAt(0).toUpperCase() || "U")}
              </div>
            </div>
            <button onClick={handleLogout} className={styles.logoutBtn} title="Logout">
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className={styles.contentScroll}>
          <div className={styles.contentWrapper}>
             <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
