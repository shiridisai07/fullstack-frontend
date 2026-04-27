import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Sparkles, ArrowLeft } from "lucide-react";
import styles from "./ComingSoon.module.css";

export default function ComingSoon() {
  const location = useLocation();
  const pageName = location.pathname.split("/").pop().replace(/-/g, " ");

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.iconWrapper}>
          <Sparkles size={48} className={styles.icon} />
        </div>
        <h1 className={styles.title}>
          <span style={{ textTransform: "capitalize" }}>{pageName}</span> is Coming Soon!
        </h1>
        <p className={styles.subtitle}>
          We're working hard to bring you this premium feature. Stay tuned for the next major update!
        </p>
        <Link to="/student" className={styles.backBtn}>
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
