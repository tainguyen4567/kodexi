import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { postService } from '../services/postService';
import { Post } from '../types';
import { formatDate } from '../utils/format';
import { AdSlot } from '../components/monetization/AdSlot';
import { SeoHead } from '../components/common/SeoHead';
import { PostCardSkeleton } from '../components/common/Skeleton';

export const BlogPage: React.FC = () => {
  const cached = postService.getCachedPublic();
  const [posts, setPosts] = useState<Post[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    postService
      .listPublic(setPosts)
      .then(setPosts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SeoHead
        title="Tech Blog — Kinh nghiệm Lập trình & Kiến trúc Hệ thống"
        description="Chia sẻ bài viết sửa lỗi, hướng dẫn TypeScript, React, Node.js, PostgreSQL và kinh nghiệm triển khai dự án thực tế."
        path="/blog"
      />
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="h-6 w-6 text-amber-400" />
          Tech Blog
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Hướng dẫn lập trình, sửa lỗi thực tế và chia sẻ kiến trúc hệ thống.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <PostCardSkeleton key={idx} />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bento-card p-8 text-center text-sm text-zinc-500">
          Chưa có bài viết nào được xuất bản.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {posts.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              onMouseEnter={() => postService.prefetchBySlug(post.slug)}
              className="bento-card-hover overflow-hidden flex flex-col"
            >
              {post.coverImage && (
                <div className="h-36 sm:h-40 w-full overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900/40">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.parentElement!.style.display = 'none';
                    }}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>
              )}
              <div className="p-4 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                  <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                  <span>•</span>
                  <span>{post.readingTime} phút đọc</span>
                  <span>•</span>
                  <span>{post.views} lượt xem</span>
                </div>
                <h2 className="mt-1.5 font-semibold text-sm leading-snug line-clamp-2">{post.title}</h2>
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                  {post.excerpt}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-zinc-200 dark:border-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-500"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <AdSlot label="Kodexi Blog Feed Sponsor" />
    </div>
  );
};
