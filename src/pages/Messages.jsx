import React, { useState, useRef, useEffect } from "react";
import { ConfigProvider, Input, Button, Badge, Tooltip, Spin, Empty, message } from "antd";
import { MessageSquare, Search, Send, Paperclip, Image, Pin, Check, CheckCheck, Circle } from "lucide-react";
import { getConversationList, getConversation, sendMessage as sendMsgApi, markMessageRead, getStudents } from "../services/api";
import styles from "./Messages.module.css";

export default function Messages() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [conversations, setConversations] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [newMsg, setNewMsg] = useState("");
  const [msgs, setMsgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);
  const [messageApi, contextHolder] = message.useMessage();

  const loadConversations = async () => {
    if (!user) return;
    try {
      const [convos, users] = await Promise.all([
        getConversationList(user.id).catch(() => []),
        getStudents().catch(() => []),
      ]);
      setConversations(convos || []);
      setAllUsers((users || []).filter(u => u.id !== user.id));
      if (!activeChat && convos && convos.length > 0) setActiveChat(convos[0].partnerId);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  const loadMessages = async (partnerId) => {
    if (!user || !partnerId) return;
    try {
      const data = await getConversation(user.id, partnerId);
      setMsgs(data || []);
    } catch { setMsgs([]); }
  };

  useEffect(() => { loadConversations(); }, []);
  useEffect(() => { if (activeChat) loadMessages(activeChat); }, [activeChat]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  // Auto-refresh messages
  useEffect(() => {
    if (!activeChat) return;
    const interval = setInterval(() => loadMessages(activeChat), 5000);
    return () => clearInterval(interval);
  }, [activeChat]);

  const handleSend = async () => {
    if (!newMsg.trim() || !activeChat) return;
    setSending(true);
    try {
      await sendMsgApi(user.id, activeChat, newMsg.trim());
      setNewMsg("");
      loadMessages(activeChat);
      loadConversations();
    } catch (e) { messageApi.error(e.message || "Failed to send"); }
    finally { setSending(false); }
  };

  const startNewChat = (partnerId) => {
    setActiveChat(partnerId);
    if (!conversations.find(c => c.partnerId === partnerId)) {
      setConversations(prev => [{ partnerId, partnerName: allUsers.find(u => u.id === partnerId)?.name || 'User', lastMessage: '', unreadCount: 0 }, ...prev]);
    }
  };

  const activeConvo = conversations.find(c => c.partnerId === activeChat);
  const filteredConvos = conversations.filter(c => (c.partnerName || '').toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredUsers = searchTerm ? allUsers.filter(u => (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) && !conversations.find(c => c.partnerId === u.id)) : [];

  const themeConfig = { token: { colorPrimary: "#2563eb", fontFamily: "'Inter', sans-serif" } };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spin size="large" /></div>;

  return (
    <ConfigProvider theme={themeConfig}>
      {contextHolder}
      <div className={styles.container}>
        {/* SIDEBAR */}
        <div className={styles.chatSidebar}>
          <div className={styles.sidebarHeader}>
            <h2 className={styles.sidebarTitle}><MessageSquare size={22}/> Messages</h2>
          </div>
          <div className={styles.searchBox}>
            <Input prefix={<Search size={16} color="#94a3b8"/>} placeholder="Search or start new chat..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} allowClear />
          </div>
          <div className={styles.convoList}>
            {filteredConvos.map(c => (
              <div key={c.partnerId} className={`${styles.convoItem} ${activeChat === c.partnerId ? styles.convoActive : ""}`} onClick={() => setActiveChat(c.partnerId)}>
                <div className={styles.convoAvatar}>
                  {(c.partnerName || '??').split(" ").map(n => n[0]).join("").substring(0, 2)}
                </div>
                <div className={styles.convoInfo}>
                  <div className={styles.convoNameRow}>
                    <span className={styles.convoName}>{c.partnerName}</span>
                  </div>
                  <span className={styles.convoRole}>{c.partnerRole || 'User'}</span>
                  <span className={styles.convoPreview}>{c.lastMessage || 'No messages yet'}</span>
                </div>
                <div className={styles.convoMeta}>
                  <span className={styles.convoTime}>{c.lastMessageTime ? new Date(c.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                  {c.unreadCount > 0 && <Badge count={c.unreadCount} className={styles.unreadBadge}/>}
                </div>
              </div>
            ))}
            {/* Show matching users not in conversations */}
            {filteredUsers.length > 0 && (
              <>
                <div style={{ padding: '8px 16px', fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Start New Chat</div>
                {filteredUsers.slice(0, 5).map(u => (
                  <div key={u.id} className={styles.convoItem} onClick={() => startNewChat(u.id)} style={{ cursor: 'pointer' }}>
                    <div className={styles.convoAvatar}>{(u.name || '??').split(" ").map(n => n[0]).join("").substring(0, 2)}</div>
                    <div className={styles.convoInfo}>
                      <span className={styles.convoName}>{u.name}</span>
                      <span className={styles.convoRole}>{u.email}</span>
                    </div>
                  </div>
                ))}
              </>
            )}
            {filteredConvos.length === 0 && filteredUsers.length === 0 && <Empty description="No conversations" style={{ padding: 20 }} />}
          </div>
        </div>

        {/* CHAT PANEL */}
        <div className={styles.chatPanel}>
          {activeChat ? (
            <>
              <div className={styles.chatHeader}>
                <div className={styles.chatHeaderLeft}>
                  <div className={styles.chatAvatar}>{(activeConvo?.partnerName || '??').split(" ").map(n => n[0]).join("").substring(0, 2)}</div>
                  <div>
                    <div className={styles.chatName}>{activeConvo?.partnerName || 'User'}</div>
                    <div className={styles.chatStatus}><Circle size={8} fill="#10b981" color="#10b981"/> Online</div>
                  </div>
                </div>
              </div>

              <div className={styles.chatBody}>
                {msgs.length === 0 && <Empty description="No messages yet. Say hello!" style={{ padding: 40 }} />}
                {msgs.map(m => (
                  <div key={m.id} className={`${styles.msgRow} ${m.sender?.id === user.id ? styles.msgMe : styles.msgThem}`}>
                    <div className={styles.msgBubble}>
                      <span>{m.content}</span>
                      <div className={styles.msgMeta}>
                        <span className={styles.msgTime}>{m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                        {m.sender?.id === user.id && (m.read ? <CheckCheck size={14} color="#3b82f6"/> : <Check size={14} color="#94a3b8"/>)}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef}/>
              </div>

              <div className={styles.chatInput}>
                <Tooltip title="Attach file"><button className={styles.inputIcon}><Paperclip size={20}/></button></Tooltip>
                <Input placeholder="Type a message..." value={newMsg} onChange={e => setNewMsg(e.target.value)} onPressEnter={handleSend} className={styles.msgInput}/>
                <Button type="primary" icon={<Send size={18}/>} onClick={handleSend} className={styles.sendBtn} disabled={!newMsg.trim()} loading={sending}/>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
              <MessageSquare size={48} />
              <p style={{ marginTop: 12, fontSize: 14 }}>Select a conversation or search to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </ConfigProvider>
  );
}
