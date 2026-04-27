import { useState, useEffect } from "react";
import { sendForgotPasswordOtp, resetPasswordWithOtp } from "../services/api";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, ArrowRight, Zap, KeyRound } from "lucide-react";
import styles from './Auth.module.css';

import loginBg1 from '../assets/login_bg_1.png';
import loginBg2 from '../assets/login_bg_2.png';
import loginBg3 from '../assets/login_bg_3.png';

const bgImages = [loginBg3, loginBg1, loginBg2];

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentBg, setCurrentBg] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => setCurrentBg((p) => (p + 1) % bgImages.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendForgotPasswordOtp({ email });
      setStep(2);
    } catch { alert("Could not send reset code. Please check your email."); }
    finally { setLoading(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPasswordWithOtp({ email, code, newPassword });
      alert("Password reset successfully! Please sign in.");
      navigate("/login");
    } catch { alert("Invalid code or reset failed."); }
    finally { setLoading(false); }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 20, staggerChildren: 0.08 } },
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
            <span className={styles.badge}><KeyRound size={14} /> PASSWORD RECOVERY</span>
          </motion.div>
          <motion.h1 variants={itemVariants}>Reset Password</motion.h1>
          <motion.p className={styles.subtitle} variants={itemVariants}>
            {step === 1 ? "Enter your email to receive a reset code." : "Enter the code and your new password."}
          </motion.p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className={styles.authForm} noValidate>
            <motion.div className={styles.inputGroup} variants={itemVariants}>
              <label><Mail size={14} /> Email Address</label>
              <input type="email" placeholder="you@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
            </motion.div>
            <motion.button type="submit" className={styles.submitBtn} variants={itemVariants} disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              {loading ? <span className={styles.loader} /> : <><Zap size={16} /> SEND RESET CODE <ArrowRight size={16} /></>}
            </motion.button>
          </form>
        ) : (
          <form onSubmit={handleReset} className={styles.authForm} noValidate>
            <motion.div className={styles.inputGroup} variants={itemVariants}>
              <label><Lock size={14} /> Reset Code</label>
              <input type="text" placeholder="000000" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)}
                style={{ textAlign: "center", letterSpacing: "8px", fontSize: "22px", fontWeight: 800 }} />
            </motion.div>
            <motion.div className={styles.inputGroup} variants={itemVariants}>
              <label><Lock size={14} /> New Password</label>
              <input type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </motion.div>
            <motion.button type="submit" className={styles.submitBtn} variants={itemVariants} disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              {loading ? <span className={styles.loader} /> : <><Zap size={16} /> RESET PASSWORD <ArrowRight size={16} /></>}
            </motion.button>
          </form>
        )}

        <motion.p className={styles.switchLink} variants={itemVariants}>
          Remember your password? <Link to="/login">Back to Sign In</Link>
        </motion.p>
      </motion.div>
    </div>
  );
}
