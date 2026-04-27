import React, { useState } from "react";
import { ConfigProvider, Input, Button, Progress, Modal, Tooltip } from "antd";
import { FileText, Plus, Trash2, Download, Zap, Star, Eye, ChevronDown, ChevronUp, CheckCircle } from "lucide-react";
import styles from "./ResumeBuilder.module.css";

const { TextArea } = Input;

const TEMPLATES = [
  { id: "classic", name: "Classic Pro", color: "#2563eb", preview: "C" },
  { id: "modern", name: "Modern Minimal", color: "#10b981", preview: "M" },
  { id: "creative", name: "Creative Bold", color: "#8b5cf6", preview: "B" },
];

const AI_SUGGESTIONS = [
  "Developed scalable RESTful APIs using Node.js, reducing latency by 40%",
  "Led a team of 4 engineers to deliver a React dashboard serving 10k+ users",
  "Optimized SQL queries resulting in 60% faster database retrieval",
  "Implemented CI/CD pipelines using GitHub Actions, cutting deployment time by 50%",
];

export default function ResumeBuilder() {
  const [user] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const [selectedTemplate, setSelectedTemplate] = useState("classic");
  const [showAI, setShowAI] = useState(false);
  const [resumeScore] = useState(72);

  const [resumeData, setResumeData] = useState({
    name: user?.name || "Your Name",
    email: user?.email || "your@email.com",
    phone: "+1 (555) 000-0000",
    location: "City, State",
    summary: "Passionate software engineering student with hands-on experience building scalable web applications. Seeking opportunities to create impactful solutions.",
    experience: [
      { id: 1, title: "Frontend Developer Intern", company: "TechCorp Inc.", duration: "Jun 2024 – Aug 2024", bullets: ["Built React components used by 5000+ daily users", "Collaborated with UX team to reduce bounce rate by 20%"] }
    ],
    education: [
      { id: 1, degree: "B.Sc. Computer Science", school: "State University", year: "2023–2027", gpa: "3.8" }
    ],
    skills: ["React", "JavaScript", "Node.js", "Python", "SQL", "Git"]
  });

  const [openSection, setOpenSection] = useState("summary");
  const toggle = (s) => setOpenSection(openSection === s ? null : s);

  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, { id: Date.now(), title: "Role Title", company: "Company Name", duration: "Month Year – Month Year", bullets: ["Describe your achievement here"] }]
    }));
  };

  const removeExperience = (id) => {
    setResumeData(prev => ({ ...prev, experience: prev.experience.filter(e => e.id !== id) }));
  };

  const scoreColor = resumeScore >= 80 ? "#10b981" : resumeScore >= 60 ? "#f59e0b" : "#ef4444";
  const activeTemplate = TEMPLATES.find(t => t.id === selectedTemplate);

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.container}>

        {/* TOP BAR */}
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}><FileText size={26} /> Resume Builder</h1>
            <p className={styles.pageSubtitle}>Build an ATS-optimized resume that gets noticed.</p>
          </div>
          <div className={styles.topActions}>
            <Button icon={<Zap size={16} />} onClick={() => setShowAI(true)} className={styles.aiBtn}>AI Suggestions</Button>
            <Button type="primary" icon={<Download size={16} />} className={styles.downloadBtn}>Download PDF</Button>
          </div>
        </div>

        <div className={styles.builderGrid}>
          {/* LEFT: EDITOR PANEL */}
          <div className={styles.editorPanel}>

            {/* Template Selector */}
            <div className={styles.glassCard}>
              <h3 className={styles.sectionTitle}>Choose Template</h3>
              <div className={styles.templateRow}>
                {TEMPLATES.map(t => (
                  <Tooltip key={t.id} title={t.name}>
                    <div
                      className={`${styles.templateThumb} ${selectedTemplate === t.id ? styles.templateActive : ""}`}
                      onClick={() => setSelectedTemplate(t.id)}
                      style={{ borderColor: selectedTemplate === t.id ? t.color : "transparent" }}
                    >
                      <div className={styles.templatePreview} style={{ background: t.color }}>{t.preview}</div>
                      <span>{t.name}</span>
                    </div>
                  </Tooltip>
                ))}
              </div>
            </div>

            {/* Resume Score */}
            <div className={styles.glassCard}>
              <div className={styles.scoreHeader}>
                <h3 className={styles.sectionTitle}><Star size={18} /> Resume Score</h3>
                <span className={styles.scoreBadge} style={{ color: scoreColor }}>{resumeScore}/100</span>
              </div>
              <Progress percent={resumeScore} strokeColor={scoreColor} strokeWidth={10} showInfo={false} />
              <div className={styles.scoreHints}>
                <div className={styles.hintItem}><CheckCircle size={14} color="#10b981" /> Contact info complete</div>
                <div className={styles.hintItem}><CheckCircle size={14} color="#10b981" /> Work experience added</div>
                <div className={styles.hintItem}><CheckCircle size={14} color="#f59e0b" /> Add 2+ more skills for a higher score</div>
              </div>
            </div>

            {/* Accordion Sections */}
            {[
              { key: "contact", label: "Contact Info" },
              { key: "summary", label: "Professional Summary" },
              { key: "experience", label: "Work Experience" },
              { key: "education", label: "Education" },
              { key: "skills", label: "Skills" },
            ].map(sec => (
              <div key={sec.key} className={styles.accordionCard}>
                <button className={styles.accordionHeader} onClick={() => toggle(sec.key)}>
                  <span>{sec.label}</span>
                  {openSection === sec.key ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {openSection === sec.key && (
                  <div className={styles.accordionBody}>
                    {sec.key === "contact" && (
                      <div className={styles.formGrid}>
                        <Input placeholder="Full Name" value={resumeData.name} onChange={e => setResumeData(p => ({ ...p, name: e.target.value }))} />
                        <Input placeholder="Email" value={resumeData.email} onChange={e => setResumeData(p => ({ ...p, email: e.target.value }))} />
                        <Input placeholder="Phone" value={resumeData.phone} onChange={e => setResumeData(p => ({ ...p, phone: e.target.value }))} />
                        <Input placeholder="Location" value={resumeData.location} onChange={e => setResumeData(p => ({ ...p, location: e.target.value }))} />
                      </div>
                    )}
                    {sec.key === "summary" && (
                      <TextArea rows={4} value={resumeData.summary} onChange={e => setResumeData(p => ({ ...p, summary: e.target.value }))} />
                    )}
                    {sec.key === "experience" && (
                      <div className={styles.expList}>
                        {resumeData.experience.map(exp => (
                          <div key={exp.id} className={styles.expItem}>
                            <div className={styles.expRow}>
                              <Input value={exp.title} placeholder="Job Title" onChange={e => setResumeData(p => ({ ...p, experience: p.experience.map(x => x.id === exp.id ? { ...x, title: e.target.value } : x) }))} />
                              <button className={styles.removeBtn} onClick={() => removeExperience(exp.id)}><Trash2 size={16} /></button>
                            </div>
                            <Input value={exp.company} placeholder="Company" onChange={e => setResumeData(p => ({ ...p, experience: p.experience.map(x => x.id === exp.id ? { ...x, company: e.target.value } : x) }))} />
                            <Input value={exp.duration} placeholder="Duration" onChange={e => setResumeData(p => ({ ...p, experience: p.experience.map(x => x.id === exp.id ? { ...x, duration: e.target.value } : x) }))} />
                          </div>
                        ))}
                        <Button type="dashed" icon={<Plus size={16} />} onClick={addExperience} block>Add Experience</Button>
                      </div>
                    )}
                    {sec.key === "education" && (
                      resumeData.education.map(edu => (
                        <div key={edu.id} className={styles.formGrid}>
                          <Input value={edu.degree} placeholder="Degree" onChange={e => setResumeData(p => ({ ...p, education: p.education.map(x => x.id === edu.id ? { ...x, degree: e.target.value } : x) }))} />
                          <Input value={edu.school} placeholder="School" onChange={e => setResumeData(p => ({ ...p, education: p.education.map(x => x.id === edu.id ? { ...x, school: e.target.value } : x) }))} />
                          <Input value={edu.year} placeholder="Years" />
                          <Input value={edu.gpa} placeholder="GPA" />
                        </div>
                      ))
                    )}
                    {sec.key === "skills" && (
                      <div className={styles.skillsEdit}>
                        <Input.TextArea
                          value={resumeData.skills.join(", ")}
                          onChange={e => setResumeData(p => ({ ...p, skills: e.target.value.split(",").map(s => s.trim()).filter(Boolean) }))}
                          placeholder="Type skills separated by commas"
                          rows={3}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* RIGHT: LIVE PREVIEW */}
          <div className={styles.previewPanel}>
            <div className={styles.previewHeader}>
              <Eye size={18} /> Live Preview
            </div>
            <div className={styles.resumePreview} style={{ '--accent': activeTemplate?.color }}>
              <div className={styles.resumeTop} style={{ borderTopColor: activeTemplate?.color }}>
                <h2 className={styles.resumeName}>{resumeData.name}</h2>
                <div className={styles.resumeContact}>
                  {resumeData.email} &bull; {resumeData.phone} &bull; {resumeData.location}
                </div>
              </div>
              <div className={styles.resumeSection}>
                <div className={styles.resumeSectionTitle} style={{ color: activeTemplate?.color }}>Summary</div>
                <p>{resumeData.summary}</p>
              </div>
              <div className={styles.resumeSection}>
                <div className={styles.resumeSectionTitle} style={{ color: activeTemplate?.color }}>Experience</div>
                {resumeData.experience.map(exp => (
                  <div key={exp.id} className={styles.resumeExp}>
                    <div className={styles.resumeExpHeader}>
                      <strong>{exp.title}</strong> — {exp.company}
                      <span>{exp.duration}</span>
                    </div>
                    <ul>{exp.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>
                  </div>
                ))}
              </div>
              <div className={styles.resumeSection}>
                <div className={styles.resumeSectionTitle} style={{ color: activeTemplate?.color }}>Education</div>
                {resumeData.education.map(edu => (
                  <div key={edu.id} className={styles.resumeEdu}>
                    <strong>{edu.degree}</strong> — {edu.school} ({edu.year}) &bull; GPA: {edu.gpa}
                  </div>
                ))}
              </div>
              <div className={styles.resumeSection}>
                <div className={styles.resumeSectionTitle} style={{ color: activeTemplate?.color }}>Skills</div>
                <div className={styles.resumeSkills}>
                  {resumeData.skills.map((s, i) => <span key={i} className={styles.resumeSkillTag}>{s}</span>)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI SUGGESTIONS MODAL */}
        <Modal
          title={<span style={{ display: "flex", alignItems: "center", gap: 8 }}><Zap size={18} color="#f59e0b" /> AI Resume Suggestions</span>}
          open={showAI}
          onCancel={() => setShowAI(false)}
          footer={null}
          width={600}
        >
          <p style={{ color: "#64748b", marginBottom: 16 }}>Click any suggestion below to copy it to your clipboard and paste it into your experience bullets:</p>
          <div className={styles.aiSuggestions}>
            {AI_SUGGESTIONS.map((s, i) => (
              <div key={i} className={styles.aiSuggestionItem} onClick={() => { navigator.clipboard.writeText(s); }}>
                <Zap size={14} color="#f59e0b" />
                <span>{s}</span>
              </div>
            ))}
          </div>
        </Modal>
      </div>
    </ConfigProvider>
  );
}
