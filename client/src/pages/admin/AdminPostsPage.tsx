import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { postService } from '../../services/postService';
import { Post } from '../../types';

export const AdminPostsPage: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('TypeScript, Node.js');

  const load = () => postService.listAdmin().then(setPosts).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await postService.create({
      title,
      excerpt,
      content,
      tags: tags.split(',').map((s) => s.trim()).filter(Boolean),
      status: 'PUBLISHED',
      readingTime: 5,
    });
    setTitle('');
    setExcerpt('');
    setContent('');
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

      <form onSubmit={handleCreate} className="bento-card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Viết bài mới</h2>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tiêu đề bài viết..."
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
        />
        <input
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Tóm tắt ngắn..."
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
        />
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

      <div className="space-y-2">
        {posts.map((post) => (
          <div key={post.id} className="bento-card p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-sm">{post.title}</p>
              <p className="text-xs text-zinc-500">
                /{post.slug} • {post.status} • {post.views} views
              </p>
            </div>
            <button
              onClick={() => handleDelete(post.id)}
              className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
