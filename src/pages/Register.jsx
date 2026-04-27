import { useState, useEffect } from "react";
import { registerStudent } from "../services/api";
import { useNavigate, Link } from "react-router-dom";
import { validateName, validateEmail, validateRegisterPassword, validateConfirmPassword } from "../services/validation";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Mail, User, ShieldCheck, ArrowRight, ShieldPlus, Zap } from "lucide-react";
import styles from './Auth.module.css';

import loginBg1 from '../assets/login_bg_1.png';
import loginBg2 from '../assets/login_bg_2.png';
import loginBg3 from '../assets/login_bg_3.png';

const bgImages = [loginBg2, loginBg3, loginBg1];

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student");
  const [errors, setErrors] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [currentBg, setCurrentBg] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => setCurrentBg((p) => (p + 1) % bgImages.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const passwordErr = validateRegisterPassword(password);
    const confirmErr = validateConfirmPassword(password, confirmPassword);
    setErrors({ name: nameErr, email: emailErr, password: passwordErr, confirmPassword: confirmErr });
    if (nameErr || emailErr || passwordErr || confirmErr) return;

    setLoading(true);
    try {
      await registerStudent({ name, email, password, role });
      alert("Registration successful! Please sign in to continue.");
      navigate("/login");
    } catch { alert("Registration failed. An account may already exist with this email."); }
    finally { setLoading(false); }
  };

  const handleNameChange = (e) => { setName(e.target.value); if (errors.name) setErrors(prev => ({ ...prev, name: '' })); };
  const handleEmailChange = (e) => { setEmail(e.target.value); if (errors.email) setErrors(prev => ({ ...prev, email: '' })); };
  const handlePasswordChange = (e) => { setPassword(e.target.value); if (errors.password) setErrors(prev => ({ ...prev, password: '' })); };
  const handleConfirmPasswordChange = (e) => { setConfirmPassword(e.target.value); if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' })); };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 20, staggerChildren: 0.06 } },
  };
  const itemVariants = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } };

  return (
    <div className={styles.authViewport}>
      {/* Sliding Background */}
      <div className={styles.slideBgContainer}>
        <AnimatePresence>
          <motion.div key={currentBg} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.8 }}
            className={styles.slideBg} style={{ backgroundImage: `url(${bgImages[currentBg]})` }} />
        </AnimatePresence>
      </div>

      <div className={styles.slideIndicators}>
        {bgImages.map((_, i) => (
          <button key={i} className={i === currentBg ? styles.indicatorActive : styles.indicator} onClick={() => setCurrentBg(i)} />
        ))}
      </div>

      {/* Centered Card */}
      <motion.div className={styles.authCard} initial="hidden" animate="visible" variants={cardVariants}>
        <div className={styles.brandHero}>
          <motion.div variants={itemVariants}>
            <span className={styles.badge}><ShieldPlus size={14} /> SIGN UP</span>
          </motion.div>
          <motion.h1 variants={itemVariants}>Create Account</motion.h1>
          <motion.p className={styles.subtitle} variants={itemVariants}>Fill in your details to get started.</motion.p>
        </div>

        <form onSubmit={handleRegister} className={styles.authForm} noValidate>
          <motion.div className={styles.roleSelector} variants={itemVariants}>
            <button type="button" className={role === "student" ? styles.roleActive : styles.roleBtn} onClick={() => setRole("student")}>
              <User size={16} /> Student
            </button>
            <button type="button" className={role === "admin" ? styles.roleActive : styles.roleBtn} onClick={() => setRole("admin")}>
              <ShieldCheck size={16} /> Administrator
            </button>
          </motion.div>

          <motion.div className={`${styles.inputGroup} ${errors.name ? styles.inputGroupError : ''}`} variants={itemVariants}>
            <label><User size={14} /> Full Name</label>
            <input type="text" placeholder="John Doe" value={name} onChange={handleNameChange} />
            {errors.name && <span className={styles.validationError}>{errors.name}</span>}
          </motion.div>

          <motion.div className={`${styles.inputGroup} ${errors.email ? styles.inputGroupError : ''}`} variants={itemVariants}>
            <label><Mail size={14} /> Email</label>
            <input type="email" placeholder="john@uni.edu" value={email} onChange={handleEmailChange} />
            {errors.email && <span className={styles.validationError}>{errors.email}</span>}
          </motion.div>

          <motion.div className={`${styles.inputGroup} ${errors.password ? styles.inputGroupError : ''}`} variants={itemVariants}>
            <label><Lock size={14} /> Password</label>
            <input type="password" placeholder="••••••••" value={password} onChange={handlePasswordChange} />
            {errors.password && <span className={styles.validationError}>{errors.password}</span>}
          </motion.div>

          <motion.div className={`${styles.inputGroup} ${errors.confirmPassword ? styles.inputGroupError : ''}`} variants={itemVariants}>
            <label><Lock size={14} /> Confirm Password</label>
            <input type="password" placeholder="••••••••" value={confirmPassword} onChange={handleConfirmPasswordChange} />
            {errors.confirmPassword && <span className={styles.validationError}>{errors.confirmPassword}</span>}
          </motion.div>

          <motion.button type="submit" className={styles.submitBtn} variants={itemVariants} disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            {loading ? <span className={styles.loader} /> : <><Zap size={16} /> CREATE ACCOUNT <ArrowRight size={16} /></>}
          </motion.button>
        </form>

        <motion.p className={styles.switchLink} variants={itemVariants}>
          Already have an account? <Link to="/login">Sign In</Link>
        </motion.p>
      </motion.div>
    </div>
  );
}