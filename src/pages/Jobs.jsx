import { useEffect, useState } from "react";
import { getJobs, getRecommendedJobs, applyJob, getStudentApps, saveJob, unsaveJob, getSavedJobs } from "../services/api";
import { ConfigProvider, Button, Tag, Input, Select, Modal, Upload, message, Spin, Empty } from "antd";
import { Search, MapPin, DollarSign, Clock, Star, Send, Briefcase, Filter, ChevronRight, Upload as UploadIcon, CheckCircle, X } from "lucide-react";
import styles from "./Jobs.module.css";

const { Option } = Select;

export default function Jobs() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [skillFilter, setSkillFilter] = useState("all");
  const [applyModal, setApplyModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [jobsData, appsData, savedData] = await Promise.all([
        getRecommendedJobs(user.id).catch(() => getJobs()),
        getStudentApps(user.id),
        getSavedJobs(user.id),
      ]);
      setJobs(jobsData || []);
      setApps(appsData || []);
      setSavedIds((savedData || []).map(s => s.job.id));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // Auto-refresh every 30s
  useEffect(() => {
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const toggleSave = async (jobId) => {
    try {
      if (savedIds.includes(jobId)) {
        await unsaveJob(user.id, jobId);
        setSavedIds(prev => prev.filter(id => id !== jobId));
        messageApi.info("Job unsaved");
      } else {
        await saveJob(user.id, jobId);
        setSavedIds(prev => [...prev, jobId]);
        messageApi.success("Job saved!");
      }
    } catch (e) {
      messageApi.error(e.message || "Failed to toggle save");
    }
  };

  const handleApply = async () => {
    if (!resumeFile) return messageApi.warning("Please upload your resume");
    setApplying(true);
    try {
      await applyJob(user.id, applyModal.id, resumeFile);
      messageApi.success("Application submitted successfully!");
      setApplyModal(null);
      setResumeFile(null);
      loadData();
    } catch (e) {
      messageApi.error(e.message || "Application failed");
    } finally {
      setApplying(false);
    }
  };

  // Extract unique skills for filter
  const allSkills = [...new Set(jobs.flatMap(j => (j.requiredSkills || "").split(",").map(s => s.trim()).filter(Boolean)))];

  const filtered = jobs.filter(j => {
    const matchSearch = j.title?.toLowerCase().includes(searchTerm.toLowerCase()) || j.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchSkill = skillFilter === "all" || (j.requiredSkills || "").toLowerCase().includes(skillFilter.toLowerCase());
    return matchSearch && matchSkill;
  });

  const themeConfig = { token: { colorPrimary: '#2563eb', fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      {contextHolder}
      <div className={styles.container}>

        {/* HERO */}
        <div className={styles.heroSection}>
          <h1 className={styles.heroTitle}><Briefcase size={28}/> Browse Jobs</h1>
          <p className={styles.heroSub}>{jobs.length} live opportunities • Auto-refreshes every 30s</p>
          <div className={styles.searchBar}>
            <Input size="large" prefix={<Search size={18} color="#94a3b8"/>} placeholder="Search by title, description, or skills..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} allowClear className={styles.searchInput}/>
            <Select value={skillFilter} onChange={setSkillFilter} style={{ minWidth: 180 }} size="large">
              <Option value="all">All Skills</Option>
              {allSkills.map(s => <Option key={s} value={s}>{s}</Option>)}
            </Select>
          </div>
        </div>

        {/* STATS */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}><Briefcase size={20} color="#3b82f6"/><div><strong>{jobs.length}</strong><span>Total Jobs</span></div></div>
          <div className={styles.statCard}><Send size={20} color="#10b981"/><div><strong>{apps.length}</strong><span>Applied</span></div></div>
          <div className={styles.statCard}><Star size={20} color="#f59e0b"/><div><strong>{savedIds.length}</strong><span>Saved</span></div></div>
        </div>

        {/* JOB GRID */}
        {loading ? (
          <div className={styles.loadingState}><Spin size="large"/><p>Fetching live jobs from database...</p></div>
        ) : filtered.length === 0 ? (
          <Empty description="No jobs found matching your search" />
        ) : (
          <div className={styles.jobsGrid}>
            {filtered.map(j => {
              const alreadyApplied = apps.find(a => a.job.id === j.id);
              const isSaved = savedIds.includes(j.id);
              const skills = (j.requiredSkills || "").split(",").map(s => s.trim()).filter(Boolean);

              return (
                <div key={j.id} className={styles.jobCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.companyLogo}>{j.title?.charAt(0)}</div>
                    <button className={`${styles.saveBtn} ${isSaved ? styles.saveBtnActive : ""}`} onClick={() => toggleSave(j.id)}>
                      <Star size={18} fill={isSaved ? "#f59e0b" : "none"} color={isSaved ? "#f59e0b" : "#94a3b8"}/>
                    </button>
                  </div>

                  <div className={styles.cardBody} onClick={() => setDetailModal(j)}>
                    <h3 className={styles.jobTitle}>{j.title}</h3>
                    <p className={styles.jobDesc}>{j.description?.substring(0, 100)}{j.description?.length > 100 ? "..." : ""}</p>
                    <div className={styles.metaGrid}>
                      <span className={styles.metaItem}><DollarSign size={14}/> ${j.hourlyRate}/hr</span>
                      <span className={styles.metaItem}><Clock size={14}/> {j.hoursPerWeek}h/wk</span>
                    </div>
                    <div className={styles.skillTags}>
                      {skills.slice(0, 4).map(s => <Tag key={s} className={styles.skillTag}>{s}</Tag>)}
                      {skills.length > 4 && <Tag>+{skills.length - 4}</Tag>}
                    </div>
                    {j.matchScore != null && <div className={styles.matchBadge}>AI Match: {j.matchScore}%</div>}
                  </div>

                  <div className={styles.cardFooter}>
                    {alreadyApplied ? (
                      <Tag color="success" icon={<CheckCircle size={12}/>} className={styles.appliedTag}>Applied • {alreadyApplied.status}</Tag>
                    ) : (
                      <Button type="primary" icon={<Send size={16}/>} onClick={() => setApplyModal(j)} block className={styles.applyBtn}>Apply Now</Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* APPLY MODAL */}
        <Modal open={!!applyModal} onCancel={() => { setApplyModal(null); setResumeFile(null); }} title={`Apply: ${applyModal?.title}`} footer={null} destroyOnClose width={500}>
          {applyModal && (
            <div className={styles.applyModalBody}>
              <p className={styles.applyInfo}>Upload your resume to apply for <strong>{applyModal.title}</strong></p>
              <Upload.Dragger accept=".pdf,.doc,.docx" maxCount={1} beforeUpload={(file) => { setResumeFile(file); return false; }} onRemove={() => setResumeFile(null)}>
                <p><UploadIcon size={32} color="#3b82f6"/></p>
                <p>Click or drag your resume (PDF/DOC)</p>
              </Upload.Dragger>
              <div className={styles.applyActions}>
                <Button onClick={() => setApplyModal(null)}>Cancel</Button>
                <Button type="primary" onClick={handleApply} loading={applying} disabled={!resumeFile}>Submit Application</Button>
              </div>
            </div>
          )}
        </Modal>

        {/* DETAIL MODAL */}
        <Modal open={!!detailModal} onCancel={() => setDetailModal(null)} title={detailModal?.title} footer={null} width={650} destroyOnClose>
          {detailModal && (
            <div className={styles.detailBody}>
              <div className={styles.detailSection}>
                <h4>Description</h4>
                <p>{detailModal.description || "No description provided."}</p>
              </div>
              <div className={styles.detailMeta}>
                <div><strong>Hourly Rate:</strong> ${detailModal.hourlyRate}/hr</div>
                <div><strong>Hours/Week:</strong> {detailModal.hoursPerWeek}h</div>
                {detailModal.matchScore != null && <div><strong>AI Match:</strong> {detailModal.matchScore}%</div>}
                {detailModal.missingSkills && <div><strong>Missing Skills:</strong> {detailModal.missingSkills}</div>}
              </div>
              <div className={styles.detailSection}>
                <h4>Required Skills</h4>
                <div className={styles.skillTags}>
                  {(detailModal.requiredSkills || "").split(",").map(s => s.trim()).filter(Boolean).map(s => <Tag key={s}>{s}</Tag>)}
                </div>
              </div>
              <div className={styles.detailActions}>
                {apps.find(a => a.job.id === detailModal.id) ? (
                  <Tag color="success" icon={<CheckCircle size={12}/>}>Already Applied</Tag>
                ) : (
                  <Button type="primary" icon={<Send size={16}/>} onClick={() => { setDetailModal(null); setApplyModal(detailModal); }}>Apply for this Job</Button>
                )}
                <Button onClick={() => toggleSave(detailModal.id)}>{savedIds.includes(detailModal.id) ? "Unsave" : "Save Job"}</Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </ConfigProvider>
  );
}