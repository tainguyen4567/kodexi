import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AiNewsTopic, AiSyncResponse, postService } from '../../services/postService';
import { Post } from '../../types';
import { AdminRowSkeleton } from '../../components/common/Skeleton';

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
    <div className="space-y-6">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        Quay lại Dashboard
      </Link>

      <h1 className="text-xl font-bold">Quản lý Bài viết (Tech Blog)</h1>

      {/* Gemini AI Auto-Blog Panel */}
      <div className="bento-card p-5 space-y-4 border-indigo-500/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              AI Lấy tin tức mới tự động (Gemini)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Quét tin mới từ Dev.to, Hacker News, RSS và biên tập tiếng Việt chuẩn SEO (chống trùng lặp tự động).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-zinc-500 mb-1">Chủ đề tin tức</label>
            <select
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value as AiNewsTopic)}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs"
            >
              <option value="all">Tất cả (Web + AI + Game)</option>
              <option value="webdev">Web & Fullstack (TS/React/Node)</option>
              <option value="ai">AI & Dev Tools</option>
              <option value="gamedev">Game Dev (Godot/Indie/WebGL)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-zinc-500 mb-1">Số bài tối đa mỗi lần</label>
            <select
              value={aiLimit}
              onChange={(e) => setAiLimit(Number(e.target.value))}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs"
            >
              <option value={1}>1 bài</option>
              <option value={2}>2 bài (Khuyên dùng)</option>
              <option value={3}>3 bài</option>
              <option value={5}>5 bài</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleAiSync}
              disabled={aiSyncing}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-medium disabled:opacity-50"
            >
              {aiSyncing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Đang quét & viết bài...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Quét tin mới ngay
                </>
              )}
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-zinc-500 cursor-pointer">
          <input
            type="checkbox"
            checked={aiAutoPublish}
            onChange={(e) => setAiAutoPublish(e.target.checked)}
            className="rounded border-zinc-300 dark:border-zinc-700"
          />
          Tự động xuất bản lên Blog ngay (bỏ chọn = lưu nháp DRAFT để bạn duyệt trước)
        </label>

        {aiError && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {aiError}
          </div>
        )}

        {aiResult && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400 space-y-1">
            <p className="font-medium">
              Đã quét {aiResult.scannedCount} tin mới • Tạo thành công {aiResult.createdCount} bài (
              {aiResult.statusUsed})
            </p>
            {aiResult.createdCount === 0 && (
              <p className="text-zinc-400">
                Không có tin phù hợp hoặc toàn bộ tin mới đã được lưu trước đó.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Manual Create Form */}
      <form onSubmit={handleCreate} className="bento-card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Viết bài mới</h2>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tiêu đề bài viết..."
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Tóm tắt ngắn..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="url"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="URL ảnh bìa minh họa (https://...)"
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Tags (cách nhau dấu phẩy)"
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={5}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Nội dung bài viết (Markdown)..."
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium"
        >
          <Plus className="h-3.5 w-3.5" />
          Xuất bản bài viết
        </button>
      </form>

      {/* Posts List */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        {loading ? (
          <>
            <AdminRowSkeleton withThumb />
            <AdminRowSkeleton withThumb />
            <AdminRowSkeleton withThumb />
          </>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bento-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {post.coverImage && (
                <img
                  src={post.coverImage}
                  alt={post.title}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="h-12 w-20 rounded-md object-cover border border-zinc-200 dark:border-zinc-800 shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-sm truncate">{post.title}</p>
                  {post.isAiGenerated && (
                    <span className="rounded bg-indigo-500/15 border border-indigo-500/30 px-1.5 py-0.5 text-[10px] font-medium text-indigo-400">
                      AI
                    </span>
                  )}
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium border ${
                      post.status === 'PUBLISHED'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    }`}
                  >
                    {post.status}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 truncate mt-0.5">
                  /{post.slug} • {post.views} views
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleStatus(post)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
              >
                {post.status === 'PUBLISHED' ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                    Chuyển nháp
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Duyệt & Xuất bản
                  </>
                )}
              </button>

              {post.status === 'PUBLISHED' && (
                <Link
                  to={`/blog/${post.slug}`}
                  target="_blank"
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-400 hover:text-indigo-400"
                  title="Xem bài viết"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
              )}

              <button
                type="button"
                onClick={() => handleDelete(post.id)}
                className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
                title="Xóa bài viết"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
};
