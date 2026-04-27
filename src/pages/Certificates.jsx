import React, { useState, useEffect } from "react";
import { ConfigProvider, Button, Tag, Input, Select, Modal, Spin, Empty, message } from "antd";
import { Award, Download, Share2, Printer, Search, CheckCircle, Clock, Shield, ExternalLink, Trophy, Star } from "lucide-react";
import { getCertificates } from "../services/api";
import styles from "./Certificates.module.css";

const { Option } = Select;

export default function Certificates() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewCert, setViewCert] = useState(null);
  const [messageApi, contextHolder] = message.useMessage();

  const loadCerts = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getCertificates(user.id);
      setCertificates(data || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadCerts(); }, []);

  const filtered = certificates.filter(c => {
    const matchSearch = (c.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (c.courseName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "All" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const completed = certificates.filter(c => c.status === "Completed").length;
  const pending = certificates.filter(c => c.status !== "Completed").length;
  const colors = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4"];

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spin size="large" /></div>;

  return (
    <ConfigProvider theme={themeConfig}>
      {contextHolder}
      <div className={styles.container}>

        {/* TOP BAR */}
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}><Award size={28}/> My Certificates</h1>
            <p className={styles.pageSubtitle}>Showcase your achievements and verified credentials.</p>
          </div>
        </div>

        {/* STATS ROW */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <Trophy size={28} color="#f59e0b"/>
            <div className={styles.statInfo}><strong>{completed}</strong><span>Earned</span></div>
          </div>
          <div className={styles.statCard}>
            <Clock size={28} color="#3b82f6"/>
            <div className={styles.statInfo}><strong>{pending}</strong><span>In Progress</span></div>
          </div>
          <div className={styles.statCard}>
            <Star size={28} color="#8b5cf6"/>
            <div className={styles.statInfo}><strong>{certificates.length}</strong><span>Total</span></div>
          </div>
          <div className={styles.statCard}>
            <Shield size={28} color="#10b981"/>
            <div className={styles.statInfo}><strong>{completed}</strong><span>Verified</span></div>
          </div>
        </div>

        {/* FILTERS */}
        <div className={styles.filterRow}>
          <Input prefix={<Search size={16} color="#94a3b8"/>} placeholder="Search certificates..." className={styles.searchInput} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} allowClear />
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 160 }}>
            <Option value="All">All Status</Option>
            <Option value="Completed">Completed</Option>
            <Option value="In Progress">In Progress</Option>
          </Select>
        </div>

        {/* CERTIFICATES GRID */}
        {filtered.length === 0 ? (
          <Empty description="No certificates found" style={{ padding: 60 }} />
        ) : (
          <div className={styles.certGrid}>
            {filtered.map((cert, idx) => {
              const color = colors[idx % colors.length];
              return (
                <div key={cert.id} className={styles.certCard}>
                  <div className={styles.certTop} style={{ borderTopColor: color }}>
                    <div className={styles.certIcon} style={{ background: `${color}18`, color }}><Award size={32}/></div>
                    <Tag color={cert.status === "Completed" ? "success" : "processing"} icon={cert.status === "Completed" ? <CheckCircle size={12}/> : <Clock size={12}/>}>
                      {cert.status}
                    </Tag>
                  </div>

                  <h3 className={styles.certTitle}>{cert.title}</h3>
                  <div className={styles.certCourse}>{cert.courseName}</div>

                  <div className={styles.certMeta}>
                    <div className={styles.metaRow}><span className={styles.metaLabel}>Issued:</span> {cert.issueDate || '—'}</div>
                    <div className={styles.metaRow}><span className={styles.metaLabel}>ID:</span> <code>{cert.verifyId || '—'}</code></div>
                    <div className={styles.metaRow}><span className={styles.metaLabel}>Grade:</span> <strong>{cert.grade || '—'}</strong></div>
                  </div>

                  <div className={styles.certActions}>
                    {cert.status === "Completed" ? (
                      <>
                        <Button type="primary" icon={<Download size={14}/>} size="small">PDF</Button>
                        <Button icon={<Share2 size={14}/>} size="small">Share</Button>
                        <Button type="link" size="small" icon={<ExternalLink size={14}/>} onClick={() => setViewCert(cert)}>Preview</Button>
                      </>
                    ) : (
                      <Button disabled block>Complete course to unlock</Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* CERTIFICATE PREVIEW MODAL */}
        <Modal open={!!viewCert} onCancel={() => setViewCert(null)} footer={null} width={700} title="Certificate Preview" destroyOnClose>
          {viewCert && (
            <div className={styles.previewContainer}>
              <div className={styles.certPreview}>
                <div className={styles.previewBorder} style={{ borderColor: "#3b82f6" }}>
                  <div className={styles.previewLogoRow}>
                    <span className={styles.previewLogo}>SkillBridge</span>
                  </div>
                  <h2 className={styles.previewHeading}>Certificate of Completion</h2>
                  <p className={styles.previewSubtext}>This certifies that</p>
                  <h3 className={styles.previewName}>{user?.name || "Student"}</h3>
                  <p className={styles.previewSubtext}>has successfully completed</p>
                  <h4 className={styles.previewCourse}>{viewCert.title}</h4>
                  <div className={styles.previewMeta}>
                    <span>Date: {viewCert.issueDate}</span>
                    <span>ID: {viewCert.verifyId}</span>
                    <span>Grade: {viewCert.grade}</span>
                  </div>
                  <div className={styles.previewQR}>
                    <div className={styles.qrPlaceholder}>QR</div>
                    <span>Scan to verify</span>
                  </div>
                </div>
              </div>
              <div className={styles.previewActions}>
                <Button type="primary" icon={<Download size={16}/>}>Download PDF</Button>
                <Button icon={<Share2 size={16}/>}>Share to LinkedIn</Button>
                <Button icon={<Printer size={16}/>}>Print</Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </ConfigProvider>
  );
}
