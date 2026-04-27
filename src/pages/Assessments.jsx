import React, { useState } from "react";
import { ConfigProvider, Button, Progress, Modal, Radio, Tag } from "antd";
import { CheckSquare, Trophy, Star, Clock, Code2, Brain, Palette, ChevronRight, Lock } from "lucide-react";
import styles from "./Assessments.module.css";

const assessments = [
  { id: 1, title: "JavaScript Fundamentals", category: "Coding", icon: <Code2 size={24}/>, duration: "30 min", questions: 20, difficulty: "Beginner", color: "#f59e0b", completed: true, score: 88 },
  { id: 2, title: "React & Frontend", category: "Coding", icon: <Code2 size={24}/>, duration: "45 min", questions: 25, difficulty: "Intermediate", color: "#3b82f6", completed: false, score: null },
  { id: 3, title: "Aptitude & Reasoning", category: "Aptitude", icon: <Brain size={24}/>, duration: "25 min", questions: 30, difficulty: "Beginner", color: "#10b981", completed: true, score: 74 },
  { id: 4, title: "UI/UX Design Principles", category: "Design", icon: <Palette size={24}/>, duration: "20 min", questions: 15, difficulty: "Beginner", color: "#8b5cf6", completed: false, score: null },
  { id: 5, title: "Data Structures & Algorithms", category: "Coding", icon: <Code2 size={24}/>, duration: "60 min", questions: 30, difficulty: "Advanced", color: "#ef4444", completed: false, score: null, locked: true },
];

const MOCK_QUESTIONS = [
  { q: "What does the 'let' keyword do in JavaScript?", options: ["Declares a block-scoped variable", "Declares a function", "Defines a constant", "Creates a class"], answer: 0 },
  { q: "Which method adds an element to the end of an array?", options: ["shift()", "unshift()", "push()", "pop()"], answer: 2 },
  { q: "What is the output of typeof null?", options: ["null", "undefined", "object", "boolean"], answer: 2 },
];

export default function Assessments() {
  const [activeTest, setActiveTest] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const startTest = (assessment) => {
    if (assessment.locked) return;
    setActiveTest(assessment);
    setCurrentQ(0);
    setSelected(null);
    setAnswers([]);
    setFinished(false);
  };

  const submitAnswer = () => {
    if (selected === null) return;
    const newAnswers = [...answers, selected];
    if (currentQ + 1 < MOCK_QUESTIONS.length) {
      setAnswers(newAnswers);
      setCurrentQ(currentQ + 1);
      setSelected(null);
    } else {
      setAnswers(newAnswers);
      setFinished(true);
    }
  };

  const score = finished ? Math.round((answers.filter((a, i) => a === MOCK_QUESTIONS[i].answer).length / MOCK_QUESTIONS.length) * 100) : 0;

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}><CheckSquare size={26}/> Skill Assessments</h1>
            <p className={styles.pageSubtitle}>Test your skills, earn badges, and climb the leaderboard.</p>
          </div>
        </div>

        {/* Stats row */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <Trophy size={24} color="#f59e0b"/>
            <div><strong>2</strong><span>Completed</span></div>
          </div>
          <div className={styles.statCard}>
            <Star size={24} color="#8b5cf6"/>
            <div><strong>81%</strong><span>Avg Score</span></div>
          </div>
          <div className={styles.statCard}>
            <Clock size={24} color="#3b82f6"/>
            <div><strong>3</strong><span>Pending</span></div>
          </div>
        </div>

        {/* Assessments Grid */}
        <div className={styles.assessGrid}>
          {assessments.map(a => (
            <div key={a.id} className={`${styles.assessCard} ${a.locked ? styles.locked : ""}`}>
              <div className={styles.cardTop}>
                <div className={styles.assessIcon} style={{ background: `${a.color}20`, color: a.color }}>{a.icon}</div>
                {a.locked && <Lock size={18} color="#94a3b8"/>}
                {a.completed && <Tag color="success">Completed</Tag>}
              </div>
              <h3 className={styles.assessTitle}>{a.title}</h3>
              <div className={styles.assessMeta}>
                <span><Clock size={12}/> {a.duration}</span>
                <span>{a.questions} questions</span>
                <Tag color={a.difficulty === "Beginner" ? "green" : a.difficulty === "Intermediate" ? "blue" : "red"}>{a.difficulty}</Tag>
              </div>
              {a.completed && a.score !== null && (
                <div className={styles.scoreBar}>
                  <Progress percent={a.score} strokeColor={a.color} size="small"/>
                  <span className={styles.scoreLabel}>{a.score}/100</span>
                </div>
              )}
              <Button
                type={a.completed ? "default" : "primary"}
                disabled={!!a.locked}
                icon={<ChevronRight size={16}/>}
                onClick={() => startTest(a)}
                block
                className={styles.startBtn}
              >
                {a.locked ? "Unlock Premium" : a.completed ? "Retake Test" : "Start Test"}
              </Button>
            </div>
          ))}
        </div>

        {/* Quiz Modal */}
        <Modal
          open={!!activeTest}
          onCancel={() => setActiveTest(null)}
          footer={null}
          width={620}
          title={finished ? "Test Complete!" : activeTest?.title}
          destroyOnClose
        >
          {!finished ? (
            <div className={styles.quizBody}>
              <div className={styles.quizProgress}>
                Question {currentQ + 1} of {MOCK_QUESTIONS.length}
                <Progress percent={Math.round(((currentQ) / MOCK_QUESTIONS.length) * 100)} size="small" showInfo={false}/>
              </div>
              <h3 className={styles.quizQuestion}>{MOCK_QUESTIONS[currentQ].q}</h3>
              <Radio.Group value={selected} onChange={e => setSelected(e.target.value)} className={styles.radioGroup}>
                {MOCK_QUESTIONS[currentQ].options.map((opt, i) => (
                  <Radio key={i} value={i} className={styles.radioOption}>{opt}</Radio>
                ))}
              </Radio.Group>
              <Button type="primary" onClick={submitAnswer} disabled={selected === null} block style={{ marginTop: 16 }}>
                {currentQ + 1 < MOCK_QUESTIONS.length ? "Next Question" : "Submit"}
              </Button>
            </div>
          ) : (
            <div className={styles.resultBody}>
              <div className={styles.resultScore} style={{ color: score >= 70 ? "#10b981" : "#ef4444" }}>
                {score}%
              </div>
              <p>{score >= 70 ? "🎉 Excellent! You passed." : "Keep practicing — you're almost there!"}</p>
              {score >= 70 && (
                <div className={styles.badgeWon}>
                  <Trophy size={32} color="#f59e0b"/> Badge Earned: <strong>{activeTest?.title} Certified</strong>
                </div>
              )}
              <Button type="primary" onClick={() => setActiveTest(null)} block style={{ marginTop: 16 }}>Close</Button>
            </div>
          )}
        </Modal>
      </div>
    </ConfigProvider>
  );
}
