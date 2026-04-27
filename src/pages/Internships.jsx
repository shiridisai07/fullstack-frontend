import React, { useEffect, useState } from "react";
import { getJobs, applyJob, getStudentApps, saveJob, unsaveJob, getSavedJobs } from "../services/api";
import { ConfigProvider, Input, Button, Tag, Select, Modal, Upload, message, Spin, Empty } from "antd";
import { Search, MapPin, DollarSign, Clock, Calendar, Send, Star, Filter, Upload as UploadIcon, CheckCircle } from "lucide-react";
import styles from "./Internships.module.css";

const { Option } = Select;

export default function Internships() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [applyModal, setApplyModal] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [jobsData, appsData, savedData] = await Promise.all([
        getJobs(),
        getStudentApps(user.id),
        getSavedJobs(user.id),
      ]);
      setJobs(jobsData || []);
      setApps(appsData || []);
      setSavedIds((savedData || []).map(s => s.job.id));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);
  useEffect(() => { const i = setInterval(loadData, 30000); return () => clearInterval(i); }, []);

  const toggleSave = async (jobId) => {
    try {
      if (savedIds.includes(jobId)) {
        await unsaveJob(user.id, jobId);
        setSavedIds(prev => prev.filter(id => id !== jobId));
        messageApi.info("Internship unsaved");
      } else {
        await saveJob(user.id, jobId);
        setSavedIds(prev => [...prev, jobId]);
        messageApi.success("Internship saved!");
      }
    } catch (e) { messageApi.error(e.message); }
  };

  const handleApply = async () => {
    if (!resumeFile) return messageApi.warning("Upload your resume first");
    setApplying(true);
    try {
      await applyJob(user.id, applyModal.id, resumeFile);
      messageApi.success("Application submitted!");
      setApplyModal(null);
      setResumeFile(null);
      loadData();
    } catch (e) { messageApi.error(e.message); }
    finally { setApplying(false); }
  };

  const filtered = jobs.filter(j => {
    const matchSearch = j.title?.toLowerCase().includes(searchTerm.toLowerCase()) || j.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  const themeConfig = { token: { colorPrimary: '#10b981', fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      {contextHolder}
      <div className={styles.container}>

        <div className={styles.heroSection}>
          <div className={styles.heroContent}>
            <h1>Find Your Dream Internship</h1>
            <p>Kickstart your career with {jobs.length} live opportunities synced from the database.</p>
            <div className={styles.searchBar}>
              <Input size="large" prefix={<Search size={20} color="#64748b"/>} placeholder="Search internships by role, company, or skills..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} allowClear className={styles.searchInput}/>
              <Button type="primary" size="large" className={styles.searchBtn}>Find Internships</Button>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 64 }}><Spin size="large"/><p>Fetching live internships...</p></div>
        ) : filtered.length === 0 ? (
          <Empty description="No internships found" />
        ) : (
          <div className={styles.internshipGrid}>
            {filtered.map(j => {
              const alreadyApplied = apps.find(a => a.job.id === j.id);
              const isSaved = savedIds.includes(j.id);
              const skills = (j.requiredSkills || "").split(",").map(s => s.trim()).filter(Boolean);

              return (
                <div key={j.id} className={styles.internCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.companyLogo}>{j.title?.charAt(0)}</div>
                    <button className={`${styles.saveBtn} ${isSaved ? styles.saveBtnActive : ""}`} onClick={() => toggleSave(j.id)}>
                      <Star size={20} fill={isSaved ? "#f59e0b" : "none"} color={isSaved ? "#f59e0b" : "#94a3b8"}/>
                    </button>
                  </div>

                  <div className={styles.cardBody}>
                    <h3 className={styles.title}>{j.title}</h3>
                    <div className={styles.company}>{j.description?.substring(0, 60)}...</div>
                    <div className={styles.metaGrid}>
                      <div className={styles.metaItem}><DollarSign size={14}/> ${j.hourlyRate}/hr</div>
                      <div className={styles.metaItem}><Clock size={14}/> {j.hoursPerWeek}h/wk</div>
                    </div>
                    <div className={styles.skills}>
                      {skills.slice(0, 3).map(skill => <Tag key={skill}>{skill}</Tag>)}
                      {skills.length > 3 && <Tag>+{skills.length - 3}</Tag>}
                    </div>
                    {j.matchScore != null && <Tag color="green" style={{marginTop: 8}}>Match: {j.matchScore}%</Tag>}
                  </div>

                  <div className={styles.cardFooter}>
                    {alreadyApplied ? (
                      <Tag color="success" icon={<CheckCircle size={12}/>}>Applied • {alreadyApplied.status}</Tag>
                    ) : (
                      <Button type="primary" icon={<Send size={16}/>} className={styles.applyBtn} onClick={() => setApplyModal(j)}>Apply Now</Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Modal open={!!applyModal} onCancel={() => { setApplyModal(null); setResumeFile(null); }} title={`Apply: ${applyModal?.title}`} footer={null} destroyOnClose width={500}>
          {applyModal && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '8px 0' }}>
              <p>Upload your resume to apply for <strong>{applyModal.title}</strong></p>
              <Upload.Dragger accept=".pdf,.doc,.docx" maxCount={1} beforeUpload={(file) => { setResumeFile(file); return false; }} onRemove={() => setResumeFile(null)}>
                <p><UploadIcon size={32} color="#10b981"/></p>
                <p>Click or drag your resume (PDF/DOC)</p>
              </Upload.Dragger>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <Button onClick={() => setApplyModal(null)}>Cancel</Button>
                <Button type="primary" onClick={handleApply} loading={applying} disabled={!resumeFile}>Submit Application</Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </ConfigProvider>
  );
}
