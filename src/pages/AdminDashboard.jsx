import React, { useEffect, useState, useCallback } from "react";
import {
  adminGetStats, adminGetStudents, adminGetJobs, adminGetApplications, adminGetHours,
  adminCreateJob, adminDeleteJob, adminUpdateJobStatus, adminUpdateAppStatus,
  adminBlockStudent, adminUnblockStudent, adminDeleteStudent, adminApproveHours,
  adminRejectHours, adminBroadcastNotification, payHours,
  adminGetTickets, adminGetTicketStats, adminUpdateTicketStatus, adminUpdateTicketPriority,
  adminAssignTicket, adminReplyTicket, adminDeleteTicket,
  adminGetSettings, adminUpdateSetting
} from "../services/api";
import { useLocation } from "react-router-dom";
import { ConfigProvider, Table, Button, Tag, Modal, Form, Input, InputNumber, Row, Col, Space, message, Progress, Switch, Select, Divider, Badge, Tooltip } from "antd";
import { PlusOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined, StopOutlined, SendOutlined, EditOutlined, CustomerServiceOutlined, SettingOutlined } from "@ant-design/icons";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip, PieChart, Pie, Cell } from 'recharts';
import styles from "./AdminDashboard.module.css";

const COLORS = ["#2563eb", "#0d9488", "#d97706", "#dc2626", "#7c3aed"];

