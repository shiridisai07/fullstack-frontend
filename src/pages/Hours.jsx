import React, { useEffect, useState } from "react";
import { getStudentApps, addHours, getStudentHours } from "../services/api";
import { ConfigProvider, Table, Progress, Button, Form, Select, InputNumber, Alert, Tag } from "antd";
import styles from "./Hours.module.css";

const { Option } = Select;

export default function Hours() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [apps, setApps] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    if (!user) return;
    try {
      const [appsData, hoursData] = await Promise.all([getStudentApps(user.id), getStudentHours(user.id)]);
      setApps(appsData || []); 
      setRecords(hoursData || []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (values) => {
    setLoading(true);
    try {
      await addHours(user.id, values.jobId, values.hours);
      form.resetFields();
      alert("Time block successfully processed."); 
      load();
    } catch { 
      alert("Failed to log time block."); 
    } finally { 
      setLoading(false); 
    }
  };

  const totalLogged = records.reduce((s, r) => s + parseFloat(r.hours || 0), 0);
  const approvedApps = apps.filter(a => a.status === 'APPROVED');

  const themeConfig = {
    token: { colorPrimary: '#2563eb', fontFamily: "'Inter', sans-serif" }
  };

  const columns = [
    { title: 'Job', dataIndex: ['job', 'title'], key: 'job', render: t => <strong style={{color: '#2563eb'}}>{t}</strong> },
    { title: 'Hours', dataIndex: 'hours', key: 'hours' },
    { title: 'Date Submitted', dataIndex: 'date', key: 'date', render: d => new Date(d || Date.now()).toLocaleDateString() },
    { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={s === 'APPROVED' ? 'blue' : (s==='PAID' ? 'success' : 'processing')}>{s}</Tag> }
  ];

  return (
    <ConfigProvider theme={themeConfig}>
      <div className={styles.hoursGrid}>
        
        {/* Left: Input Form */}
        <div className={styles.inputCard}>
          <h3 className={styles.cardTitle}>Submit Timesheet</h3>
          {approvedApps.length === 0 ? (
            <Alert message="You need an approved job application before logging hours." type="warning" showIcon />
          ) : (
            <Form form={form} layout="vertical" onFinish={handleAdd}>
              <Form.Item name="jobId" label="Select Job Deployment" rules={[{ required: true }]}>
                <Select placeholder="Choose an active job">
                  {approvedApps.map((a) => (
                    <Option key={a.job.id} value={a.job.id}>{a.job.title}</Option>
                  ))}
                </Select>
              </Form.Item>
              
              <Form.Item name="hours" label="Hours Worked" rules={[{ required: true }]}>
                <InputNumber min={0.5} max={40} step={0.5} style={{ width: '100%' }} placeholder="e.g., 4.5" />
              </Form.Item>
              
              <Button type="primary" htmlType="submit" loading={loading} style={{ width: '100%', marginTop: '8px' }}>
                Submit Hours
              </Button>
            </Form>
          )}
        </div>

        {/* Right: Circular Progress Metric */}
        <div className={styles.metricCard}>
           <h3 className={styles.cardTitle}>Semester Overview</h3>
           <div className={styles.metricBody}>
              <div className={styles.metricStats}>
                 <div className={styles.statRow}>
                    <span>Total Target Hours</span>
                    <strong>120 hrs</strong>
                 </div>
                 <div className={styles.statRow}>
                    <span>Pending Approval</span>
                    <strong style={{color: '#f59e0b'}}>{records.filter(r => r.status === 'PENDING').reduce((s, r) => s + parseFloat(r.hours), 0)} hrs</strong>
                 </div>
                 <div className={styles.statRow}>
                    <span>Approved & Paid</span>
                    <strong style={{color: '#10b981'}}>{records.filter(r => r.status === 'PAID').reduce((s, r) => s + parseFloat(r.hours), 0)} hrs</strong>
                 </div>
              </div>
              
              <div className={styles.donutChartWrapper}>
                 <Progress 
                    type="circle" 
                    percent={Math.min(Math.round((totalLogged / 120) * 100), 100)} 
                    strokeColor="#2563eb"
                    size={130}
                    strokeWidth={8}
                    format={(percent) => (
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '24px', fontWeight: 700, color: '#111827' }}>{totalLogged}</span>
                        <span style={{ fontSize: '12px', color: '#6b7280' }}>/ 120 hrs</span>
                      </div>
                    )}
                 />
              </div>
           </div>
        </div>

        {/* Bottom: Table */}
        <div className={styles.tableCard}>
          <h3 className={styles.cardTitle} style={{padding: '20px 24px', margin: 0, borderBottom: '1px solid #e5e7eb'}}>Timesheet History</h3>
          <Table 
             dataSource={records} 
             columns={columns} 
             rowKey="id" 
             className={styles.customTable}
             pagination={{ pageSize: 5 }}
          />
        </div>

      </div>
    </ConfigProvider>
  );
}