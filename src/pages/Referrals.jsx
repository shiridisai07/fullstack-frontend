import React, { useState, useEffect } from "react";
import { ConfigProvider, Button, Input, Tag, Progress, Tooltip, message, Spin, Empty } from "antd";
import { Users, Copy, Gift, Share2, Trophy, CheckCircle, Clock, Star, TrendingUp, Send } from "lucide-react";
import { getReferrals, getReferralStats, createReferral } from "../services/api";
import styles from "./Referrals.module.css";

export default function Referrals() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [messageApi, contextHolder] = message.useMessage();
  const [referrals, setReferrals] = useState([]);
  const [stats, setStats] = useState({ totalInvited: 0, signedUp: 0, totalEarned: 0 });
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [sending, setSending] = useState(false);

  const REFERRAL_CODE = `SKILLB-${user?.id || '000'}`;
  const REFERRAL_LINK = `https://skillbridge.app/join?ref=${REFERRAL_CODE}`;

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [refs, st] = await Promise.all([
        getReferrals(user.id).catch(() => []),
        getReferralStats(user.id).catch(() => ({ totalInvited: 0, signedUp: 0, totalEarned: 0 }))
      ]);
      setReferrals(refs || []);
      setStats(st || {});
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !inviteEmail.includes('@')) return messageApi.warning("Enter a valid email");
    setSending(true);
    try {
      await createReferral(user.id, inviteEmail.trim());
      messageApi.success("Referral sent!");
      setInviteEmail("");
      loadData();
    } catch (e) {
      messageApi.error(e.message || "Failed to send referral");
    } finally { setSending(false); }
  };

  const copyLink = () => { navigator.clipboard.writeText(REFERRAL_LINK); messageApi.success("Referral link copied!"); };
  const copyCode = () => { navigator.clipboard.writeText(REFERRAL_CODE); messageApi.success("Referral code copied!"); };

  const totalReferred = stats.totalInvited || referrals.length;
  const signedUp = stats.signedUp || 0;
  const earned = stats.totalEarned || 0;

  const tiers = [
    { name: "Starter", min: 0, max: 3, reward: "$5 per referral" },
    { name: "Connector", min: 3, max: 10, reward: "$10 per referral + Badge" },
    { name: "Ambassador", min: 10, max: 25, reward: "$15 per referral + Premium Trial" },
    { name: "Champion", min: 25, max: 100, reward: "$20 per referral + Free Premium" },
  ];

  const currentTier = tiers.find(t => totalReferred >= t.min && totalReferred < t.max) || tiers[0];
  const tierProgress = currentTier.max > currentTier.min
    ? Math.round(((totalReferred - currentTier.min) / (currentTier.max - currentTier.min)) * 100) : 0;

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spin size="large" /></div>;

  return (
    <ConfigProvider theme={themeConfig}>
      {contextHolder}
      <div className={styles.container}>

        {/* HERO */}
        <div className={styles.heroBar}>
          <div className={styles.heroContent}>
            <h1 className={styles.pageTitle}><Gift size={28}/> Referral Program</h1>
            <p className={styles.pageSubtitle}>Invite friends, earn rewards, and unlock premium features together.</p>
          </div>
        </div>

        {/* STATS */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}><Users size={24} color="#3b82f6"/><div className={styles.statInfo}><strong>{totalReferred}</strong><span>Invited</span></div></div>
          <div className={styles.statCard}><CheckCircle size={24} color="#10b981"/><div className={styles.statInfo}><strong>{signedUp}</strong><span>Signed Up</span></div></div>
          <div className={styles.statCard}><Star size={24} color="#f59e0b"/><div className={styles.statInfo}><strong>${earned}</strong><span>Earned</span></div></div>
          <div className={styles.statCard}><Trophy size={24} color="#8b5cf6"/><div className={styles.statInfo}><strong>{currentTier.name}</strong><span>Current Tier</span></div></div>
        </div>

        <div className={styles.mainGrid}>
          {/* LEFT: Link & Invites */}
          <div className={styles.leftCol}>

            {/* REFERRAL LINK */}
            <div className={styles.glassCard}>
              <h3 className={styles.cardTitle}>Your Referral Link</h3>
              <div className={styles.linkBox}>
                <Input value={REFERRAL_LINK} readOnly className={styles.linkInput}/>
                <Button type="primary" icon={<Copy size={16}/>} onClick={copyLink}>Copy Link</Button>
              </div>
              <div className={styles.codeRow}>
                <span className={styles.codeLabel}>Code:</span>
                <code className={styles.codeValue}>{REFERRAL_CODE}</code>
                <Button type="text" size="small" icon={<Copy size={14}/>} onClick={copyCode}>Copy</Button>
              </div>
              {/* Invite by email */}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <Input placeholder="Enter friend's email..." value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} onPressEnter={handleInvite} />
                <Button type="primary" icon={<Send size={16}/>} loading={sending} onClick={handleInvite}>Invite</Button>
              </div>
            </div>

            {/* INVITED USERS */}
            <div className={styles.glassCard}>
              <h3 className={styles.cardTitle}>Invited Users</h3>
              {referrals.length === 0 ? (
                <Empty description="No referrals yet. Start inviting!" style={{ padding: 20 }} />
              ) : (
                <div className={styles.inviteList}>
                  {referrals.map(u => (
                    <div key={u.id} className={styles.inviteItem}>
                      <div className={styles.inviteAvatar}>{(u.referredEmail || '??').substring(0, 2).toUpperCase()}</div>
                      <div className={styles.inviteInfo}>
                        <span className={styles.inviteName}>{u.referredEmail}</span>
                        <span className={styles.inviteEmail}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                      <div className={styles.inviteStatus}>
                        <Tag color={u.status === 'SIGNED_UP' ? 'success' : 'processing'} icon={u.status === 'SIGNED_UP' ? <CheckCircle size={12}/> : <Clock size={12}/>}>
                          {u.status === 'SIGNED_UP' ? 'Signed Up' : 'Pending'}
                        </Tag>
                      </div>
                      <div className={styles.inviteReward}>
                        <span className={styles.rewardVal}>{u.rewardAmount > 0 ? `$${u.rewardAmount}` : '—'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Tiers & Progress */}
          <div className={styles.rightCol}>
            <div className={styles.glassCard}>
              <h3 className={styles.cardTitle}><TrendingUp size={20}/> Tier Progress</h3>
              <div className={styles.currentTier}>
                <span className={styles.tierName}>{currentTier.name}</span>
                <span className={styles.tierReward}>{currentTier.reward}</span>
              </div>
              <Progress percent={tierProgress} strokeColor={{ '0%': '#3b82f6', '100%': '#8b5cf6' }} />
              <span className={styles.tierHint}>{Math.max(0, currentTier.max - totalReferred)} more referrals to next tier</span>

              <div className={styles.tierList}>
                {tiers.map((t, i) => (
                  <div key={i} className={`${styles.tierItem} ${totalReferred >= t.min ? styles.tierReached : ""}`}>
                    <div className={styles.tierDot} style={{ background: totalReferred >= t.max ? "#10b981" : totalReferred >= t.min ? "#3b82f6" : "#e2e8f0" }}></div>
                    <div className={styles.tierItemInfo}>
                      <span className={styles.tierItemName}>{t.name}</span>
                      <span className={styles.tierItemReq}>{t.min}+ referrals</span>
                    </div>
                    <span className={styles.tierItemReward}>{t.reward}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
}
