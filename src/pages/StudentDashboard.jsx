import React, { useEffect, useState } from "react";
import { getStudentApps, getRecommendedJobs } from "../services/api";
import { useNavigate, Link } from "react-router-dom";
import { ConfigProvider, Progress } from "antd";
import { 
  Briefcase, TrendingUp, CheckCircle, Clock, Zap, Star,
  Award, FileText, Upload, ChevronRight, ShieldCheck, Target, MapPin
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import styles from "./StudentDashboard.module.css";

// --- MOCK DATA FOR PREMIUM WIDGETS ---
const activityData = [
  { name: 'Mon', applications: 1, hours: 2 },
  { name: 'Tue', applications: 3, hours: 3.5 },
  { name: 'Wed', applications: 0, hours: 4 },
  { name: 'Thu', applications: 2, hours: 1 },
  { name: 'Fri', applications: 4, hours: 5 },
  { name: 'Sat', applications: 0, hours: 0 },
  { name: 'Sun', applications: 1, hours: 0 }
];

const mockRecommendations = [
  { id: 1, title: 'Frontend Dev Intern', company: 'TechNova', match: 94, type: 'Remote' },
  { id: 2, title: 'UX Design Assistant', company: 'CreativeCapsule', match: 88, type: 'On-site' },
  { id: 3, title: 'Data Analyst Co-op', company: 'DataFlow', match: 82, type: 'Hybrid' }
];

const skills = [
  { name: 'React.js', level: 85, color: '#3b82f6' },
  { name: 'UI/UX Design', level: 65, color: '#10b981' },
  { name: 'Python', level: 75, color: '#f59e0b' },
  { name: 'Data Structures', level: 45, color: '#8b5cf6' }
];

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [userState, setUserState] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const user = userState;
  const [apps, setApps] = useState([]);
  const [avatar, setAvatar] = useState(user?.avatar || null);

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        const updatedUser = { ...user, avatar: base64String };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setAvatar(base64String);
        setUserState(updatedUser);
      };
      reader.readAsDataURL(file);
    }
  };

  const load = async () => {
    if (!user) return;
    try {
      const appsData = await getStudentApps(user.id);
      setApps(appsData || []);
    } catch(e) { console.error("Failed to load apps", e); }
  };

  useEffect(() => {
    if (!user) navigate("/login");
    load();
  }, [user, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  const themeConfig = {
    token: { colorPrimary: '#2563eb', fontFamily: "'Inter', sans-serif" }
  };

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.dashboardContainer}>
        
        {/* HEADER / WELCOME ROW */}
        <div className={styles.welcomeBanner}>
          <div className={styles.welcomeInfo}>
            <div className={styles.avatarLarge} onClick={() => document.getElementById('avatarUpload').click()}>
               {avatar ? <img src={avatar} alt="Avatar" className={styles.avatarImg} /> : (user?.name?.charAt(0) || "U")}
               <div className={styles.avatarOverlay}><Upload size={20}/></div>
            </div>
            <input type="file" id="avatarUpload" style={{display: 'none'}} accept="image/*" onChange={handleAvatarUpload} />
            
            <div className={styles.welcomeText}>
              <h1 className={styles.greeting}>
                Welcome back, {user?.name?.split(' ')[0]}! <span className={styles.wave}>👋</span>
              </h1>
              <div className={styles.badges}>
                 <span className={styles.badgePremium}><ShieldCheck size={14}/> Verified Student</span>
                 <span className={styles.badgeStandard}><Target size={14}/> Actively Looking</span>
              </div>
            </div>
          </div>
          
          <div className={styles.profileMeter}>
             <div className={styles.meterText}>Profile Completion</div>
             <Progress percent={75} strokeColor={{ '0%': '#3b82f6', '100%': '#10b981' }} strokeWidth={8} trailColor="rgba(255,255,255,0.2)"/>
             <Link to="/resume-builder" className={styles.meterLink}>Complete profile <ChevronRight size={14}/></Link>
          </div>
        </div>

        {/* STATS ROW */}
        <div className={styles.statsGrid}>
           <div className={styles.statCard}>
             <div className={styles.statIcon} style={{background: 'rgba(59,130,246,0.1)', color: '#3b82f6'}}><Briefcase size={24}/></div>
             <div className={styles.statContent}>
               <span className={styles.statLabel}>Total Applications</span>
               <strong className={styles.statValue}>{apps.length}</strong>
             </div>
           </div>
           <div className={styles.statCard}>
             <div className={styles.statIcon} style={{background: 'rgba(16,185,129,0.1)', color: '#10b981'}}><CheckCircle size={24}/></div>
             <div className={styles.statContent}>
               <span className={styles.statLabel}>Approved Jobs</span>
               <strong className={styles.statValue}>{apps.filter(a => a.status === 'APPROVED').length}</strong>
             </div>
           </div>
           <div className={styles.statCard}>
             <div className={styles.statIcon} style={{background: 'rgba(245,158,11,0.1)', color: '#f59e0b'}}><Clock size={24}/></div>
             <div className={styles.statContent}>
               <span className={styles.statLabel}>Pending Reviews</span>
               <strong className={styles.statValue}>{apps.filter(a => a.status === 'PENDING').length}</strong>
             </div>
           </div>
           <div className={styles.statCard}>
             <div className={styles.statIcon} style={{background: 'rgba(139,92,246,0.1)', color: '#8b5cf6'}}><TrendingUp size={24}/></div>
             <div className={styles.statContent}>
               <span className={styles.statLabel}>Profile Views</span>
               <strong className={styles.statValue}>42</strong>
             </div>
           </div>
        </div>

        {/* MAIN TWO-COLUMN GRID */}
        <div className={styles.mainGrid}>
          
          {/* LEFT COLUMN */}
          <div className={styles.leftCol}>
            
            {/* AI Recommendations */}
            <div className={styles.glassCard}>
              <div className={styles.cardHeaderFlex}>
                 <h3 className={styles.cardTitle}><Zap size={18} color="#f59e0b" /> AI Recommended Jobs</h3>
                 <Link to="/jobs" className={styles.viewAllBtn}>View All</Link>
              </div>
              <div className={styles.horizontalScroll}>
                 {mockRecommendations.map(job => (
                   <div key={job.id} className={styles.jobMiniCard}>
                      <div className={styles.jobMatch}>
                         <Progress type="circle" percent={job.match} width={40} strokeColor="#10b981" />
                         <span className={styles.matchLabel}>Match</span>
                      </div>
                      <div className={styles.jobInfo}>
                        <h4>{job.title}</h4>
                        <span>{job.company} • <MapPin size={12} style={{display:'inline', marginBottom:'-2px'}}/> {job.type}</span>
                      </div>
                      <button className={styles.quickApplyBtn}>1-Click Apply</button>
                   </div>
                 ))}
              </div>
            </div>

            {/* Activity Chart */}
            <div className={styles.glassCard}>
              <h3 className={styles.cardTitle}>Activity Overview</h3>
              <div style={{ width: '100%', height: 250, marginTop: '20px' }}>
                <ResponsiveContainer>
                  <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Area type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className={styles.rightCol}>
            
            {/* Skill Progress */}
            <div className={styles.glassCard}>
              <div className={styles.cardHeaderFlex}>
                <h3 className={styles.cardTitle}>Skill Tracker</h3>
                <Link to="/assessments" className={styles.viewAllBtn}>Assess</Link>
              </div>
              <div className={styles.skillList}>
                {skills.map((skill, i) => (
                  <div key={i} className={styles.skillItem}>
                    <div className={styles.skillMeta}>
                      <span className={styles.skillName}>{skill.name}</span>
                      <span className={styles.skillLevel}>{skill.level}%</span>
                    </div>
                    <Progress percent={skill.level} showInfo={false} strokeColor={skill.color} size="small" />
                  </div>
                ))}
              </div>
            </div>

            {/* Gamification Badges */}
            <div className={styles.glassCard}>
              <h3 className={styles.cardTitle}>Achievements</h3>
              <div className={styles.badgeGrid}>
                <div className={styles.achievementBadge}>
                  <div className={styles.badgeIcon} style={{background: '#fef3c7', color: '#d97706'}}><Star size={24}/></div>
                  <span>Rising Star</span>
                </div>
                <div className={styles.achievementBadge}>
                  <div className={styles.badgeIcon} style={{background: '#dbeafe', color: '#2563eb'}}><FileText size={24}/></div>
                  <span>Resume Pro</span>
                </div>
                <div className={styles.achievementBadge}>
                  <div className={styles.badgeIcon} style={{background: '#d1fae5', color: '#059669'}}><Award size={24}/></div>
                  <span>Certified</span>
                </div>
              </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className={styles.glassCard}>
               <h3 className={styles.cardTitle}>Upcoming Events</h3>
               <div className={styles.timeline}>
                 <div className={styles.timelineItem}>
                   <div className={styles.timelineDot}></div>
                   <div className={styles.timelineContent}>
                     <strong>Interview at TechNova</strong>
                     <span>Tomorrow, 10:00 AM</span>
                   </div>
                 </div>
                 <div className={styles.timelineItem}>
                   <div className={styles.timelineDot} style={{borderColor: '#f59e0b'}}></div>
                   <div className={styles.timelineContent}>
                     <strong>Resume Review Deadline</strong>
                     <span>Friday, 5:00 PM</span>
                   </div>
                 </div>
               </div>
            </div>

          </div>
        </div>
      </div>
    </ConfigProvider>
  );
}