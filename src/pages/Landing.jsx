import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Landing.module.css";
import { Modal, Typography, Button, Space } from "antd";
import { LockOutlined } from "@ant-design/icons";

const { Title, Paragraph } = Typography;

// Animated counter hook
function useCounter(end, duration = 2000, startOnMount = true) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!startOnMount) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration, startOnMount]);
  return count;
}

export default function Landing() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [isAuthModalVisible, setIsAuthModalVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const promptAuth = () => setIsAuthModalVisible(true);
  const onSearch = () => promptAuth();
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  // Animated counters
  const students = useCounter(2400);
  const jobs = useCounter(180);
  const depts = useCounter(35);

  // Generate particles
  const particles = useMemo(() => Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 6 + 3,
    delay: Math.random() * 8,
    duration: Math.random() * 6 + 8,
    color: i % 2 === 0 ? 'rgba(37,99,235,0.25)' : 'rgba(16,185,129,0.20)',
  })), []);

  return (
    <div className={styles.pageWrapper}>
      {/* ── HEADER ── */}
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
        <div className={styles.headerInner}>
          <div className={styles.brandGroup} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className={styles.logoOrb}>🎓</div>
            <span className={styles.brandTitle}>SkillBridge</span>
          </div>
          <nav className={styles.navLinks}>
            <span className={styles.navLink} onClick={() => scrollTo('how')}>How It Works</span>
            <span className={styles.navLink} onClick={() => scrollTo('features')}>Platform</span>
            <span className={styles.navLink} onClick={() => scrollTo('testimonials')}>Reviews</span>
          </nav>
          <div className={styles.authGroup}>
            <button className={styles.loginBtn} onClick={() => navigate('/login')}>Sign In</button>
            <button className={styles.registerBtn} onClick={() => navigate('/register')}>Get Started</button>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className={styles.heroSection}>
        <div className={styles.heroBg}>
          {particles.map(p => (
            <div key={p.id} className={styles.particle} style={{
              left: p.left, bottom: 0, width: p.size, height: p.size,
              background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
            }} />
          ))}
        </div>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>🚀 THE #1 STUDENT WORK PLATFORM</div>
          <h1 className={styles.heroTitle}>
            Find your dream<br /><span className={styles.titleGradient}>work-study</span> role today.
          </h1>
          <p className={styles.heroSubtitle}>
            Connect with top campus departments, log hours seamlessly, and track your student employment — all in one place.
          </p>
          <div className={styles.heroSearchBox}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginLeft: 16, flexShrink: 0}}>
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" className={styles.searchInput} placeholder="Search IT jobs, Library, Admin..."
              value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') onSearch(); }}
            />
            <button className={styles.searchHeroBtn} onClick={onSearch}>Search</button>
          </div>
        </div>
        <div className={styles.heroImageWrap}>
          <img src="/hero_dashboard.png" alt="SkillBridge Dashboard" className={styles.heroDashboardImg} />
        </div>
      </section>

      {/* ── STATS ── */}
      <section className={styles.statsBar}>
        <div className={styles.statItem}>
          <div className={styles.statNumber}><span>{students.toLocaleString()}+</span></div>
          <div className={styles.statLabel}>Active Students</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statNumber}><span>{jobs}+</span></div>
          <div className={styles.statLabel}>Open Positions</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statNumber}><span>{depts}+</span></div>
          <div className={styles.statLabel}>Departments</div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <section className={styles.marqueeSection}>
        <div className={styles.marqueeTrack}>
          {[1, 2].map(g => (
            <React.Fragment key={g}>
              <div className={styles.marqueeItem}><span>💻</span> INFORMATION TECHNOLOGY</div>
              <div className={styles.marqueeItem}><span>📚</span> CAMPUS LIBRARY</div>
              <div className={styles.marqueeItem}><span>🏢</span> ADMISSIONS</div>
              <div className={styles.marqueeItem}><span>🔬</span> RESEARCH</div>
              <div className={styles.marqueeItem}><span>⚽</span> ATHLETICS</div>
              <div className={styles.marqueeItem}><span>🎨</span> DESIGN STUDIO</div>
              <div className={styles.marqueeItem}><span>🏥</span> HEALTH CENTER</div>
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className={styles.howSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTag}>HOW IT WORKS</div>
          <h2>Three steps to your campus career</h2>
          <p>Getting started is simple — sign up, apply, and start working.</p>
        </div>
        <div className={styles.stepsGrid}>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>1</div>
            <h3>Create Your Profile</h3>
            <p>Sign up in seconds, upload your resume, and set your availability preferences.</p>
          </div>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>2</div>
            <h3>Browse & Apply</h3>
            <p>Explore roles matched to your skills and major. Apply with a single click.</p>
          </div>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>3</div>
            <h3>Work & Get Paid</h3>
            <p>Log your hours, get admin approval, and receive payments directly through the platform.</p>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className={styles.featureSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTag}>PLATFORM</div>
          <h2>One platform. Two experiences.</h2>
          <p>Built to connect student ambition with campus opportunity.</p>
        </div>
        <div className={styles.featureGrid}>
          <div className={`${styles.featureCard} ${styles.studentCard}`} onClick={promptAuth}>
            <div className={styles.cardIcon}>🎓</div>
            <h3>For Students</h3>
            <p>Discover roles tailored to your major, apply with one click, and submit timesheets from any device.</p>
            <span className={styles.actionLink}>Find Roles →</span>
          </div>
          <div className={`${styles.featureCard} ${styles.adminCard}`} onClick={() => navigate('/login')}>
            <div className={styles.cardIcon}>🛡️</div>
            <h3>For Administrators</h3>
            <p>Post positions, manage applications, approve timesheets, and process payments efficiently.</p>
            <span className={styles.actionLink}>Access Dashboard →</span>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className={styles.testimonialSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTag}>TESTIMONIALS</div>
          <h2>Loved by students everywhere</h2>
          <p>Hear from students who found their ideal campus roles.</p>
        </div>
        <div className={styles.testimonialGrid}>
          {[
            { name: "Sarah M.", role: "Computer Science, Junior", text: "SkillBridge made finding a campus job so easy! I applied to 3 roles and got a response within 2 days.", color: "#2563eb" },
            { name: "David K.", role: "Library Assistant", text: "Logging hours is so simple now. No more paper timesheets — everything is tracked automatically.", color: "#10b981" },
            { name: "Priya R.", role: "Research Dept, Senior", text: "The admin dashboard is fantastic. I can see all applications, approve hours, and process payments in one place.", color: "#0f172a" },
          ].map((t, i) => (
            <div key={i} className={styles.testimonialCard}>
              <div className={styles.stars}>★★★★★</div>
              <blockquote>"{t.text}"</blockquote>
              <div className={styles.testimonialAuthor}>
                <div className={styles.authorAvatar} style={{ background: t.color }}>{t.name[0]}</div>
                <div className={styles.authorInfo}>
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaBanner}>
          <h2>Ready to start your campus career?</h2>
          <p>Join thousands of students already using SkillBridge to find work, track hours, and get paid.</p>
          <button className={styles.ctaBtn} onClick={() => navigate('/register')}>Create Free Account →</button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          <div className={`${styles.footerCol} ${styles.footerBrand}`}>
            <div className={styles.footerLogo}>
              <div className={styles.footerLogoOrb}>🎓</div>
              <span className={styles.footerLogoText}>SkillBridge</span>
            </div>
            <p className={styles.footerDesc}>Empowering the next generation of professionals through campus employment.</p>
          </div>
          <div className={styles.footerCol}>
            <h4>Platform</h4>
            <div className={styles.footerLinks}>
              <span className={styles.footerLink} onClick={promptAuth}>Browse Jobs</span>
              <span className={styles.footerLink} onClick={promptAuth}>Departments</span>
              <span className={styles.footerLink}>About Us</span>
            </div>
          </div>
          <div className={styles.footerCol}>
            <h4>Resources</h4>
            <div className={styles.footerLinks}>
              <span className={styles.footerLink}>Help Center</span>
              <span className={styles.footerLink}>Student Guide</span>
              <span className={styles.footerLink}>System Status</span>
            </div>
          </div>
          <div className={styles.footerCol}>
            <h4>Legal</h4>
            <div className={styles.footerLinks}>
              <span className={styles.footerLink}>Privacy Policy</span>
              <span className={styles.footerLink}>Terms of Service</span>
              <span className={styles.footerLink}>Security</span>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2026 SkillBridge. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span className={styles.footerLink}>Twitter</span>
            <span className={styles.footerLink}>LinkedIn</span>
            <span className={styles.footerLink}>GitHub</span>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <Modal open={isAuthModalVisible} onCancel={() => setIsAuthModalVisible(false)} footer={null} centered>
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ width: 64, height: 64, background: '#eef2ff', borderRadius: '50%', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LockOutlined style={{ fontSize: 24, color: '#6366f1' }} />
          </div>
          <Title level={3} style={{ marginBottom: 16 }}>Sign In Required</Title>
          <Paragraph style={{ color: '#6b7280', fontSize: 16, marginBottom: 32 }}>
            {searchTerm ? `Sign in to find roles related to "${searchTerm}".` : 'Please sign in or create an account to explore jobs.'}
          </Paragraph>
          <Space size="middle" direction="vertical" style={{ width: '100%' }}>
            <Button type="primary" size="large" block onClick={() => navigate('/login')} style={{ height: 48, borderRadius: 8, background: '#6366f1', borderColor: '#6366f1' }}>Sign In</Button>
            <Button size="large" block onClick={() => navigate('/register')} style={{ height: 48, borderRadius: 8 }}>Create Account</Button>
          </Space>
        </div>
      </Modal>
    </div>
  );
}
