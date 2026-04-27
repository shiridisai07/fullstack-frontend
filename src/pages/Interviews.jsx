import React, { useState } from "react";
import { ConfigProvider, Button, Modal, Tag, Badge } from "antd";
import { Calendar, Video, Clock, CheckCircle, XCircle, MessageSquare, Plus } from "lucide-react";
import styles from "./Interviews.module.css";

const interviews = [
  { id: 1, role: "Frontend Intern", company: "Google", date: "Tomorrow", time: "10:00 AM IST", type: "Video Call", status: "Confirmed", meetingLink: "#", interviewer: "Sarah Chen" },
  { id: 2, role: "UX Design Intern", company: "Figma", date: "Apr 30", time: "3:00 PM IST", type: "Phone Screen", status: "Scheduled", meetingLink: "#", interviewer: "James Park" },
  { id: 3, role: "Data Analyst", company: "Spotify", date: "Apr 25", time: "11:00 AM IST", type: "Technical Round", status: "Completed", meetingLink: null, interviewer: "Mia Torres", feedback: "Great analytical skills. Team fit interview pending." },
  { id: 4, role: "Backend Engineer", company: "Meta", date: "Apr 20", time: "2:00 PM IST", type: "System Design", status: "Rejected", meetingLink: null, interviewer: "Alex Singh", feedback: "Keep practicing system design fundamentals." },
];

const statusColors = { Confirmed: "green", Scheduled: "blue", Completed: "purple", Rejected: "red" };

export default function Interviews() {
  const [showSchedule, setShowSchedule] = useState(false);

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}><Calendar size={26}/> Interview Manager</h1>
            <p className={styles.pageSubtitle}>Track your schedules, prepare, and review feedback.</p>
          </div>
          <Button type="primary" icon={<Plus size={16}/>} onClick={() => setShowSchedule(true)}>Schedule Mock Interview</Button>
        </div>

        {/* Status Stats */}
        <div className={styles.statsRow}>
          {[
            { label: "Upcoming", count: interviews.filter(i => ["Confirmed","Scheduled"].includes(i.status)).length, color: "#3b82f6" },
            { label: "Completed", count: interviews.filter(i => i.status === "Completed").length, color: "#8b5cf6" },
            { label: "Rejected", count: interviews.filter(i => i.status === "Rejected").length, color: "#ef4444" },
          ].map(s => (
            <div key={s.label} className={styles.statCard}>
              <span className={styles.statNum} style={{ color: s.color }}>{s.count}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Interview Timeline */}
        <div className={styles.timeline}>
          {interviews.map(iv => (
            <div key={iv.id} className={styles.interviewCard}>
              <div className={styles.cardLeft}>
                <div className={styles.dateBlock}>
                  <span className={styles.dateStr}>{iv.date}</span>
                  <span className={styles.timeStr}>{iv.time}</span>
                </div>
              </div>
              <div className={styles.cardCenter}>
                <div className={styles.connector}></div>
              </div>
              <div className={styles.cardRight}>
                <div className={styles.cardContent}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h3 className={styles.role}>{iv.role}</h3>
                      <span className={styles.company}>{iv.company} &bull; {iv.type}</span>
                    </div>
                    <Tag color={statusColors[iv.status]}>{iv.status}</Tag>
                  </div>
                  <div className={styles.interviewer}>
                    <MessageSquare size={14}/> Interviewer: {iv.interviewer}
                  </div>
                  {iv.feedback && (
                    <div className={styles.feedbackBox}>
                      <strong>Feedback:</strong> {iv.feedback}
                    </div>
                  )}
                  <div className={styles.cardActions}>
                    {iv.meetingLink && (
                      <Button type="primary" icon={<Video size={16}/>} href={iv.meetingLink} target="_blank">Join Meeting</Button>
                    )}
                    {iv.status === "Scheduled" || iv.status === "Confirmed" ? (
                      <Button icon={<Clock size={16}/>}>Set Reminder</Button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Schedule Mock Modal */}
        <Modal
          title="Schedule a Mock Interview"
          open={showSchedule}
          onCancel={() => setShowSchedule(false)}
          onOk={() => setShowSchedule(false)}
          okText="Request Mock Interview"
        >
          <div className={styles.mockForm}>
            <p style={{ color: '#64748b' }}>Practice with our AI interviewer or request a session with a mentor. Choose your preferred type below.</p>
            <div className={styles.mockOptions}>
              <div className={styles.mockOption}>
                <Video size={32} color="#3b82f6"/>
                <strong>AI Mock Interview</strong>
                <span>Instant 30-min session with AI feedback</span>
                <Tag color="blue">Available Now</Tag>
              </div>
              <div className={styles.mockOption}>
                <MessageSquare size={32} color="#10b981"/>
                <strong>Mentor Session</strong>
                <span>Book a slot with a senior professional</span>
                <Tag color="green">Premium</Tag>
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </ConfigProvider>
  );
}
