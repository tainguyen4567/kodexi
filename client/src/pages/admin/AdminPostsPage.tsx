import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  EyeOff,
  FileText,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AiNewsTopic, AiSyncResponse, postService } from '../../services/postService';
import { Post } from '../../types';
import { AdminRowSkeleton } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { AdminShell } from '../../components/admin/AdminShell';

export const AdminPostsPage: React.FC = () => {
  const cached = postService.getCachedAdmin();
  const [posts, setPosts] = useState<Post[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('TypeScript, Node.js');

  const [aiTopic, setAiTopic] = useState<AiNewsTopic>('all');
  const [aiLimit, setAiLimit] = useState(2);
  const [aiAutoPublish, setAiAutoPublish] = useState(false);
  const [aiSyncing, setAiSyncing] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState<AiSyncResponse | null>(null);

  const load = () =>
    postService
      .listAdmin(setPosts)
      .then(setPosts)
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await postService.create({
      title,
      excerpt,
      coverImage: coverImage.trim() || null,
      content,
      tags: tags.split(',').map((s) => s.trim()).filter(Boolean),
      status: 'PUBLISHED',
      readingTime: 5,
    });
    setTitle('');
    setExcerpt('');
    setCoverImage('');
    setContent('');
    load();
  };

  const handleAiSync = async () => {
    setAiError('');
    setAiResult(null);
    setAiSyncing(true);
    try {
      const result = await postService.aiSync({
        topic: aiTopic,
        limit: aiLimit,
        autoPublish: aiAutoPublish,
      });
      setAiResult(result);
      await load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể đồng bộ tin tức bằng Gemini AI';
      setAiError(msg);
    } finally {
      setAiSyncing(false);
    }
  };

  const handleToggleStatus = async (post: Post) => {
    const nextStatus = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    await postService.updateStatus(post.id, nextStatus);
    load();
  };

  const handleDelete = async (id: string) => {
    await postService.remove(id);
    load();
  };

  return (
    <AdminShell
      pathLabel="/admin/blog"
      title="Quản lý Bài viết (Tech Blog)"
      subtitle="Đồng bộ tin tức tự động với Gemini AI hoặc biên tập bài kỹ thuật chuyên sâu."
      icon={<FileText className="h-6 w-6 text-sky-600 dark:text-sky-400" />}
      actions={
        <Link
          to="/blog"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
        >
          Xem trang Tech Blog
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {/* Gemini AI Auto-Blog Panel */}
      <div className="bento-card p-5 sm:p-6 space-y-4 border-indigo-500/30">
        <div>
          <h2 className="text-base font-semibold flex items-center gap-2 text-zinc-900 dark:text-[#F5F2EA]">
            <Sparkles className="h-4 w-4 text-amber-500 dark:text-[#D4AF37]" />
            AI Lấy tin tức mới tự động (Gemini)
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Quét tin mới từ Dev.to, Hacker News, RSS và biên tập tiếng Việt chuẩn SEO (chống trùng lặp tự động).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
          <div>
            <label className="admin-label">Chủ đề tin tức</label>
            <select
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value as AiNewsTopic)}
              className="admin-input"
            >
              <option value="all">Tất cả (Web + AI + Game)</option>
              <option value="webdev">Web &amp; Fullstack (TS/React/Node)</option>
              <option value="ai">AI &amp; Dev Tools</option>
              <option value="gamedev">Game Dev (Godot/Indie/WebGL)</option>
            </select>
          </div>

          <div>
            <label className="admin-label">Số bài tối đa mỗi lần</label>
            <select
              value={aiLimit}
              onChange={(e) => setAiLimit(Number(e.target.value))}
              className="admin-input"
            >
              <option value={1}>1 bài</option>
              <option value={2}>2 bài (Khuyên dùng)</option>
              <option value={3}>3 bài</option>
              <option value={5}>5 bài</option>
            </select>
          </div>

          <div>
            <button
              type="button"
              onClick={handleAiSync}
              disabled={aiSyncing}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              {aiSyncing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang quét &amp; viết bài...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  AI Quét tin mới ngay
                </>
              )}
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={aiAutoPublish}
            onChange={(e) => setAiAutoPublish(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 accent-indigo-500"
          />
          Tự động xuất bản lên Blog ngay (bỏ chọn = lưu nháp DRAFT để bạn duyệt trước)
        </label>

        {aiError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-500 dark:text-red-400">
            {aiError}
          </div>
        )}

        {aiResult && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 space-y-1">
            <p className="font-medium">
              Đã quét {aiResult.scannedCount} tin mới · Tạo thành công {aiResult.createdCount} bài (
              {aiResult.statusUsed})
            </p>
            {aiResult.createdCount === 0 && (
              <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                Không có tin phù hợp hoặc toàn bộ tin mới đã được lưu trước đó.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Manual Create Form */}
      <form onSubmit={handleCreate} className="bento-card p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F5F2EA]">Viết bài mới</h2>

        <div>
          <label className="admin-label">Tiêu đề bài viết</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề bài viết..."
            className="admin-input"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="admin-label">Tóm tắt ngắn</label>
            <input
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Tóm tắt ngắn..."
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Ảnh bìa bài viết</label>
            <ImageUploadField
              value={coverImage}
              onChange={setCoverImage}
              folder="posts"
              placeholder="URL ảnh bìa bài viết (https://...) hoặc upload"
            />
          </div>
        </div>

        <div>
          <label className="admin-label">Tags (cách nhau dấu phẩy)</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="TypeScript, Node.js"
            className="admin-input"
          />
        </div>

        <div>
          <label className="admin-label">Nội dung bài viết (Markdown)</label>
          <textarea
            required
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nội dung bài viết (Markdown)..."
            className="admin-input font-mono"
          />
        </div>

        <button
          type="submit"
          className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Xuất bản bài viết
        </button>
      </form>

      {/* Posts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {loading ? (
          <>
            <AdminRowSkeleton withThumb />
            <AdminRowSkeleton withThumb />
            <AdminRowSkeleton withThumb />
          </>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bento-card p-4 flex flex-wrap items-center justify-between gap-3.5">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {post.coverImage ? (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="h-12 w-20 rounded-lg object-cover border border-zinc-200 dark:border-white/[0.08] shrink-0"
                  />
                ) : (
                  <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-100 dark:bg-[#0B0B11]">
                    <FileText className="h-5 w-5 text-sky-500" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="font-semibold text-sm truncate max-w-full">{post.title}</p>
                    {post.isAiGenerated && (
                      <span className="rounded bg-indigo-500/15 border border-indigo-500/30 px-1.5 py-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                        AI
                      </span>
                    )}
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-medium border ${
                        post.status === 'PUBLISHED'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {post.status}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-zinc-500 truncate mt-0.5">
                    /{post.slug} · {post.views} views
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(post)}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                >
                  {post.status === 'PUBLISHED' ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-amber-500" />
                      Chuyển nháp
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      Duyệt &amp; Xuất bản
                    </>
                  )}
                </button>

                {post.status === 'PUBLISHED' && (
                  <Link
                    to={`/blog/${post.slug}`}
                    target="_blank"
                    className="rounded-lg border border-zinc-200 dark:border-white/[0.1] p-2 text-zinc-500 hover:text-amber-600 dark:hover:text-[#F3E5AB]"
                    title="Xem bài viết"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(post.id)}
                  className="rounded-lg border border-red-500/30 p-2 text-red-500 dark:text-red-400 hover:bg-red-500/10"
                  title="Xóa bài viết"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
};
