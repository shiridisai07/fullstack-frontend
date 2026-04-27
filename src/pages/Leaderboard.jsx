import React, { useState } from "react";
import { ConfigProvider, Tabs, Tag, Progress, Tooltip } from "antd";
import { Trophy, Medal, Flame, Star, TrendingUp, Award, Target, ChevronUp, ChevronDown, Minus } from "lucide-react";
import styles from "./Leaderboard.module.css";

const students = [
  { rank: 1, name: "Aarav Patel", avatar: "AP", points: 4820, skills: 92, apps: 34, certs: 8, streak: 21, change: "up", badge: "gold" },
  { rank: 2, name: "Emma Williams", avatar: "EW", points: 4560, skills: 88, apps: 28, certs: 7, streak: 14, change: "up", badge: "silver" },
  { rank: 3, name: "Liam Chen", avatar: "LC", points: 4310, skills: 85, apps: 31, certs: 6, streak: 10, change: "down", badge: "bronze" },
  { rank: 4, name: "Sophia Kumar", avatar: "SK", points: 3980, skills: 80, apps: 22, certs: 5, streak: 7, change: "same", badge: null },
  { rank: 5, name: "Noah Garcia", avatar: "NG", points: 3750, skills: 78, apps: 19, certs: 4, streak: 12, change: "up", badge: null },
  { rank: 6, name: "Olivia Brown", avatar: "OB", points: 3620, skills: 75, apps: 25, certs: 3, streak: 5, change: "down", badge: null },
  { rank: 7, name: "James Park", avatar: "JP", points: 3490, skills: 72, apps: 18, certs: 4, streak: 3, change: "same", badge: null },
  { rank: 8, name: "Isabella Singh", avatar: "IS", points: 3210, skills: 70, apps: 15, certs: 3, streak: 9, change: "up", badge: null },
];

const badgeColors = { gold: "#f59e0b", silver: "#94a3b8", bronze: "#d97706" };
const badgeLabels = { gold: "🥇", silver: "🥈", bronze: "🥉" };

const rewardMilestones = [
  { points: 3000, label: "Explorer Badge", unlocked: true },
  { points: 4000, label: "Achiever Badge", unlocked: true },
  { points: 5000, label: "Premium Trial (7 days)", unlocked: false },
  { points: 7500, label: "SkillBridge Hoodie", unlocked: false },
];

export default function Leaderboard() {
  const [tab, setTab] = useState("weekly");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const myRank = 5;

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.container}>

        {/* HERO */}
        <div className={styles.heroBar}>
          <div className={styles.heroLeft}>
            <h1 className={styles.pageTitle}><Trophy size={28}/> Leaderboard</h1>
            <p className={styles.pageSubtitle}>Compete, earn badges, and unlock exclusive rewards.</p>
          </div>
          <div className={styles.myRankCard}>
            <span className={styles.myRankLabel}>Your Rank</span>
            <span className={styles.myRankNum}>#{myRank}</span>
            <span className={styles.myRankPts}>3,750 pts</span>
          </div>
        </div>

        {/* TABS */}
        <Tabs
          activeKey={tab}
          onChange={setTab}
          items={[
            { key: "weekly", label: "This Week" },
            { key: "monthly", label: "This Month" },
            { key: "alltime", label: "All Time" },
          ]}
          className={styles.tabs}
        />

        <div className={styles.mainGrid}>
          {/* TABLE */}
          <div className={styles.tableSection}>
            {/* TOP 3 PODIUM */}
            <div className={styles.podium}>
              {students.slice(0, 3).map((s, i) => (
                <div key={s.rank} className={`${styles.podiumCard} ${i === 0 ? styles.podiumFirst : ""}`}>
                  <div className={styles.podiumAvatar} style={{ borderColor: badgeColors[s.badge] || "#e2e8f0" }}>{s.avatar}</div>
                  <span className={styles.podiumMedal}>{badgeLabels[s.badge]}</span>
                  <h4 className={styles.podiumName}>{s.name}</h4>
                  <span className={styles.podiumPts}>{s.points.toLocaleString()} pts</span>
                  <div className={styles.podiumStats}>
                    <Tooltip title="Skill Score"><span><Star size={12}/> {s.skills}</span></Tooltip>
                    <Tooltip title="Streak"><span><Flame size={12}/> {s.streak}d</span></Tooltip>
                  </div>
                </div>
              ))}
            </div>

            {/* REST OF TABLE */}
            <div className={styles.rankTable}>
              <div className={styles.tableHeader}>
                <span>Rank</span><span>Student</span><span>Points</span><span>Skills</span><span>Apps</span><span>Certs</span><span>Streak</span><span>Trend</span>
              </div>
              {students.slice(3).map(s => (
                <div key={s.rank} className={`${styles.tableRow} ${s.rank === myRank ? styles.myRow : ""}`}>
                  <span className={styles.rankNum}>#{s.rank}</span>
                  <div className={styles.studentCell}>
                    <div className={styles.tableAvatar}>{s.avatar}</div>
                    <span>{s.name}</span>
                  </div>
                  <span className={styles.pointsCell}>{s.points.toLocaleString()}</span>
                  <span>{s.skills}</span>
                  <span>{s.apps}</span>
                  <span>{s.certs}</span>
                  <span className={styles.streakCell}><Flame size={14} color="#f59e0b"/> {s.streak}d</span>
                  <span>
                    {s.change === "up" && <ChevronUp size={16} color="#10b981"/>}
                    {s.change === "down" && <ChevronDown size={16} color="#ef4444"/>}
                    {s.change === "same" && <Minus size={16} color="#94a3b8"/>}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* SIDEBAR: Rewards */}
          <div className={styles.rewardsPanel}>
            <div className={styles.glassCard}>
              <h3 className={styles.rewardTitle}><Target size={20}/> Reward Milestones</h3>
              <div className={styles.milestoneList}>
                {rewardMilestones.map((m, i) => (
                  <div key={i} className={`${styles.milestone} ${m.unlocked ? styles.milestoneUnlocked : ""}`}>
                    <div className={styles.milestoneIcon}>{m.unlocked ? <Award size={18} color="#10b981"/> : <Award size={18} color="#cbd5e1"/>}</div>
                    <div className={styles.milestoneInfo}>
                      <span className={styles.milestoneName}>{m.label}</span>
                      <span className={styles.milestoneReq}>{m.points.toLocaleString()} points</span>
                    </div>
                    {m.unlocked && <Tag color="success" style={{ margin: 0 }}>Unlocked</Tag>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
}
