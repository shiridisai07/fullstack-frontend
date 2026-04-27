import React, { useState, useEffect } from "react";
import { ConfigProvider, Input, Button, Collapse, Tag, message, Spin, Empty, Select } from "antd";
import { HelpCircle, Search, MessageSquare, Send, FileText, AlertTriangle, BookOpen, ChevronRight, CheckCircle, Clock } from "lucide-react";
import { createSupportTicket, getMyTickets } from "../services/api";
import styles from "./Help.module.css";

const { TextArea } = Input;
const { Panel } = Collapse;

const faqs = [
  { q: "How do I apply for a job?", a: "Navigate to Browse Jobs, find a position that matches your skills, and click 'Apply'. You can attach your resume or use the one from your profile." },
  { q: "How do I upload my resume?", a: "Go to Profile & Portfolio or Resume Builder. You can upload a PDF or build one directly using our ATS-optimized templates." },
  { q: "What is the Premium plan?", a: "Premium gives you unlimited job applications, AI-powered resume tools, priority recommendations, a verified badge, and advanced analytics." },
  { q: "How do I log my work hours?", a: "Go to Log Hours from the sidebar, select the job, enter your hours, and submit for admin approval." },
  { q: "How do I reset my password?", a: "Click 'Forgot Password' on the login page. You'll receive an OTP via email to reset your password securely." },
  { q: "Can I delete my account?", a: "Yes. Go to Settings > Account > Delete Account. This action is permanent and cannot be undone." },
];

export default function Help() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [searchTerm, setSearchTerm] = useState("");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");
  const [ticketCategory, setTicketCategory] = useState("GENERAL");
  const [submitting, setSubmitting] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();

  const loadTickets = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getMyTickets(user.id);
      setTickets(data || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadTickets(); }, []);

  const filteredFaqs = faqs.filter(f => f.q.toLowerCase().includes(searchTerm.toLowerCase()));

  const submitTicket = async () => {
    if (!ticketSubject.trim() || !ticketDesc.trim()) return messageApi.warning("Please fill in subject and description");
    setSubmitting(true);
    try {
      await createSupportTicket({
        studentId: String(user.id),
        subject: ticketSubject,
        description: ticketDesc,
        category: ticketCategory,
      });
      messageApi.success("Ticket submitted successfully! We'll respond within 24 hours.");
      setTicketSubject("");
      setTicketDesc("");
      setTicketCategory("GENERAL");
      loadTickets();
    } catch (e) {
      messageApi.error(e.message || "Failed to submit ticket");
    } finally { setSubmitting(false); }
  };

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      {contextHolder}
      <div className={styles.container}>
        {/* HERO */}
        <div className={styles.heroBar}>
          <div className={styles.heroContent}>
            <h1 className={styles.pageTitle}><HelpCircle size={28}/> Help & Support</h1>
            <p className={styles.pageSubtitle}>Find answers, submit tickets, or chat with our support team.</p>
            <Input prefix={<Search size={18} color="#94a3b8"/>} placeholder="Search for help topics..." size="large" className={styles.heroSearch} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} allowClear />
          </div>
        </div>

        {/* QUICK LINKS */}
        <div className={styles.quickLinks}>
          {[
            { icon: <BookOpen size={24}/>, label: "Knowledge Base", color: "#3b82f6" },
            { icon: <MessageSquare size={24}/>, label: "Live Chat", color: "#10b981" },
            { icon: <FileText size={24}/>, label: "Tutorials", color: "#8b5cf6" },
            { icon: <AlertTriangle size={24}/>, label: "Report Bug", color: "#ef4444" },
          ].map((l, i) => (
            <div key={i} className={styles.quickCard}>
              <div className={styles.quickIcon} style={{ background: `${l.color}15`, color: l.color }}>{l.icon}</div>
              <span>{l.label}</span>
              <ChevronRight size={16} color="#94a3b8"/>
            </div>
          ))}
        </div>

        <div className={styles.mainGrid}>
          {/* FAQ */}
          <div className={styles.faqSection}>
            <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
            <Collapse accordion bordered={false} className={styles.faqCollapse}>
              {filteredFaqs.map((f, i) => (
                <Panel header={f.q} key={i} className={styles.faqPanel}>
                  <p className={styles.faqAnswer}>{f.a}</p>
                </Panel>
              ))}
            </Collapse>
            {filteredFaqs.length === 0 && <p className={styles.noResults}>No results found. Try submitting a support ticket.</p>}
          </div>

          {/* RIGHT: Tickets + Contact */}
          <div className={styles.rightCol}>
            {/* Submit Ticket */}
            <div className={styles.glassCard}>
              <h3 className={styles.cardTitle}><Send size={18}/> Submit a Ticket</h3>
              <Input placeholder="Subject" value={ticketSubject} onChange={e => setTicketSubject(e.target.value)} style={{ marginBottom: 12 }}/>
              <Select value={ticketCategory} onChange={setTicketCategory} style={{ width: '100%', marginBottom: 12 }}
                options={['GENERAL','TECHNICAL','BILLING','JOBS','OTHER'].map(c => ({ label: c, value: c }))}
              />
              <TextArea placeholder="Describe your issue..." rows={4} value={ticketDesc} onChange={e => setTicketDesc(e.target.value)} style={{ marginBottom: 12 }}/>
              <Button type="primary" icon={<Send size={16}/>} onClick={submitTicket} block loading={submitting}>Submit Ticket</Button>
            </div>

            {/* Past Tickets */}
            <div className={styles.glassCard}>
              <h3 className={styles.cardTitle}>Your Tickets</h3>
              {loading ? <Spin style={{ display: 'block', padding: 20 }} /> : tickets.length === 0 ? (
                <Empty description="No tickets submitted yet" style={{ padding: 20 }} />
              ) : (
                <div className={styles.ticketList}>
                  {tickets.map(t => (
                    <div key={t.id} className={styles.ticketItem}>
                      <div className={styles.ticketInfo}>
                        <code className={styles.ticketId}>TK-{t.id}</code>
                        <span className={styles.ticketSubject}>{t.subject}</span>
                      </div>
                      <div className={styles.ticketMeta}>
                        <Tag color={t.status === 'RESOLVED' || t.status === 'CLOSED' ? 'success' : t.status === 'IN_PROGRESS' ? 'processing' : 'warning'}
                             icon={t.status === 'RESOLVED' || t.status === 'CLOSED' ? <CheckCircle size={12}/> : <Clock size={12}/>}>
                          {(t.status || 'OPEN').replace('_', ' ')}
                        </Tag>
                        <span className={styles.ticketDate}>{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                      {t.adminReply && (
                        <div style={{ marginTop: 8, padding: '8px 12px', background: 'rgba(37,99,235,0.06)', borderRadius: 6, borderLeft: '3px solid #2563eb', fontSize: 12, color: 'var(--text-body)' }}>
                          <strong style={{ color: '#2563eb', fontSize: 10, textTransform: 'uppercase' }}>Admin Reply:</strong><br/>
                          {t.adminReply}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
}
