import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  Loader2,
  LogIn,
  MessageSquare,
  Pencil,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { feedbackService } from '../../services/feedbackService';
import {
  FeedbackReplyItem,
  FeedbackSummary,
  FeedbackTargetType,
} from '../../types';
import { formatDate } from '../../utils/format';

interface FeedbackSectionProps {
  targetType: FeedbackTargetType;
  targetId: string;
  sectionEyebrow?: string;
  sectionTitle: string;
  placeholder?: string;
  verifiedBadgeLabel?: string;
  onSummaryChange?: (summary: { averageRating: number; totalCount: number }) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Chưa tốt',
  2: 'Cần cải thiện',
  3: 'Bình thường',
  4: 'Rất tốt',
  5: 'Xuất sắc',
};

const ExpandableText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 165 || text.split('\n').length > 3;

  return (
    <div className={className}>
      <p
        className={`leading-relaxed whitespace-pre-line break-words ${
          !expanded && isLong ? 'line-clamp-3' : ''
        }`}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline"
        >
          {expanded ? (
            <>
              <span>Thu gọn</span>
              <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              <span>Đọc thêm</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      )}
    </div>
  );
};

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  targetType,
  targetId,
  sectionEyebrow = 'CỘNG ĐỒNG DEVELOPER',
  sectionTitle,
  placeholder = 'Chia sẻ nhận xét về chất lượng, cấu trúc code hoặc trải nghiệm sử dụng...',
  verifiedBadgeLabel = 'Đã sở hữu',
  onSummaryChange,
}) => {
  const { user } = useAuth();
  const cached = feedbackService.getCached(targetType, targetId);

  const [summary, setSummary] = useState<FeedbackSummary>(
    cached || {
      items: [],
      totalCount: 0,
      discussionCount: 0,
      averageRating: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    }
  );
  const [loading, setLoading] = useState(!cached);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Reply states
  const [replyingTo, setReplyingTo] = useState<{
    parentId: string;
    authorName: string;
  } | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState('');

  // Edit & Expand states
  const [editingEntry, setEditingEntry] = useState<{
    id: string;
    isReply: boolean;
    comment: string;
    rating: number;
  } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');
  const [expandedThreads, setExpandedThreads] = useState<Record<string, boolean>>({});

  const toggleThreadReplies = (parentId: string) => {
    setExpandedThreads((prev) => ({ ...prev, [parentId]: !prev[parentId] }));
  };

  const syncSummary = (data: FeedbackSummary) => {
    setSummary(data);
    onSummaryChange?.({
      averageRating: data.averageRating,
      totalCount: data.totalCount,
    });
  };

  useEffect(() => {
    let active = true;
    const preCached = feedbackService.getCached(targetType, targetId);
    if (preCached) {
      syncSummary(preCached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    feedbackService
      .list(targetType, targetId, (fresh) => {
        if (!active) return;
        syncSummary(fresh);
      })
      .then((data) => {
        if (!active) return;
        syncSummary(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [targetType, targetId]);

  const activeStar = hoverRating ?? rating;

  const refreshFeedbackList = async () => {
    const fresh = await feedbackService.list(targetType, targetId);
    syncSummary(fresh);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || comment.trim().length < 2) {
      setError('Vui lòng nhập nhận xét tối thiểu 2 ký tự.');
      return;
    }
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await feedbackService.create({
        targetType,
        targetId,
        rating,
        comment: comment.trim(),
      });
      await refreshFeedbackList();
      setComment('');
      setRating(5);
      setNotice('Cảm ơn bạn đã gửi đánh giá!');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Không thể gửi đánh giá lúc này.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !replyingTo || replyText.trim().length < 2) {
      setReplyError('Vui lòng nhập nội dung phản hồi.');
      return;
    }
    setSubmittingReply(true);
    setReplyError('');
    try {
      await feedbackService.create({
        targetType,
        targetId,
        parentId: replyingTo.parentId,
        comment: replyText.trim(),
      });
      await refreshFeedbackList();
      setReplyingTo(null);
      setReplyText('');
    } catch (err: any) {
      setReplyError(err?.response?.data?.message || 'Không thể gửi phản hồi lúc này.');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry || editingEntry.comment.trim().length < 2) {
      setEditError('Nội dung chỉnh sửa tối thiểu 2 ký tự.');
      return;
    }
    setSavingEdit(true);
    setEditError('');
    try {
      await feedbackService.update(editingEntry.id, targetType, targetId, {
        comment: editingEntry.comment.trim(),
        ...(editingEntry.isReply ? {} : { rating: editingEntry.rating }),
      });
      await refreshFeedbackList();
      setEditingEntry(null);
    } catch (err: any) {
      setEditError(err?.response?.data?.message || 'Không thể lưu chỉnh sửa.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await feedbackService.remove(id, targetType, targetId);
      await refreshFeedbackList();
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  };

  const startReply = (parentId: string, authorName: string, mentionName?: string) => {
    setEditingEntry(null);
    setReplyError('');
    setReplyingTo({ parentId, authorName });
    setReplyText(mentionName ? `@${mentionName} ` : '');
  };

  const startEdit = (entry: FeedbackReplyItem, isReply: boolean) => {
    setReplyingTo(null);
    setEditError('');
    setEditingEntry({
      id: entry.id,
      isReply,
      comment: entry.comment,
      rating: entry.rating,
    });
  };

  const renderEntryHeader = (entry: FeedbackReplyItem, isReply: boolean) => {
    const authorName = entry.user.name || 'Thành viên Kodexi';
    const authorHandle = entry.user.handle ? `@${entry.user.handle}` : null;
    const profilePath = entry.user.handle ? `/u/${entry.user.handle}` : `/u/${entry.user.id}`;
    const initials =
      authorName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('') || 'KX';
    const isOwner = Boolean(user && user.id === entry.user.id);
    const canDelete = Boolean(user && (isOwner || user.role === 'ADMIN'));

    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={profilePath}
            title={`Xem hồ sơ của ${authorName}`}
            className={`${
              isReply ? 'h-8 w-8 text-[11px]' : 'h-9 w-9 text-xs'
            } shrink-0 overflow-hidden rounded-full border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/15 flex items-center justify-center font-bold text-amber-800 dark:text-[#F3E5AB] hover:ring-2 hover:ring-amber-500/50 transition-all`}
          >
            {entry.user.avatarUrl ? (
              <img src={entry.user.avatarUrl} alt={authorName} className="h-full w-full object-cover" />
            ) : (
              initials
            )}
          </Link>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={profilePath}
                className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA] hover:text-amber-700 dark:hover:text-[#F3E5AB] transition-colors truncate"
              >
                {authorName}
              </Link>
              {authorHandle && (
                <Link
                  to={profilePath}
                  className="text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-[#F3E5AB] hover:underline"
                >
                  {authorHandle}
                </Link>
              )}
              {entry.user.role === 'ADMIN' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-600/30 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-800 dark:text-[#F3E5AB]">
                  <ShieldCheck className="h-3 w-3" />
                  Atelier Team
                </span>
              )}
              {entry.isVerifiedBuyer && !isReply && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  {verifiedBadgeLabel}
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
              <span>{formatDate(entry.createdAt)}</span>
              {entry.isEdited && <span className="italic">(đã chỉnh sửa)</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isReply && (
            <div className="flex items-center gap-0.5 mr-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-3.5 w-3.5 ${
                    star <= entry.rating
                      ? 'fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]'
                      : 'text-zinc-300 dark:text-zinc-700'
                  }`}
                />
              ))}
            </div>
          )}

          {isOwner && (
            <button
              type="button"
              onClick={() => startEdit(entry, isReply)}
              title="Chỉnh sửa bình luận của bạn"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-[#F3E5AB] transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              disabled={deletingId === entry.id}
              onClick={() => handleDelete(entry.id)}
              title={
                user?.role === 'ADMIN' && !isOwner
                  ? 'Admin xóa bình luận này'
                  : 'Xóa bình luận của bạn'
              }
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/10 hover:text-red-500 transition-colors disabled:opacity-50"
            >
              {deletingId === entry.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <section
      id="feedback-section"
      className="bento-card p-6 sm:p-7 space-y-6 border-zinc-200/90 dark:border-[#D4AF37]/20"
    >
      {/* Header row with title + aggregate score */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
            {sectionEyebrow}
          </p>
          <h2 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
            {sectionTitle} ({summary.totalCount})
          </h2>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-[#0B0B11] px-4 py-2.5">
          <span className="font-mono text-2xl font-bold text-amber-700 dark:text-[#F3E5AB]">
            {summary.totalCount > 0 ? summary.averageRating.toFixed(1) : '5.0'}
          </span>
          <div className="space-y-0.5">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled =
                  summary.totalCount > 0 ? star <= Math.round(summary.averageRating) : true;
                return (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      filled
                        ? 'fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]'
                        : 'text-zinc-300 dark:text-zinc-700'
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {summary.totalCount > 0
                ? `${summary.totalCount} đánh giá thực tế`
                : 'Chưa có đánh giá'}
            </p>
          </div>
        </div>
      </div>

      {/* Submit Feedback Composer Box */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-[#0B0B11]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Gửi đánh giá của bạn
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/25 dark:border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
              <Sparkles className="h-3 w-3" />
              AI Kiểm duyệt văn minh
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-amber-700 dark:text-[#F3E5AB]">
              {RATING_LABELS[activeStar]}
            </span>
            <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(null)}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onClick={() => setRating(star)}
                  aria-label={`Chọn ${star} sao`}
                  className="p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-5 w-5 transition-colors ${
                      star <= activeStar
                        ? 'fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]'
                        : 'text-zinc-300 dark:text-zinc-700'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {user ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={placeholder}
                maxLength={1500}
                className="admin-input flex-1"
              />
              <button
                type="submit"
                disabled={submitting}
                className="gold-btn inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold shrink-0 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
              </button>
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            {notice && (
              <p className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {notice}
              </p>
            )}
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-zinc-300 dark:border-white/[0.12] px-4 py-3">
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Đăng nhập tài khoản Kodexi để chia sẻ đánh giá, trả lời bình luận và xem hồ sơ thành viên.
            </p>
            <Link
              to="/login"
              className="gold-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <LogIn className="h-3.5 w-3.5" />
              Đăng nhập để đánh giá
            </Link>
          </div>
        )}
      </div>

      {/* Feedback List */}
      {loading && summary.items.length === 0 ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="rounded-xl border border-zinc-200/70 dark:border-white/[0.06] p-4 space-y-2"
            >
              <div className="h-4 w-44 rounded skeleton-shimmer" />
              <div className="h-3.5 w-full rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
      ) : summary.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-white/[0.08] p-8 text-center space-y-2">
          <MessageSquare className="h-8 w-8 mx-auto text-zinc-400 dark:text-zinc-600" />
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Chưa có đánh giá nào cho mục này
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Hãy là người đầu tiên để lại nhận xét để hỗ trợ cộng đồng Developer!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {summary.items.map((item) => {
            const authorDisplayName = item.user.name || 'Thành viên Kodexi';
            const isEditingThis = editingEntry?.id === item.id;
            const isReplyingThis = replyingTo?.parentId === item.id;

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white/70 dark:bg-[#0B0B11]/60 p-4 sm:p-5 space-y-3 transition-colors hover:border-amber-600/30 dark:hover:border-[#D4AF37]/25"
              >
                {renderEntryHeader(item, false)}

                {/* Comment body OR inline Edit form */}
                {isEditingThis && editingEntry ? (
                  <form onSubmit={handleSaveEdit} className="pl-12 space-y-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-zinc-500">Đổi số sao:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setEditingEntry((prev) => (prev ? { ...prev, rating: star } : prev))
                          }
                          className="p-0.5"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              star <= editingEntry.rating
                                ? 'fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]'
                                : 'text-zinc-300 dark:text-zinc-700'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={editingEntry.comment}
                      onChange={(e) =>
                        setEditingEntry((prev) =>
                          prev ? { ...prev, comment: e.target.value } : prev
                        )
                      }
                      maxLength={1500}
                      className="admin-input text-sm"
                    />
                    {editError && <p className="text-xs text-red-500">{editError}</p>}
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="gold-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-60"
                      >
                        {savingEdit ? 'Đang lưu...' : 'Lưu chỉnh sửa'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingEntry(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-white/[0.1] px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                      >
                        Hủy
                      </button>
                    </div>
                  </form>
                ) : (
                  <ExpandableText
                    text={item.comment}
                    className="pl-12 text-sm text-zinc-700 dark:text-zinc-300"
                  />
                )}

                {/* Action row under comment */}
                <div className="pl-12 flex flex-wrap items-center gap-4 text-xs">
                  {user ? (
                    <button
                      type="button"
                      onClick={() => startReply(item.id, authorDisplayName)}
                      className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-amber-700 dark:text-zinc-400 dark:hover:text-[#F3E5AB] font-medium transition-colors"
                    >
                      <CornerDownRight className="h-3.5 w-3.5" />
                      Trả lời
                    </button>
                  ) : (
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-amber-700 dark:text-zinc-400 dark:hover:text-[#F3E5AB]"
                    >
                      <CornerDownRight className="h-3.5 w-3.5" />
                      Đăng nhập để trả lời
                    </Link>
                  )}

                  {item.replies.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleThreadReplies(item.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500 hover:text-amber-700 dark:hover:text-[#F3E5AB]"
                    >
                      <span>{item.replies.length} phản hồi</span>
                      {item.replies.length > 2 &&
                        (expandedThreads[item.id] ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ))}
                    </button>
                  )}
                </div>

                {/* Nested Replies (compact when > 2 replies) */}
                {item.replies.length > 0 && (
                  <div className="ml-8 sm:ml-12 mt-2 space-y-2.5 border-l-2 border-zinc-200/80 dark:border-white/[0.08] pl-4">
                    {(expandedThreads[item.id] ? item.replies : item.replies.slice(0, 2)).map(
                      (reply) => {
                        const replyAuthorName = reply.user.name || 'Thành viên Kodexi';
                        const isEditingReply = editingEntry?.id === reply.id;

                        return (
                          <div
                            key={reply.id}
                            className="rounded-xl border border-zinc-200/70 dark:border-white/[0.06] bg-zinc-50/70 dark:bg-[#111118]/80 p-3.5 space-y-2"
                          >
                            {renderEntryHeader(reply, true)}

                            {isEditingReply && editingEntry ? (
                              <form onSubmit={handleSaveEdit} className="pl-11 space-y-2">
                                <input
                                  type="text"
                                  value={editingEntry.comment}
                                  onChange={(e) =>
                                    setEditingEntry((prev) =>
                                      prev ? { ...prev, comment: e.target.value } : prev
                                    )
                                  }
                                  maxLength={1500}
                                  className="admin-input text-xs sm:text-sm"
                                />
                                {editError && <p className="text-xs text-red-500">{editError}</p>}
                                <div className="flex items-center gap-2">
                                  <button
                                    type="submit"
                                    disabled={savingEdit}
                                    className="gold-btn rounded-lg px-3 py-1 text-xs font-semibold disabled:opacity-60"
                                  >
                                    {savingEdit ? 'Đang lưu...' : 'Lưu'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingEntry(null)}
                                    className="rounded-lg border border-zinc-200 dark:border-white/[0.1] px-2.5 py-1 text-xs text-zinc-500"
                                  >
                                    Hủy
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <ExpandableText
                                text={reply.comment}
                                className="pl-11 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300"
                              />
                            )}

                            {user && (
                              <div className="pl-11">
                                <button
                                  type="button"
                                  onClick={() =>
                                    startReply(
                                      item.id,
                                      authorDisplayName,
                                      reply.user.handle || replyAuthorName
                                    )
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-amber-700 dark:hover:text-[#F3E5AB]"
                                >
                                  <CornerDownRight className="h-3 w-3" />
                                  Trả lời {replyAuthorName}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      }
                    )}

                    {item.replies.length > 2 && (
                      <button
                        type="button"
                        onClick={() => toggleThreadReplies(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/80 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-[#F3E5AB] hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
                      >
                        {expandedThreads[item.id] ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" />
                            <span>Thu gọn phản hồi</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" />
                            <span>Xem thêm {item.replies.length - 2} phản hồi</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}

                {/* Inline Reply Composer for this thread */}
                {isReplyingThis && replyingTo && (
                  <form
                    onSubmit={handleSubmitReply}
                    className="ml-8 sm:ml-12 mt-2 rounded-xl border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/5 dark:bg-[#D4AF37]/5 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-amber-800 dark:text-[#F3E5AB]">
                        Đang trả lời <strong>{replyingTo.authorName}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        autoFocus
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Nhập phản hồi lịch sự gửi tới ${replyingTo.authorName}...`}
                        maxLength={1500}
                        className="admin-input flex-1 text-xs sm:text-sm py-2"
                      />
                      <button
                        type="submit"
                        disabled={submittingReply}
                        className="gold-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shrink-0 disabled:opacity-60"
                      >
                        {submittingReply ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        {submittingReply ? 'Đang gửi...' : 'Gửi phản hồi'}
                      </button>
                    </div>
                    {replyError && <p className="text-xs text-red-500">{replyError}</p>}
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
