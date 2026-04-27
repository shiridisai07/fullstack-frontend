import React, { useState } from "react";
import { ConfigProvider, Input, Button, Tag, Upload, Tooltip } from "antd";
import { GithubOutlined, LinkedinOutlined } from "@ant-design/icons";
import { User, Globe, Plus, Edit2, Camera, Briefcase, GraduationCap } from "lucide-react";
import styles from "./Portfolio.module.css";

const { TextArea } = Input;

export default function Portfolio() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const [skills, setSkills] = useState(['React', 'Node.js', 'UI/UX Design', 'Python']);
  const [newSkill, setNewSkill] = useState("");
  const [bio, setBio] = useState("Passionate software engineering student with a focus on building scalable web applications and intuitive user interfaces. Looking for opportunities to grow and make an impact.");
  
  const [projects, setProjects] = useState([
    { id: 1, name: "E-Commerce Platform", desc: "A full-stack React and Node.js e-commerce site with Stripe integration.", tech: ["React", "Express", "MongoDB"] },
    { id: 2, name: "Task Management App", desc: "A Kanban board built with React DnD and Firebase.", tech: ["React", "Firebase"] }
  ]);

  const handleAddSkill = () => {
    if (newSkill && !skills.includes(newSkill)) {
      setSkills([...skills, newSkill]);
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const themeConfig = {
    token: { colorPrimary: '#2563eb', fontFamily: "'Inter', sans-serif" }
  };

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.portfolioContainer}>
        
        {/* LEFT COLUMN: Profile Info */}
        <div className={styles.leftCol}>
          <div className={styles.glassCard}>
            <div className={styles.avatarSection}>
              <div className={styles.avatarWrapper}>
                {user?.avatar ? <img src={user.avatar} className={styles.avatarImg} alt="avatar"/> : <div className={styles.avatarInitials}>{user?.name?.charAt(0) || "U"}</div>}
                <button className={styles.avatarEditBtn}><Camera size={16} /></button>
              </div>
              <h2 className={styles.userName}>{user?.name}</h2>
              <p className={styles.userRole}>Computer Science Student</p>
              
              <div className={styles.socialLinks}>
                <Input prefix={<GithubOutlined style={{color: "#64748b"}} />} placeholder="GitHub URL" defaultValue="github.com/student" className={styles.socialInput}/>
                <Input prefix={<LinkedinOutlined style={{color: "#64748b"}} />} placeholder="LinkedIn URL" defaultValue="linkedin.com/in/student" className={styles.socialInput}/>
                <Input prefix={<Globe size={16} color="#64748b"/>} placeholder="Portfolio Website" className={styles.socialInput}/>
              </div>
            </div>
          </div>

          <div className={styles.glassCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>About Me</h3>
              <button className={styles.iconBtn}><Edit2 size={16}/></button>
            </div>
            <TextArea 
              rows={4} 
              value={bio} 
              onChange={(e) => setBio(e.target.value)} 
              className={styles.bioInput}
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Skills & Projects */}
        <div className={styles.rightCol}>
          
          {/* Skills Section */}
          <div className={styles.glassCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Top Skills</h3>
            </div>
            <div className={styles.skillsContainer}>
              {skills.map(skill => (
                <Tag key={skill} closable onClose={() => removeSkill(skill)} className={styles.skillTag}>
                  {skill}
                </Tag>
              ))}
            </div>
            <div className={styles.addSkillRow}>
              <Input 
                placeholder="Add a new skill" 
                value={newSkill} 
                onChange={(e) => setNewSkill(e.target.value)} 
                onPressEnter={handleAddSkill}
                className={styles.skillInput}
              />
              <Button type="primary" icon={<Plus size={16}/>} onClick={handleAddSkill}>Add</Button>
            </div>
          </div>

          {/* Projects Section */}
          <div className={styles.glassCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}><Briefcase size={20} /> Featured Projects</h3>
              <Button type="dashed" icon={<Plus size={16} />}>New Project</Button>
            </div>
            <div className={styles.projectsList}>
              {projects.map(proj => (
                <div key={proj.id} className={styles.projectCard}>
                  <div className={styles.projectHeader}>
                    <h4>{proj.name}</h4>
                    <div className={styles.projectActions}>
                      <button className={styles.iconBtn}><Edit2 size={14}/></button>
                    </div>
                  </div>
                  <p className={styles.projectDesc}>{proj.desc}</p>
                  <div className={styles.techStack}>
                    {proj.tech.map(t => <span key={t} className={styles.techBadge}>{t}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education Section */}
          <div className={styles.glassCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}><GraduationCap size={20} /> Education</h3>
              <Button type="dashed" icon={<Plus size={16} />}>Add Education</Button>
            </div>
            <div className={styles.educationItem}>
              <div className={styles.eduDot}></div>
              <div className={styles.eduContent}>
                <h4>Bachelor of Science in Computer Science</h4>
                <span className={styles.eduMeta}>State University • 2023 - 2027</span>
                <p>GPA: 3.8/4.0</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </ConfigProvider>
  );
}
