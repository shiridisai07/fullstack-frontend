import { useState, useEffect } from "react";
import { loginStudent, oauthLoginStudent, verifyMfaStudent } from "../services/api";
import { useNavigate, Link } from "react-router-dom";
import { validateEmail, validateLoginPassword } from "../services/validation";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Mail, ShieldCheck, ArrowRight, Zap, User } from "lucide-react";
import styles from "./Auth.module.css";

import loginBg1 from "../assets/login_bg_1.png";
import loginBg2 from "../assets/login_bg_2.png";
import loginBg3 from "../assets/login_bg_3.png";

const bgImages = [loginBg1, loginBg2, loginBg3];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  // MFA
  const [mfaMode, setMfaMode] = useState(false);
  const [mfaEmail, setMfaEmail] = useState("");
  const [mfaCode, setMfaCode] = useState("");

  // Background slide
  const [currentBg, setCurrentBg] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => setCurrentBg((p) => (p + 1) % bgImages.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    const passwordErr = validateLoginPassword(password);
    setErrors({ email: emailErr, password: passwordErr });
    if (emailErr || passwordErr) return;

    setLoading(true);
    try {
      const res = await loginStudent({ email, password, role });
      if (res.mfaRequired) {
        setMfaEmail(res.email);
        setMfaMode(true);
      } else {
        localStorage.setItem("user", JSON.stringify(res));
        navigate(res.role === "admin" ? "/admin" : "/student");
      }
    } catch (err) {
      alert(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await verifyMfaStudent({ email: mfaEmail, code: mfaCode });
      localStorage.setItem("user", JSON.stringify(res));
      navigate(res.role === "admin" ? "/admin" : "/student");
    } catch {
      alert("Invalid MFA code.");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = (provider) => {
    window.open(
      provider === "google"
        ? `https://accounts.google.com/o/oauth2/v2/auth?client_id=YOUR_GOOGLE_CLIENT_ID&redirect_uri=${encodeURIComponent(window.location.origin + "/oauth/callback")}&response_type=token&scope=email%20profile`
        : `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=YOUR_MS_CLIENT_ID&redirect_uri=${encodeURIComponent(window.location.origin + "/oauth/callback")}&response_type=token&scope=User.Read`,
      "_self"
    );
  };

  const handleEmailChange = (e) => { setEmail(e.target.value); if (errors.email) setErrors((p) => ({ ...p, email: "" })); };
  const handlePasswordChange = (e) => { setPassword(e.target.value); if (errors.password) setErrors((p) => ({ ...p, password: "" })); };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 20, staggerChildren: 0.08 } },
  };
  const itemVariants = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } };

  return (
    <div className={styles.authViewport}>
      {/* ── FULLSCREEN SLIDING BACKGROUND ── */}
      <div className={styles.slideBgContainer}>
        <AnimatePresence>
          <motion.div
            key={currentBg}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
            className={styles.slideBg}
            style={{ backgroundImage: `url(${bgImages[currentBg]})` }}
          />
        </AnimatePresence>
      </div>

      {/* ── SLIDE INDICATORS ── */}
      <div className={styles.slideIndicators}>
        {bgImages.map((_, i) => (
          <button
            key={i}
            className={i === currentBg ? styles.indicatorActive : styles.indicator}
            onClick={() => setCurrentBg(i)}
          />
        ))}
      </div>

      {/* ── CENTERED AUTH CARD ── */}
      <motion.div className={styles.authCard} initial="hidden" animate="visible" variants={cardVariants}>

        {!mfaMode ? (
          <>
            <div className={styles.brandHero}>
              <motion.div variants={itemVariants}>
                <span className={styles.badge}><ShieldCheck size={14} /> LOGIN</span>
              </motion.div>
              <motion.h1 variants={itemVariants}>Welcome to<br />SkillBridge</motion.h1>
              <motion.p className={styles.subtitle} variants={itemVariants}>Sign in to your account.</motion.p>
            </div>

            <form onSubmit={handleLogin} className={styles.authForm} noValidate>
              {/* Role */}
              <motion.div className={styles.roleSelector} variants={itemVariants}>
                <button type="button" className={role === "student" ? styles.roleActive : styles.roleBtn} onClick={() => setRole("student")}>
                  <User size={16} /> Student
                </button>
                <button type="button" className={role === "admin" ? styles.roleActive : styles.roleBtn} onClick={() => setRole("admin")}>
                  <ShieldCheck size={16} /> Admin
                </button>
              </motion.div>

              {/* OAuth */}
              <motion.div className={styles.oauthSection} variants={itemVariants}>
                <button type="button" className={styles.oauthBtn} onClick={() => handleOAuth("google")}>
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className={styles.oauthIcon} />
                  Continue with Google
                </button>
                <button type="button" className={styles.oauthBtn} onClick={() => handleOAuth("microsoft")}>
                  <img src="https://learn.microsoft.com/en-us/entra/identity-platform/media/howto-add-branding-in-apps/ms-symbollockup_mssymbol_19.svg" alt="Microsoft" className={styles.oauthIcon} />
                  Continue with Microsoft
                </button>
              </motion.div>

              <motion.div className={styles.divider} variants={itemVariants}>
                <span className={styles.dividerText}>OR SIGN IN WITH EMAIL</span>
              </motion.div>

              {/* Email */}
              <motion.div className={`${styles.inputGroup} ${errors.email ? styles.inputGroupError : ""}`} variants={itemVariants}>
                <label><Mail size={14} /> Email Address</label>
                <input type="email" placeholder="Enter your email" value={email} onChange={handleEmailChange} />
                {errors.email && <span className={styles.validationError}>{errors.email}</span>}
              </motion.div>

              {/* Password */}
              <motion.div className={`${styles.inputGroup} ${errors.password ? styles.inputGroupError : ""}`} variants={itemVariants}>
                <div className={styles.passwordRow}>
                  <label><Lock size={14} /> Password</label>
                  <Link to="/forgot-password" className={styles.forgotLink}>Forgot Password?</Link>
                </div>
                <input type="password" placeholder="••••••••" value={password} onChange={handlePasswordChange} />
                {errors.password && <span className={styles.validationError}>{errors.password}</span>}
              </motion.div>

              {/* Submit */}
              <motion.button type="submit" className={styles.submitBtn} variants={itemVariants} disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                {loading ? <span className={styles.loader} /> : <><Zap size={16} /> SIGN IN <ArrowRight size={16} /></>}
              </motion.button>
            </form>

            <motion.p className={styles.switchLink} variants={itemVariants}>
              Don't have an account? <Link to="/register">Sign Up</Link>
            </motion.p>
          </>
        ) : (
          /* ── MFA VERIFY ── */
          <>
            <div className={styles.brandHero}>
              <span className={styles.badge}><ShieldCheck size={14} /> VERIFICATION</span>
              <h1>Enter Code</h1>
              <p className={styles.subtitle}>We sent a 6-digit code to {mfaEmail}</p>
            </div>
            <form onSubmit={handleMfaVerify} className={styles.authForm}>
              <div className={styles.inputGroup}>
                <label><Lock size={14} /> Verification Code</label>
                <input type="text" placeholder="000000" maxLength={6} value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} style={{ textAlign: "center", letterSpacing: "8px", fontSize: "24px", fontWeight: 800 }} />
              </div>
              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? <span className={styles.loader} /> : <><Zap size={16} /> VERIFY <ArrowRight size={16} /></>}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}