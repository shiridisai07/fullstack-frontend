import React, { useState } from "react";
import { ConfigProvider, Button, Tag, Switch, Modal } from "antd";
import { Crown, Check, X, Zap, Shield, Star, Briefcase, FileText, TrendingUp, Award, Sparkles, ChevronRight } from "lucide-react";
import styles from "./Premium.module.css";

const plans = [
  {
    id: "free", name: "Free", price: "$0", period: "forever", color: "#64748b", current: true,
    features: [
      { text: "5 job applications/month", included: true },
      { text: "Basic profile", included: true },
      { text: "Community access", included: true },
      { text: "AI resume tools", included: false },
      { text: "Priority recommendations", included: false },
      { text: "Premium badge", included: false },
      { text: "Advanced analytics", included: false },
      { text: "Priority support", included: false },
    ]
  },
  {
    id: "pro", name: "Pro", price: "$9.99", period: "/month", color: "#3b82f6", popular: true,
    features: [
      { text: "Unlimited applications", included: true },
      { text: "Enhanced profile", included: true },
      { text: "Community access", included: true },
      { text: "AI resume tools", included: true },
      { text: "Priority recommendations", included: true },
      { text: "Premium badge", included: true },
      { text: "Advanced analytics", included: false },
      { text: "Priority support", included: false },
    ]
  },
  {
    id: "elite", name: "Elite", price: "$19.99", period: "/month", color: "#8b5cf6",
    features: [
      { text: "Unlimited applications", included: true },
      { text: "Elite profile + visibility boost", included: true },
      { text: "Community access", included: true },
      { text: "AI resume tools + suggestions", included: true },
      { text: "Priority recommendations", included: true },
      { text: "Elite verified badge", included: true },
      { text: "Advanced analytics dashboard", included: true },
      { text: "24/7 priority support", included: true },
    ]
  },
];

export default function Premium() {
  const [billing, setBilling] = useState("monthly");
  const [showSuccess, setShowSuccess] = useState(false);

  const handleUpgrade = (plan) => {
    if (plan === "free") return;
    setShowSuccess(true);
  };

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.container}>
        {/* HERO */}
        <div className={styles.heroBar}>
          <div className={styles.heroContent}>
            <div className={styles.heroIcon}><Crown size={36}/></div>
            <h1 className={styles.pageTitle}>Unlock Your Full Potential</h1>
            <p className={styles.pageSubtitle}>Get AI-powered tools, unlimited applications, and priority access to top employers.</p>
            <div className={styles.billingToggle}>
              <span className={billing === "monthly" ? styles.billingActive : ""}>Monthly</span>
              <Switch checked={billing === "yearly"} onChange={v => setBilling(v ? "yearly" : "monthly")} />
              <span className={billing === "yearly" ? styles.billingActive : ""}>Yearly <Tag color="green" style={{marginLeft: 4}}>Save 20%</Tag></span>
            </div>
          </div>
        </div>

        {/* PRICING CARDS */}
        <div className={styles.plansGrid}>
          {plans.map(plan => (
            <div key={plan.id} className={`${styles.planCard} ${plan.popular ? styles.planPopular : ""}`}>
              {plan.popular && <div className={styles.popularBadge}>Most Popular</div>}
              <div className={styles.planHeader}>
                <h3 className={styles.planName} style={{ color: plan.color }}>{plan.name}</h3>
                <div className={styles.planPrice}>
                  <span className={styles.priceAmount}>{billing === "yearly" && plan.id !== "free" ? `$${(parseFloat(plan.price.replace("$","")) * 0.8 * 12).toFixed(0)}` : plan.price}</span>
                  <span className={styles.pricePeriod}>{plan.id === "free" ? "forever" : billing === "yearly" ? "/year" : "/month"}</span>
                </div>
              </div>
              <div className={styles.featureList}>
                {plan.features.map((f, i) => (
                  <div key={i} className={`${styles.featureItem} ${!f.included ? styles.featureDisabled : ""}`}>
                    {f.included ? <Check size={16} color="#10b981"/> : <X size={16} color="#cbd5e1"/>}
                    <span>{f.text}</span>
                  </div>
                ))}
              </div>
              <Button
                type={plan.current ? "default" : "primary"}
                block
                size="large"
                disabled={plan.current}
                onClick={() => handleUpgrade(plan.id)}
                className={styles.planBtn}
                style={plan.popular ? { background: plan.color, borderColor: plan.color } : {}}
              >
                {plan.current ? "Current Plan" : `Upgrade to ${plan.name}`}
              </Button>
            </div>
          ))}
        </div>

        {/* FEATURE HIGHLIGHTS */}
        <div className={styles.highlights}>
          <h2 className={styles.highlightTitle}>What Premium Unlocks</h2>
          <div className={styles.highlightGrid}>
            {[
              { icon: <Zap size={24}/>, title: "AI Resume Builder", desc: "Smart suggestions and ATS optimization powered by AI.", color: "#f59e0b" },
              { icon: <Briefcase size={24}/>, title: "Unlimited Applications", desc: "Apply to as many jobs as you want with no monthly limits.", color: "#3b82f6" },
              { icon: <TrendingUp size={24}/>, title: "Priority Recommendations", desc: "Get matched to top jobs before other candidates.", color: "#10b981" },
              { icon: <Shield size={24}/>, title: "Recruiter Visibility", desc: "Your profile appears first in recruiter searches.", color: "#8b5cf6" },
              { icon: <Award size={24}/>, title: "Premium Badge", desc: "Stand out with a verified premium profile badge.", color: "#ef4444" },
              { icon: <FileText size={24}/>, title: "Advanced Analytics", desc: "Track views, impressions, and application performance.", color: "#06b6d4" },
            ].map((h, i) => (
              <div key={i} className={styles.highlightCard}>
                <div className={styles.highlightIcon} style={{ background: `${h.color}15`, color: h.color }}>{h.icon}</div>
                <h4>{h.title}</h4>
                <p>{h.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* SUCCESS MODAL */}
        <Modal open={showSuccess} onCancel={() => setShowSuccess(false)} footer={null} width={450} centered>
          <div className={styles.successModal}>
            <div className={styles.successIcon}><Sparkles size={48} color="#f59e0b"/></div>
            <h2>Welcome to Premium!</h2>
            <p>Your account has been upgraded. Enjoy unlimited access to all premium features.</p>
            <Button type="primary" size="large" onClick={() => setShowSuccess(false)} block>Start Exploring</Button>
          </div>
        </Modal>
      </div>
    </ConfigProvider>
  );
}
