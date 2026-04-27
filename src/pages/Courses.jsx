import React, { useState } from "react";
import { ConfigProvider, Button, Progress, Input, Select, Tag, Modal, Tabs } from "antd";
import { BookOpen, Play, Clock, Star, Search, Filter, Award, Flame, Bookmark, BookmarkCheck, CheckCircle, ChevronRight, User, FileText, Download } from "lucide-react";
import styles from "./Courses.module.css";

const { Option } = Select;

const enrolledCourses = [
  { id: 1, title: "Full-Stack Web Development", instructor: "Dr. Sarah Chen", progress: 68, lessons: 24, completed: 16, category: "Development", thumbnail: "FS", color: "#3b82f6", lastLesson: "Building REST APIs with Express", bookmarked: true, streak: 5 },
  { id: 2, title: "UI/UX Design Masterclass", instructor: "James Park", progress: 42, lessons: 18, completed: 7, category: "Design", thumbnail: "UX", color: "#8b5cf6", lastLesson: "User Research Methods", bookmarked: false, streak: 3 },
  { id: 3, title: "Data Science with Python", instructor: "Prof. Mia Torres", progress: 15, lessons: 30, completed: 4, category: "Data Science", thumbnail: "DS", color: "#10b981", lastLesson: "Introduction to Pandas", bookmarked: false, streak: 0 },
];

const recommendedCourses = [
  { id: 10, title: "Machine Learning Fundamentals", instructor: "Dr. Alex Singh", lessons: 28, rating: 4.9, students: "12.5K", category: "AI/ML", thumbnail: "ML", color: "#f59e0b" },
  { id: 11, title: "System Design for Interviews", instructor: "Maria Gonzalez", lessons: 16, rating: 4.8, students: "8.2K", category: "Engineering", thumbnail: "SD", color: "#ef4444" },
  { id: 12, title: "Advanced React Patterns", instructor: "Chris Johnson", lessons: 12, rating: 4.7, students: "6.1K", category: "Development", thumbnail: "AR", color: "#06b6d4" },
  { id: 13, title: "Cloud Architecture on AWS", instructor: "Priya Sharma", lessons: 20, rating: 4.6, students: "9.8K", category: "Cloud", thumbnail: "AW", color: "#8b5cf6" },
];

const categories = ["All", "Development", "Design", "Data Science", "AI/ML", "Cloud", "Engineering"];

const MOCK_LESSONS = [
  { id: 1, title: "Introduction & Setup", duration: "8 min", completed: true },
  { id: 2, title: "HTML & CSS Fundamentals", duration: "22 min", completed: true },
  { id: 3, title: "JavaScript ES6+ Deep Dive", duration: "35 min", completed: true },
  { id: 4, title: "React Components & Props", duration: "28 min", completed: false },
  { id: 5, title: "State Management with Hooks", duration: "31 min", completed: false },
  { id: 6, title: "Building REST APIs with Express", duration: "40 min", completed: false },
];

