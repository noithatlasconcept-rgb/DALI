import React, { useState } from 'react';

export interface InboxMessage {
  id: string;
  sender: string;
  role: string;
  subject: string;
  preview: string;
  time: string;
  category: 'promo' | 'design' | 'quote';
  unread: boolean;
  thread: {
    id: string;
    from: 'dali' | 'me';
    author: string;
    time: string;
    body: string;
  }[];
  actionLabel?: string;
  actionTarget?: 'quote' | 'studio';
}

interface InboxScreenProps {
  messages: InboxMessage[];
  promoCode: string;
  daliFacebookUrl: string;
  onSelectMessage: (id: string) => void;
  onToggleUnread: (id: string) => void;
  onMarkAllRead: () => void;
  onSendReply: (messageId: string, body: string) => void;
  onTriggerAction: (target: 'quote' | 'studio') => void;
}

type InboxFilter = 'all' | 'unread' | 'quote';

export default function InboxScreen({
  messages,
  promoCode,
  daliFacebookUrl,
  onSelectMessage,
  onToggleUnread,
  onMarkAllRead,
  onSendReply,
  onTriggerAction,
}: InboxScreenProps) {
  const [filter, setFilter] = useState<InboxFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(messages[0]?.id ?? '');
  const [replyText, setReplyText] = useState<string>('');

  const unreadCount = messages.filter((m) => m.unread).length;

  const filteredMessages = messages.filter((m) => {
    if (filter === 'unread') return m.unread;
    if (filter === 'quote') return m.category === 'quote' || m.category === 'promo';
    return true;
  });

  const activeMessage =
    messages.find((m) => m.id === selectedId) ??
    filteredMessages[0] ??
    messages[0] ??
    null;

  const handleOpenThread = (msg: InboxMessage) => {
    setSelectedId(msg.id);
    if (msg.unread) {
      onSelectMessage(msg.id);
    }
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || !activeMessage) return;
    onSendReply(activeMessage.id, trimmed);
    setReplyText('');
  };

  const categoryLabel = (cat: InboxMessage['category']) => {
    if (cat === 'promo') return 'Khuyến mãi';
    if (cat === 'design') return 'Duyệt mẫu 3D';
    return 'Báo giá & Lịch in';
  };

  return (
    <section className="inbox-section" aria-label="Hộp thư thông báo và tư vấn DALI">
      <div className="container">
        <div className="inbox-header">
          <div>
            <span className="section-kicker">
              Hộp Thư Xưởng In DALI · Trực Tiếp Từ Bộ Phận Báo Giá &amp; Thiết Kế
            </span>
            <h1 className="section-title">Inbox DALI</h1>
            <p className="inbox-sub">
              Theo dõi file duyệt mẫu 3D, lịch chạy máy offset 6 màu và ưu đãi
              mã <strong className="tabular-nums">{promoCode}</strong>. Mở tin
              nhắn để cập nhật số thông báo trên thanh điều hướng.
            </p>
          </div>

          <div className="inbox-header-actions">
            <div
              className="segmented-control inbox-filter-group"
              role="tablist"
              aria-label="Lọc hộp thư"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                className={`seg-btn${filter === 'all' ? ' is-active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Tất cả ({messages.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'unread'}
                className={`seg-btn${filter === 'unread' ? ' is-active' : ''}`}
                onClick={() => setFilter('unread')}
              >
                Chưa đọc ({unreadCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'quote'}
                className={`seg-btn${filter === 'quote' ? ' is-active' : ''}`}
                onClick={() => setFilter('quote')}
              >
                Báo giá &amp; Deal
              </button>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onMarkAllRead}
              >
                Đánh dấu đã đọc hết
              </button>
            )}
          </div>
        </div>

        <div className="inbox-layout">
          {/* Left column: Thread list */}
          <div className="inbox-list" role="list" aria-label="Danh sách hội thoại">
            {filteredMessages.length === 0 ? (
              <div className="inbox-empty-list">
                <p>Không có tin nhắn nào trong mục này.</p>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setFilter('all')}
                >
                  Xem tất cả tin nhắn
                </button>
              </div>
            ) : (
              filteredMessages.map((msg) => {
                const isSelected = activeMessage?.id === msg.id;
                return (
                  <button
                    key={msg.id}
                    type="button"
                    role="listitem"
                    className={`inbox-row${isSelected ? ' is-selected' : ''}${
                      msg.unread ? ' is-unread' : ''
                    }`}
                    onClick={() => handleOpenThread(msg)}
                  >
                    <div className="inbox-row-top">
                      <span className="inbox-sender">{msg.sender}</span>
                      <span className="inbox-time tabular-nums">{msg.time}</span>
                    </div>
                    <div className="inbox-subject">{msg.subject}</div>
                    <div className="inbox-preview">{msg.preview}</div>
                    <div className="inbox-meta-line">
                      <span>{categoryLabel(msg.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span className={msg.unread ? 'inbox-status-unread' : undefined}>
                        {msg.unread ? 'Chưa đọc' : 'Đã đọc'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right column: Active conversation & reply composer */}
          <div className="inbox-detail">
            {activeMessage ? (
              <>
                <div className="inbox-detail-head">
                  <div>
                    <div className="inbox-detail-meta">
                      <span>{activeMessage.sender}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeMessage.role}</span>
                      <span aria-hidden="true">·</span>
                      <span>{categoryLabel(activeMessage.category)}</span>
                    </div>
                    <h2 className="inbox-detail-title">
                      {activeMessage.subject}
                    </h2>
                  </div>

                  <div className="inbox-detail-controls">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onToggleUnread(activeMessage.id)}
                    >
                      {activeMessage.unread
                        ? 'Đánh dấu đã đọc'
                        : 'Đánh dấu chưa đọc'}
                    </button>
                    {activeMessage.actionLabel && activeMessage.actionTarget && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          onTriggerAction(activeMessage.actionTarget!)
                        }
                      >
                        {activeMessage.actionLabel}
                      </button>
                    )}
                  </div>
                </div>

                <div className="inbox-thread">
                  {activeMessage.thread.map((entry) => (
                    <div
                      key={entry.id}
                      className={`inbox-bubble${
                        entry.from === 'me' ? ' is-me' : ''
                      }`}
                    >
                      <div className="inbox-bubble-head">
                        <strong>{entry.author}</strong>
                        <span className="tabular-nums">{entry.time}</span>
                      </div>
                      <p className="inbox-bubble-body">{entry.body}</p>
                    </div>
                  ))}
                </div>

                <form className="inbox-composer" onSubmit={handleSubmitReply}>
                  <input
                    type="text"
                    className="inbox-composer-input"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Nhắn phản hồi trực tiếp tới xưởng DALI (VD: Gửi mẫu 14oz 2 lớp)..."
                    aria-label="Nhập nội dung phản hồi tới DALI"
                  />
                  <button type="submit" className="btn btn-primary btn-sm">
                    Gửi phản hồi
                  </button>
                  <a
                    href={daliFacebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-sm"
                  >
                    Mở Fanpage
                  </a>
                </form>
              </>
            ) : (
              <div className="inbox-empty-list">
                <p>Chọn một hội thoại để xem chi tiết.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
