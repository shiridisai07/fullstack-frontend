import React, { useEffect, useState } from "react";
import { getSavedJobs, unsaveJob, applyJob, getStudentApps } from "../services/api";
import { ConfigProvider, Button, Tag, Dropdown, Upload, Modal, message, Spin, Empty } from "antd";
import { Bookmark, MapPin, DollarSign, Clock, MoreVertical, Send, Trash2, ExternalLink, Upload as UploadIcon, CheckCircle } from "lucide-react";
import styles from "./SavedJobs.module.css";

export default function SavedJobs() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyModal, setApplyModal] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [savedData, appsData] = await Promise.all([
        getSavedJobs(user.id),
        getStudentApps(user.id),
      ]);
      setJobs(savedData || []);
      setApps(appsData || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const removeJob = async (jobId) => {
    try {
      await unsaveJob(user.id, jobId);
      setJobs(prev => prev.filter(j => j.job.id !== jobId));
      messageApi.success("Job removed from saved list");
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

  const themeConfig = { token: { colorPrimary: '#2563eb', fontFamily: "'Inter', sans-serif" } };
  const appliedCount = jobs.filter(sj => apps.find(a => a.job.id === sj.job.id)).length;

  return (
    <ConfigProvider theme={themeConfig}>
      {contextHolder}
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}><Bookmark size={28}/> Saved Opportunities</h1>
            <p className={styles.pageSubtitle}>Manage your bookmarked jobs synced from the database.</p>
          </div>
          <div className={styles.headerStats}>
             <div className={styles.statBox}>
               <span className={styles.statNum}>{jobs.length}</span>
               <span className={styles.statLabel}>Saved</span>
             </div>
             <div className={styles.statBox}>
               <span className={styles.statNum}>{appliedCount}</span>
               <span className={styles.statLabel}>Applied</span>
             </div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 64 }}><Spin size="large"/></div>
        ) : (
          <div className={styles.jobList}>
            {jobs.map(sj => {
              const job = sj.job;
              const alreadyApplied = apps.find(a => a.job.id === job.id);

              return (
                <div key={sj.id} className={`${styles.jobCard} ${alreadyApplied ? styles.jobCardApplied : ''}`}>
                  <div className={styles.cardMain}>
                    <div className={styles.companyLogo}>{job.title?.charAt(0)}</div>
                    <div className={styles.jobInfo}>
                      <h3 className={styles.jobTitle}>{job.title}</h3>
                      <div className={styles.companyName}>{job.description?.substring(0, 60)}...</div>
                      <div className={styles.jobMeta}>
                        <span><DollarSign size={14}/> ${job.hourlyRate}/hr</span>
                        <span><Clock size={14}/> {job.hoursPerWeek}h/wk</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.cardRight}>
                    <div className={styles.deadlineTag}>
                      {alreadyApplied ? (
                        <Tag color="success" icon={<CheckCircle size={12}/>}>Applied • {alreadyApplied.status}</Tag>
                      ) : (
                        <Tag color="blue">Work-Study</Tag>
                      )}
                    </div>
                    <div className={styles.actions}>
                      {!alreadyApplied && (
                        <Button type="primary" icon={<Send size={16}/>} onClick={() => setApplyModal(job)}>Apply Now</Button>
                      )}
                      <Dropdown
                        menu={{ items: [
                          { key: '2', label: 'Remove', icon: <Trash2 size={14} color="#ef4444"/>, danger: true, onClick: () => removeJob(job.id) }
                        ]}}
                        trigger={['click']}
                      >
                        <Button type="text" icon={<MoreVertical size={20}/>} className={styles.moreBtn} />
                      </Dropdown>
                    </div>
                  </div>
                </div>
              );
            })}
            {jobs.length === 0 && (
              <div className={styles.emptyState}>
                <Bookmark size={48} color="#cbd5e1" />
                <h3>No saved jobs</h3>
                <p>You haven't bookmarked any opportunities yet. Head over to Browse Jobs to start!</p>
              </div>
            )}
          </div>
        )}

        <Modal open={!!applyModal} onCancel={() => { setApplyModal(null); setResumeFile(null); }} title={`Apply: ${applyModal?.title}`} footer={null} destroyOnClose width={500}>
          {applyModal && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '8px 0' }}>
              <p>Upload your resume to apply for <strong>{applyModal.title}</strong></p>
              <Upload.Dragger accept=".pdf,.doc,.docx" maxCount={1} beforeUpload={(file) => { setResumeFile(file); return false; }} onRemove={() => setResumeFile(null)}>
                <p><UploadIcon size={32} color="#3b82f6"/></p>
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