export default function Courses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [viewCourse, setViewCourse] = useState(null);
  const [bookmarks, setBookmarks] = useState({ 1: true, 2: false, 3: false });

  const toggleBookmark = (id) => {
    setBookmarks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.container}>

        {/* TOP HERO */}
        <div className={styles.heroBar}>
          <div className={styles.heroLeft}>
            <h1 className={styles.pageTitle}><BookOpen size={28}/> Learning Hub</h1>
            <p className={styles.pageSubtitle}>Build skills, earn certificates, and advance your career.</p>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.heroStat}><Flame size={20} color="#f59e0b"/><strong>5</strong><span>Day Streak</span></div>
            <div className={styles.heroStat}><Award size={20} color="#8b5cf6"/><strong>3</strong><span>Enrolled</span></div>
            <div className={styles.heroStat}><CheckCircle size={20} color="#10b981"/><strong>27</strong><span>Lessons Done</span></div>
          </div>
        </div>

        {/* SEARCH & FILTER */}
        <div className={styles.filterRow}>
          <Input prefix={<Search size={16} color="#94a3b8"/>} placeholder="Search courses, topics, instructors..." className={styles.searchInput} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} allowClear />
          <div className={styles.catTabs}>
            {categories.map(c => (
              <button key={c} className={`${styles.catBtn} ${catFilter === c ? styles.catActive : ""}`} onClick={() => setCatFilter(c)}>{c}</button>
            ))}
          </div>
        </div>

        {/* ENROLLED COURSES */}
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Continue Learning</h2>
        </div>
        <div className={styles.enrolledGrid}>
          {enrolledCourses.map(course => (
            <div key={course.id} className={styles.enrolledCard}>
              <div className={styles.enrolledThumb} style={{ background: course.color }}>{course.thumbnail}</div>
              <div className={styles.enrolledBody}>
                <div className={styles.enrolledTop}>
                  <Tag>{course.category}</Tag>
                  <button className={styles.bmBtn} onClick={() => toggleBookmark(course.id)}>
                    {bookmarks[course.id] ? <BookmarkCheck size={18} color="#3b82f6"/> : <Bookmark size={18}/>}
                  </button>
                </div>
                <h3 className={styles.courseTitle}>{course.title}</h3>
                <div className={styles.instructor}><User size={14}/> {course.instructor}</div>
                <div className={styles.progressSection}>
                  <Progress percent={course.progress} strokeColor={course.color} size="small"/>
                  <span className={styles.progressLabel}>{course.completed}/{course.lessons} lessons</span>
                </div>
                {course.streak > 0 && <div className={styles.streakBadge}><Flame size={14} color="#f59e0b"/> {course.streak}-day streak</div>}
                <div className={styles.enrolledActions}>
                  <Button type="primary" icon={<Play size={16}/>} onClick={() => setViewCourse(course)}>Continue</Button>
                  <Button icon={<FileText size={16}/>}>Notes</Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* AI RECOMMENDED */}
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recommended For You</h2>
          <span className={styles.aiBadge}>AI Powered</span>
        </div>
        <div className={styles.recGrid}>
          {recommendedCourses.filter(c => catFilter === "All" || c.category === catFilter).map(course => (
            <div key={course.id} className={styles.recCard}>
              <div className={styles.recThumb} style={{ background: course.color }}>{course.thumbnail}</div>
              <div className={styles.recBody}>
                <Tag color="default">{course.category}</Tag>
                <h3 className={styles.recTitle}>{course.title}</h3>
                <div className={styles.recMeta}>
                  <span><User size={12}/> {course.instructor}</span>
                  <span><Star size={12} color="#f59e0b"/> {course.rating}</span>
                  <span>{course.students} students</span>
                </div>
                <div className={styles.recFooter}>
                  <span className={styles.lessonCount}><BookOpen size={14}/> {course.lessons} lessons</span>
                  <Button type="primary" size="small">Enroll Free</Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* COURSE VIEWER MODAL */}
        <Modal
          open={!!viewCourse}
          onCancel={() => setViewCourse(null)}
          footer={null}
          width={700}
          title={viewCourse?.title}
          destroyOnClose
        >
          {viewCourse && (
            <div className={styles.courseViewer}>
              <div className={styles.videoPlaceholder} style={{ background: viewCourse.color }}>
                <Play size={48} color="white"/>
                <span>Video Player</span>
              </div>
              <div className={styles.lessonList}>
                <h4>Course Content</h4>
                {MOCK_LESSONS.map(lesson => (
                  <div key={lesson.id} className={`${styles.lessonItem} ${lesson.completed ? styles.lessonDone : ""}`}>
                    <div className={styles.lessonLeft}>
                      {lesson.completed ? <CheckCircle size={18} color="#10b981"/> : <Play size={18} color="#94a3b8"/>}
                      <span>{lesson.title}</span>
                    </div>
                    <span className={styles.lessonDur}><Clock size={14}/> {lesson.duration}</span>
                  </div>
                ))}
              </div>
              <div className={styles.viewerActions}>
                <Button icon={<Download size={16}/>}>Download Notes</Button>
                <Button icon={<FileText size={16}/>}>View Assignment</Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </ConfigProvider>
  );
}
