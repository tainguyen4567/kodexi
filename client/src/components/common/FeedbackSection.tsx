import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Loader2,
  LogIn,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { feedbackService } from '../../services/feedbackService';
import { FeedbackSummary, FeedbackTargetType } from '../../types';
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

  useEffect(() => {
    let active = true;
    const preCached = feedbackService.getCached(targetType, targetId);
    if (preCached) {
      setSummary(preCached);
      onSummaryChange?.({
        averageRating: preCached.averageRating,
        totalCount: preCached.totalCount,
      });
      setLoading(false);
    } else {
      setLoading(true);
    }

    feedbackService
      .list(targetType, targetId, (fresh) => {
        if (!active) return;
        setSummary(fresh);
        onSummaryChange?.({
          averageRating: fresh.averageRating,
          totalCount: fresh.totalCount,
        });
      })
      .then((data) => {
        if (!active) return;
        setSummary(data);
        onSummaryChange?.({
          averageRating: data.averageRating,
          totalCount: data.totalCount,
        });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || comment.trim().length < 4) {
      setError('Vui lòng nhập nhận xét tối thiểu 4 ký tự.');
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
      const fresh = await feedbackService.list(targetType, targetId);
      setSummary(fresh);
      onSummaryChange?.({
        averageRating: fresh.averageRating,
        totalCount: fresh.totalCount,
      });
      setComment('');
      setRating(5);
      setNotice('Cảm ơn bạn đã gửi đánh giá!');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Không thể gửi đánh giá lúc này.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await feedbackService.remove(id, targetType, targetId);
      const fresh = await feedbackService.list(targetType, targetId);
      setSummary(fresh);
      onSummaryChange?.({
        averageRating: fresh.averageRating,
        totalCount: fresh.totalCount,
      });
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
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
          <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Gửi đánh giá của bạn
          </span>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-amber-700 dark:text-[#F3E5AB]">
              {RATING_LABELS[activeStar]}
            </span>
            <div
              className="flex items-center gap-1"
              onMouseLeave={() => setHoverRating(null)}
            >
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
              Đăng nhập tài khoản Kodexi để chia sẻ đánh giá và gắn huy hiệu thành viên.
            </p>
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="gold-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <LogIn className="h-3.5 w-3.5" />
                Đăng nhập để đánh giá
              </Link>
            </div>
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
        <div className="space-y-3">
          {summary.items.map((item) => {
            const authorName = item.user.name || 'Thành viên Kodexi';
            const authorHandle = item.user.handle ? `@${item.user.handle}` : null;
            const profilePath = item.user.handle ? `/u/${item.user.handle}` : `/u/${item.user.id}`;
            const initials =
              authorName
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase())
                .join('') || 'KX';
            const canDelete = Boolean(user && (user.id === item.user.id || user.role === 'ADMIN'));

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.07] bg-white/70 dark:bg-[#0B0B11]/60 p-4 sm:p-5 space-y-2.5 transition-colors hover:border-amber-600/30 dark:hover:border-[#D4AF37]/25"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <Link
                      to={profilePath}
                      className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/15 flex items-center justify-center text-xs font-bold text-amber-800 dark:text-[#F3E5AB]"
                    >
                      {item.user.avatarUrl ? (
                        <img
                          src={item.user.avatarUrl}
                          alt={authorName}
                          className="h-full w-full object-cover"
                        />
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
                            className="text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:underline"
                          >
                            {authorHandle}
                          </Link>
                        )}
                        {item.user.role === 'ADMIN' && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-600/30 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-800 dark:text-[#F3E5AB]">
                            <ShieldCheck className="h-3 w-3" />
                            Atelier Team
                          </span>
                        )}
                        {item.isVerifiedBuyer && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" />
                            {verifiedBadgeLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= item.rating
                              ? 'fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]'
                              : 'text-zinc-300 dark:text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}
                        title="Xóa đánh giá"
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/10 hover:text-red-500 transition-colors disabled:opacity-50"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line pl-12">
                  {item.comment}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