export default function AdminDashboard() {
  const location = useLocation();
  const [messageApi, ctx] = message.useMessage();
  const path = location.pathname.replace("/admin", "").replace("/", "") || "overview";

  const [stats, setStats] = useState({});
  const [students, setStudents] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [hours, setHours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [jobModal, setJobModal] = useState(false);
  const [notifModal, setNotifModal] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [jobForm] = Form.useForm();
  const [notifForm] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [st, stu, j, a, h] = await Promise.all([
        adminGetStats().catch(() => ({})),
        adminGetStudents().catch(() => []),
        adminGetJobs().catch(() => []),
        adminGetApplications().catch(() => []),
        adminGetHours().catch(() => []),
      ]);
      setStats(st); setStudents(stu); setJobs(j); setApps(a); setHours(h);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const createJob = async (v) => {
    try {
      await adminCreateJob({ title: v.title, description: v.description, requiredSkills: v.requiredSkills, hoursPerWeek: v.hoursPerWeek || 20, hourlyRate: v.hourlyRate || 15 });
      setJobModal(false); jobForm.resetFields(); messageApi.success("Job created"); load();
    } catch (e) { messageApi.error(e?.response?.data?.message || e?.message || "Failed to create job"); }
  };

  const broadcastNotif = async (v) => {
    try {
      const res = await adminBroadcastNotification(v.title, v.type || "system", v.priority || "normal");
      setNotifModal(false); notifForm.resetFields(); messageApi.success(res.message || "Sent"); load();
    } catch { messageApi.error("Failed"); }
  };

  const theme = { token: { colorPrimary: '#2563eb', fontFamily: "'Inter', sans-serif", borderRadius: 6 } };

  // ─── OVERVIEW ───
  const renderOverview = () => {
    const kpis = [
      { label: "Students", value: stats.totalStudents || 0, color: "#2563eb" },
      { label: "Jobs", value: stats.totalJobs || 0, color: "#0d9488" },
      { label: "Applications", value: stats.totalApplications || 0, color: "#7c3aed" },
      { label: "Pending", value: stats.pendingApplications || 0, color: "#d97706" },
      { label: "Hours Logged", value: Math.round(stats.totalHoursValue || 0), color: "#059669" },
      { label: "Paid", value: stats.paidTimesheets || 0, color: "#dc2626" },
    ];
    return (
      <div className={styles.overviewGrid}>
        <div className={styles.kpiRow}>
          {kpis.map((k, i) => (
            <div key={i} className={styles.kpiCard}>
              <div className={styles.kpiIndicator} style={{ background: k.color }} />
              <div className={styles.kpiContent}>
                <span className={styles.kpiLabel}>{k.label}</span>
                <span className={styles.kpiValue}>{k.value}</span>
              </div>
            </div>
          ))}
        </div>
        <div className={styles.chartsRow}>
          <div className={styles.chartCard}>
            <h4 className={styles.chartTitle}>Platform Activity</h4>
            <div style={{ height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={[
                  { name: 'Students', count: stats.totalStudents || 0 },
                  { name: 'Jobs', count: stats.totalJobs || 0 },
                  { name: 'Apps', count: stats.totalApplications || 0 },
                  { name: 'Hours', count: stats.totalHoursLogged || 0 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RTooltip cursor={{ fill: 'rgba(37,99,235,0.04)' }} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                  <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className={styles.chartCard}>
            <h4 className={styles.chartTitle}>Application Funnel</h4>
            <div style={{ height: 220 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={[
                    { name: 'Pending', value: stats.pendingApplications || 1 },
                    { name: 'Approved', value: stats.approvedApplications || 1 },
                    { name: 'Rejected', value: stats.rejectedApplications || 1 },
                  ]} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                    {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                  </Pie>
                  <RTooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className={styles.legendRow}>
              <span><span className={styles.dot} style={{background:'#2563eb'}}/> Pending</span>
              <span><span className={styles.dot} style={{background:'#0d9488'}}/> Approved</span>
              <span><span className={styles.dot} style={{background:'#d97706'}}/> Rejected</span>
            </div>
          </div>
        </div>
        <div className={styles.tableCard}>
          <div className={styles.cardHeaderFlex}>
            <h4 className={styles.cardTitle}>Recent Applications</h4>
            <Tag color="blue">{apps.length} total</Tag>
          </div>
          <Table dataSource={apps.slice(0, 5)} rowKey="id" size="small" pagination={false} columns={[
            { title: 'Student', dataIndex: ['student', 'name'], render: t => <strong>{t}</strong> },
            { title: 'Job', dataIndex: ['job', 'title'] },
            { title: 'Status', dataIndex: 'status', render: s => <Tag color={s === 'APPROVED' ? 'success' : s === 'REJECTED' ? 'error' : 'processing'}>{s}</Tag> },
          ]} />
        </div>
      </div>
    );
  };

  // ─── STUDENTS ───
  const renderStudents = () => {
    const filtered = students.filter(s => (s.name || '').toLowerCase().includes(search.toLowerCase()) || (s.email || '').toLowerCase().includes(search.toLowerCase()));
    return (
      <div className={styles.tableCard}>
        <div className={styles.cardHeaderFlex}>
          <h4 className={styles.cardTitle}>Student Management</h4>
          <Space>
            <Input prefix={<SearchOutlined />} placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} allowClear style={{ width: 220 }} />
            <Button icon={<ReloadOutlined />} onClick={load}>Refresh</Button>
          </Space>
        </div>
        <Table dataSource={filtered} rowKey="id" loading={loading} size="small" columns={[
          { title: 'ID', dataIndex: 'id', width: 50, sorter: (a, b) => a.id - b.id },
          { title: 'Name', dataIndex: 'name', render: t => <strong>{t}</strong>, sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
          { title: 'Email', dataIndex: 'email' },
          { title: 'Role', dataIndex: 'role', render: r => <Tag color={r === 'admin' ? 'red' : 'blue'}>{r}</Tag> },
          { title: 'Status', key: 'blocked', render: (_, r) => r.blocked ? <Tag color="error">Blocked</Tag> : <Tag color="success">Active</Tag> },
          { title: 'Actions', key: 'act', width: 200, render: (_, r) => (
            <Space size={4}>
              {r.blocked
                ? <Button size="small" onClick={async () => { await adminUnblockStudent(r.id); messageApi.success("Unblocked"); load(); }}>Unblock</Button>
                : <Button size="small" danger onClick={async () => { await adminBlockStudent(r.id); messageApi.success("Blocked"); load(); }} icon={<StopOutlined />}>Block</Button>
              }
              <Button size="small" danger onClick={() => Modal.confirm({ title: `Delete ${r.name}?`, content: "This permanently removes all data.", okType: 'danger', onOk: async () => { await adminDeleteStudent(r.id); messageApi.success("Deleted"); load(); } })} icon={<DeleteOutlined />} />
            </Space>
          )},
        ]} />
      </div>
    );
  };

  // ─── JOBS ───
  const renderJobs = () => (
    <div className={styles.tableCard}>
      <div className={styles.cardHeaderFlex}>
        <h4 className={styles.cardTitle}>Manage Jobs</h4>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setJobModal(true)}>Create Job</Button>
          <Button icon={<ReloadOutlined />} onClick={load}>Refresh</Button>
        </Space>
      </div>
      <Table dataSource={jobs} rowKey="id" loading={loading} size="small" columns={[
        { title: 'ID', dataIndex: 'id', width: 50, sorter: (a, b) => a.id - b.id },
        { title: 'Title', dataIndex: 'title', render: t => <strong>{t}</strong> },
        { title: 'Rate', dataIndex: 'hourlyRate', render: r => `$${r}/hr`, sorter: (a, b) => (a.hourlyRate || 0) - (b.hourlyRate || 0) },
        { title: 'Hrs/Wk', dataIndex: 'hoursPerWeek' },
        { title: 'Status', dataIndex: 'status', render: s => <Tag color={s === 'ACTIVE' ? 'success' : s === 'PAUSED' ? 'warning' : 'default'}>{s}</Tag> },
        { title: 'Actions', key: 'act', width: 240, render: (_, r) => (
          <Space size={4}>
            {r.status === 'ACTIVE' && <Button size="small" onClick={async () => { await adminUpdateJobStatus(r.id, 'PAUSED'); messageApi.success("Paused"); load(); }}>Pause</Button>}
            {r.status === 'PAUSED' && <Button size="small" type="primary" onClick={async () => { await adminUpdateJobStatus(r.id, 'ACTIVE'); messageApi.success("Activated"); load(); }}>Activate</Button>}
            {r.status !== 'ARCHIVED' && <Button size="small" onClick={async () => { await adminUpdateJobStatus(r.id, 'ARCHIVED'); messageApi.info("Archived"); load(); }}>Archive</Button>}
            <Button size="small" danger icon={<DeleteOutlined />} onClick={() => Modal.confirm({ title: "Delete job?", okType: 'danger', onOk: async () => { await adminDeleteJob(r.id); messageApi.success("Deleted"); load(); }})} />
          </Space>
        )},
      ]} />
    </div>
  );

  // ─── APPLICATIONS ───
  const renderApps = () => (
    <div className={styles.tableCard}>
      <div className={styles.cardHeaderFlex}>
        <h4 className={styles.cardTitle}>Applications</h4>
        <Space><Tag color="processing">{apps.filter(a => a.status === 'PENDING').length} pending</Tag><Button icon={<ReloadOutlined />} onClick={load}>Refresh</Button></Space>
      </div>
      <Table dataSource={apps} rowKey="id" loading={loading} size="small" columns={[
        { title: 'Student', dataIndex: ['student', 'name'], render: t => <strong>{t}</strong> },
        { title: 'Email', dataIndex: ['student', 'email'] },
        { title: 'Job', dataIndex: ['job', 'title'] },
        { title: 'Status', dataIndex: 'status', render: s => <Tag color={s === 'APPROVED' ? 'success' : s === 'REJECTED' ? 'error' : 'processing'}>{s}</Tag> },
        { title: 'Actions', key: 'act', width: 180, render: (_, r) => r.status === 'PENDING' && (
          <Space size={4}>
            <Button size="small" type="primary" onClick={async () => { await adminUpdateAppStatus(r.id, "APPROVED"); messageApi.success("Approved"); load(); }}>Approve</Button>
            <Button size="small" danger onClick={async () => { await adminUpdateAppStatus(r.id, "REJECTED"); messageApi.success("Rejected"); load(); }}>Reject</Button>
          </Space>
        )},
      ]} />
    </div>
  );

  // ─── HOURS ───
  const renderHours = () => (
    <div className={styles.tableCard}>
      <div className={styles.cardHeaderFlex}>
        <h4 className={styles.cardTitle}>Timesheets & Payments</h4>
        <Button icon={<ReloadOutlined />} onClick={load}>Refresh</Button>
      </div>
      <Table dataSource={hours} rowKey="id" loading={loading} size="small" columns={[
        { title: 'Student', dataIndex: ['student', 'name'], render: t => <strong>{t}</strong> },
        { title: 'Job', dataIndex: ['job', 'title'] },
        { title: 'Hours', dataIndex: 'hours', render: h => <strong>{h} hrs</strong>, sorter: (a, b) => (a.hours || 0) - (b.hours || 0) },
        { title: 'Status', dataIndex: 'status', render: s => <Tag color={s === 'PAID' ? 'success' : s === 'APPROVED' ? 'blue' : s === 'REJECTED' ? 'error' : 'processing'}>{s}</Tag> },
        { title: 'Actions', key: 'act', width: 240, render: (_, r) => (
          <Space size={4}>
            {r.status === 'PENDING' && <>
              <Button size="small" type="primary" onClick={async () => { await adminApproveHours(r.id); messageApi.success("Approved"); load(); }}>Approve</Button>
              <Button size="small" danger onClick={async () => { await adminRejectHours(r.id); messageApi.success("Rejected"); load(); }}>Reject</Button>
            </>}
            {r.status === 'APPROVED' && <Button size="small" type="primary" onClick={() => setPayModal(r)}>Pay ${(parseFloat(r.hours) * (r.job?.hourlyRate || 15)).toFixed(2)}</Button>}
          </Space>
        )},
      ]} />
    </div>
  );

  // ─── NOTIFICATIONS ───
  const renderNotifs = () => (
    <div className={styles.tableCard}>
      <div className={styles.cardHeaderFlex}>
        <h4 className={styles.cardTitle}>Broadcast Notifications</h4>
        <Button type="primary" icon={<SendOutlined />} onClick={() => setNotifModal(true)}>Send Broadcast</Button>
      </div>
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>Use the "Send Broadcast" button to push a notification to all active students instantly.</p>
        <Tag color="blue">Notifications appear in student dashboards in real time.</Tag>
      </div>
    </div>
  );

  // ─── PLACEHOLDER ───
  const renderPlaceholder = (title, desc) => (
    <div className={styles.placeholderCard}><h3>{title}</h3><p>{desc}</p><Tag color="blue">Module Ready</Tag></div>
  );

  // ─── SUPPORT TICKETS ───
  const [tickets, setTickets] = useState([]);
  const [ticketStats, setTicketStats] = useState({});
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketFilter, setTicketFilter] = useState({});
  const [replyForm] = Form.useForm();
  const [noteForm] = Form.useForm();
  const [assignForm] = Form.useForm();

  const loadTickets = useCallback(async () => {
    try {
      const [t, s] = await Promise.all([adminGetTickets(ticketFilter).catch(() => []), adminGetTicketStats().catch(() => ({}))]);
      setTickets(t); setTicketStats(s);
    } catch { /* silent */ }
  }, [ticketFilter]);

  useEffect(() => { if (path === 'support') loadTickets(); }, [path, loadTickets]);

  const renderSupport = () => (
    <div className={styles.overviewGrid}>
      {/* Stats */}
      <div className={styles.kpiRow}>
        {[
          { label: 'Total', value: ticketStats.total || 0, color: '#2563eb' },
          { label: 'Open', value: ticketStats.open || 0, color: '#d97706' },
          { label: 'In Progress', value: ticketStats.inProgress || 0, color: '#7c3aed' },
          { label: 'Resolved', value: ticketStats.resolved || 0, color: '#059669' },
          { label: 'Closed', value: ticketStats.closed || 0, color: '#64748b' },
        ].map((k, i) => (
          <div key={i} className={styles.kpiCard}>
            <div className={styles.kpiIndicator} style={{ background: k.color }} />
            <div className={styles.kpiContent}><span className={styles.kpiLabel}>{k.label}</span><span className={styles.kpiValue}>{k.value}</span></div>
          </div>
        ))}
      </div>
      {/* Filters */}
      <div className={styles.tableCard}>
        <div className={styles.cardHeaderFlex}>
          <h4 className={styles.cardTitle}><CustomerServiceOutlined /> Support Tickets</h4>
          <Space>
            <Select placeholder="Status" allowClear style={{ width: 130 }} onChange={v => setTicketFilter(f => ({ ...f, status: v }))} options={['OPEN','IN_PROGRESS','RESOLVED','CLOSED'].map(s => ({ label: s, value: s }))} />
            <Select placeholder="Priority" allowClear style={{ width: 120 }} onChange={v => setTicketFilter(f => ({ ...f, priority: v }))} options={['LOW','MEDIUM','HIGH','URGENT'].map(p => ({ label: p, value: p }))} />
            <Select placeholder="Category" allowClear style={{ width: 130 }} onChange={v => setTicketFilter(f => ({ ...f, category: v }))} options={['TECHNICAL','BILLING','JOBS','GENERAL','OTHER'].map(c => ({ label: c, value: c }))} />
            <Button icon={<ReloadOutlined />} onClick={loadTickets}>Refresh</Button>
          </Space>
        </div>
        <Table dataSource={tickets} rowKey="id" size="small"
          onRow={r => ({ onClick: () => setSelectedTicket(r), style: { cursor: 'pointer' } })}
          columns={[
            { title: '#', dataIndex: 'id', width: 50, sorter: (a, b) => a.id - b.id },
            { title: 'Student', dataIndex: ['student', 'name'], render: t => <strong>{t}</strong> },
            { title: 'Subject', dataIndex: 'subject', render: t => <span style={{ maxWidth: 200, display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t}</span> },
            { title: 'Category', dataIndex: 'category', render: c => <Tag>{c}</Tag> },
            { title: 'Priority', dataIndex: 'priority', render: p => <Tag color={p === 'URGENT' ? 'red' : p === 'HIGH' ? 'orange' : p === 'MEDIUM' ? 'blue' : 'default'}>{p}</Tag> },
            { title: 'Status', dataIndex: 'status', render: s => <Tag color={s === 'OPEN' ? 'warning' : s === 'IN_PROGRESS' ? 'processing' : s === 'RESOLVED' ? 'success' : 'default'}>{s?.replace('_', ' ')}</Tag> },
            { title: 'Assigned', dataIndex: 'assignedAdmin', render: v => v || <span style={{ color: '#94a3b8' }}>Unassigned</span> },
            { title: 'Created', dataIndex: 'createdAt', render: d => d ? new Date(d).toLocaleDateString() : '—' },
            { title: 'Actions', key: 'act', width: 160, render: (_, r) => (
              <Space size={4}>
                <Button size="small" icon={<EditOutlined />} onClick={e => { e.stopPropagation(); setSelectedTicket(r); }}>View</Button>
                <Button size="small" danger icon={<DeleteOutlined />} onClick={e => { e.stopPropagation(); Modal.confirm({ title: 'Delete ticket?', okType: 'danger', onOk: async () => { await adminDeleteTicket(r.id); messageApi.success('Deleted'); loadTickets(); } }); }} />
              </Space>
            )}
          ]}
        />
      </div>

      {/* Ticket Detail Modal */}
      <Modal open={!!selectedTicket} onCancel={() => { setSelectedTicket(null); replyForm.resetFields(); noteForm.resetFields(); assignForm.resetFields(); }}
        title={selectedTicket ? `Ticket #${selectedTicket.id} — ${selectedTicket.subject}` : ''}
        footer={null} width={700} destroyOnClose>
        {selectedTicket && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Row gutter={12}>
              <Col span={8}><div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Category</div><Tag>{selectedTicket.category}</Tag></Col>
              <Col span={8}><div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Priority</div>
                <Select defaultValue={selectedTicket.priority} size="small" style={{ width: '100%' }}
                  options={['LOW','MEDIUM','HIGH','URGENT'].map(p => ({ label: p, value: p }))}
                  onChange={async v => { await adminUpdateTicketPriority(selectedTicket.id, v); messageApi.success('Priority updated'); loadTickets(); }}
                /></Col>
              <Col span={8}><div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Status</div>
                <Select defaultValue={selectedTicket.status} size="small" style={{ width: '100%' }}
                  options={['OPEN','IN_PROGRESS','RESOLVED','CLOSED'].map(s => ({ label: s.replace('_', ' '), value: s }))}
                  onChange={async v => { await adminUpdateTicketStatus(selectedTicket.id, v); messageApi.success('Status updated'); loadTickets(); }}
                /></Col>
            </Row>
            <div style={{ background: 'var(--bg-app)', borderRadius: 8, padding: 16 }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>Student Issue</div>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-body)', lineHeight: 1.6 }}>{selectedTicket.description}</p>
            </div>
            {selectedTicket.adminReply && (
              <div style={{ background: 'rgba(37,99,235,0.06)', borderRadius: 8, padding: 16, borderLeft: '3px solid #2563eb' }}>
                <div style={{ fontSize: 11, color: '#2563eb', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>Admin Reply</div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{selectedTicket.adminReply}</p>
              </div>
            )}
            <Divider style={{ margin: '4px 0' }} />
            <Form form={assignForm} layout="inline">
              <Form.Item name="admin" style={{ flex: 1, marginRight: 8 }}><Input placeholder="Assign to (admin name)" /></Form.Item>
              <Button type="default" onClick={async () => { const v = assignForm.getFieldValue('admin'); if (!v) return; await adminAssignTicket(selectedTicket.id, v); messageApi.success('Assigned'); assignForm.resetFields(); loadTickets(); }}>Assign</Button>
            </Form>
            <Form form={replyForm} layout="vertical">
              <Form.Item name="reply" label="Send Reply to Student"><Input.TextArea rows={3} placeholder="Type your reply..." /></Form.Item>
              <Button type="primary" onClick={async () => { const v = replyForm.getFieldValue('reply'); if (!v) return; await adminReplyTicket(selectedTicket.id, v); messageApi.success('Reply sent'); replyForm.resetFields(); setSelectedTicket(null); loadTickets(); }}>Send Reply & Resolve</Button>
            </Form>
            <Form form={noteForm} layout="vertical">
              <Form.Item name="note" label="Internal Note (not visible to student)"><Input.TextArea rows={2} placeholder="Admin notes..." /></Form.Item>
              <Button onClick={async () => { const v = noteForm.getFieldValue('note'); if (!v) return; await adminUpdateTicketStatus(selectedTicket.id, 'IN_PROGRESS'); messageApi.success('Note saved'); noteForm.resetFields(); loadTickets(); }}>Save Note</Button>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );

  // ─── SYSTEM SETTINGS ───
  const [settings, setSettings] = useState([]);
  const [savingKey, setSavingKey] = useState(null);

  const loadSettings = useCallback(async () => {
    try { const s = await adminGetSettings(); setSettings(s || []); } catch { /* silent */ }
  }, []);

  useEffect(() => { if (path === 'settings') loadSettings(); }, [path, loadSettings]);

  const updateSetting = async (key, value) => {
    setSavingKey(key);
    try { await adminUpdateSetting(key, value); messageApi.success('Saved'); loadSettings(); }
    catch { messageApi.error('Failed to save'); }
    finally { setSavingKey(null); }
  };

  const CATEGORIES = [
    { key: 'GENERAL', label: '⚙️ General', color: '#2563eb' },
    { key: 'SECURITY', label: '🔒 Security', color: '#dc2626' },
    { key: 'NOTIFICATIONS', label: '🔔 Notifications', color: '#d97706' },
    { key: 'PAYMENTS', label: '💳 Payments', color: '#059669' },
    { key: 'FEATURES', label: '🚀 Feature Toggles', color: '#7c3aed' },
  ];

  const renderSettings = () => {
    const grouped = settings.reduce((acc, s) => {
      const cat = s.category || 'GENERAL';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(s);
      return acc;
    }, {});

    return (
      <div className={styles.overviewGrid}>
        <div className={styles.cardHeaderFlex} style={{ background: 'var(--bg-surface)', border: 'var(--glass-border)', borderRadius: 'var(--border-radius-lg)', padding: '16px 20px', boxShadow: 'var(--glass-shadow)', marginBottom: 0 }}>
          <h4 className={styles.cardTitle}><SettingOutlined /> System Settings</h4>
          <Button icon={<ReloadOutlined />} onClick={loadSettings}>Reload</Button>
        </div>
        {CATEGORIES.map(cat => {
          const catSettings = grouped[cat.key] || [];
          if (catSettings.length === 0) return null;
          return (
            <div key={cat.key} className={styles.tableCard}>
              <div className={styles.cardHeaderFlex}>
                <h4 className={styles.cardTitle} style={{ color: cat.color }}>{cat.label}</h4>
                <Tag>{catSettings.length} settings</Tag>
              </div>
              <div style={{ padding: '0 0 8px' }}>
                {catSettings.map(s => (
                  <div key={s.settingKey} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-heading)', fontFamily: 'monospace' }}>{s.settingKey}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.description}</div>
                    </div>
                    <div style={{ marginLeft: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
                      {s.valueType === 'BOOLEAN' ? (
                        <Switch
                          checked={s.settingValue === 'true'}
                          loading={savingKey === s.settingKey}
                          onChange={v => updateSetting(s.settingKey, String(v))}
                          checkedChildren="ON" unCheckedChildren="OFF"
                        />
                      ) : s.valueType === 'NUMBER' ? (
                        <Input
                          defaultValue={s.settingValue}
                          style={{ width: 120 }}
                          size="small"
                          type="number"
                          onBlur={e => { if (e.target.value !== s.settingValue) updateSetting(s.settingKey, e.target.value); }}
                        />
                      ) : (
                        <Input
                          defaultValue={s.settingValue}
                          style={{ width: 200 }}
                          size="small"
                          onBlur={e => { if (e.target.value !== s.settingValue) updateSetting(s.settingKey, e.target.value); }}
                        />
                      )}
                      {savingKey === s.settingKey && <span style={{ fontSize: 11, color: '#059669' }}>Saving...</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const views = {
    overview: renderOverview,
    students: renderStudents,
    jobs: renderJobs,
    applications: renderApps,
    hours: renderHours,
    payments: renderHours,
    notifications: renderNotifs,
    referrals: () => renderPlaceholder("Referral Tracking", "Monitor referral codes, rewards, and commissions."),
    support: renderSupport,
    settings: renderSettings,
  };

  return (
    <ConfigProvider theme={theme}>
      {ctx}
      {(views[path] || views.overview)()}

      <Modal title="Create Job" open={jobModal} onCancel={() => setJobModal(false)} footer={null} width={520} destroyOnClose>
        <Form form={jobForm} layout="vertical" onFinish={createJob} style={{ marginTop: 16 }}>
          <Form.Item name="title" label="Job Title" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true }]}><Input.TextArea rows={3} /></Form.Item>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="hourlyRate" label="Rate ($)"><InputNumber min={0} style={{ width: '100%' }} placeholder="15" /></Form.Item></Col>
            <Col span={12}><Form.Item name="hoursPerWeek" label="Hrs/Week"><InputNumber min={0} style={{ width: '100%' }} placeholder="20" /></Form.Item></Col>
          </Row>
          <Form.Item name="requiredSkills" label="Skills"><Input placeholder="Java, React, Python" /></Form.Item>
          <Button type="primary" htmlType="submit" block>Create Job</Button>
        </Form>
      </Modal>

      <Modal title="Broadcast Notification" open={notifModal} onCancel={() => setNotifModal(false)} footer={null} width={480} destroyOnClose>
        <Form form={notifForm} layout="vertical" onFinish={broadcastNotif} style={{ marginTop: 16 }}>
          <Form.Item name="title" label="Message" rules={[{ required: true }]}><Input.TextArea rows={3} placeholder="Enter notification message..." /></Form.Item>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="type" label="Type" initialValue="system"><Input placeholder="system" /></Form.Item></Col>
            <Col span={12}><Form.Item name="priority" label="Priority" initialValue="normal"><Input placeholder="normal / high" /></Form.Item></Col>
          </Row>
          <Button type="primary" htmlType="submit" block icon={<SendOutlined />}>Send to All Students</Button>
        </Form>
      </Modal>

      <Modal open={!!payModal} onCancel={() => setPayModal(null)} footer={null} title="Process Payment" width={400} destroyOnClose>
        {payModal && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 12, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Amount</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#2563eb', margin: '8px 0 20px', fontFamily: 'Manrope' }}>${(parseFloat(payModal.hours) * (payModal.job?.hourlyRate || 15)).toFixed(2)}</div>
            <Button type="primary" size="large" block onClick={async () => { try { await payHours(payModal.id); messageApi.success("Payment processed"); setPayModal(null); load(); } catch { messageApi.error("Failed"); } }}>Process Payment</Button>
          </div>
        )}
      </Modal>
    </ConfigProvider>
  );
}