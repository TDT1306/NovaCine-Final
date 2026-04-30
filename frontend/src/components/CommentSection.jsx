import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useComments from '../hooks/useComments';

const CommentSkeleton = () => (
  <div className="flex gap-4 p-5 rounded-2xl animate-pulse">
    <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-white/5 flex-shrink-0"></div>
    <div className="flex-1 space-y-3">
      <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-1/4"></div>
      <div className="h-3 bg-gray-100 dark:bg-white/5 rounded w-full"></div>
      <div className="h-3 bg-gray-100 dark:bg-white/5 rounded w-5/6"></div>
    </div>
  </div>
);

const CommentSection = ({ movieSlug }) => {
  const { comments, loading, submitting, postComment } = useComments(movieSlug);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(10);

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      await postComment({ content, rating });
      setContent('');
      setRating(10);
    } catch (err) {
      // preserve original UX: alert user
       
      alert(err.response?.data?.msg || 'Bạn cần đăng nhập để bình luận');
    }
  };

  return (
    <div className="mt-16 bg-gray-100 dark:bg-white/5 rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-white/10">
      <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
        <span className="text-primary">💬</span> Bình luận & Đánh giá
      </h3>

      {/* Form bình luận */}
      <div className="mb-12">
        {user ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-4 mb-2">
               <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center font-bold">
                 {user.username.charAt(0).toUpperCase()}
               </div>
               <div>
                 <p className="font-bold text-sm">{user.username}</p>
                 <div className="flex items-center gap-1 mt-1">
                   {[...Array(10)].map((_, i) => (
                     <button
                       key={i}
                       type="button"
                       onClick={() => setRating(i + 1)}
                       className={`text-lg transition-transform hover:scale-125 ${i < rating ? 'text-yellow-400' : 'text-gray-600'}`}
                     >
                       ★
                     </button>
                   ))}
                   <span className="ml-2 text-xs font-bold text-yellow-400">{rating}/10</span>
                 </div>
               </div>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Chia sẻ cảm nghĩ của bạn về bộ phim này..."
              className="w-full bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-primary/50 transition-colors min-h-[100px] resize-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="bg-primary hover:bg-red-700 disabled:bg-gray-700 text-gray-900 dark:text-white font-bold py-2 px-8 rounded-lg transition-all transform active:scale-95 shadow-lg shadow-red-900/20"
              >
                {submitting ? 'Đang gửi...' : 'Gửi bình luận'}
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-black/20 border border-dashed border-gray-200 dark:border-white/10 rounded-xl p-8 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Vui lòng đăng nhập để tham gia thảo luận và đánh giá phim</p>
            <Link to="/auth" className="inline-block bg-primary hover:bg-red-700 text-gray-900 dark:text-white font-bold py-2 px-8 rounded-lg transition-all">
              Đăng Nhập Ngay
            </Link>
          </div>
        )}
      </div>

      {/* Danh sách bình luận */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment._id} className="flex gap-4 p-4 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors border border-transparent hover:border-gray-100 dark:border-white/5">
              <div className="w-10 h-10 rounded-full bg-gray-700 flex-shrink-0 flex items-center justify-center font-bold text-gray-300">
                {comment.user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-gray-200">{comment.user?.username}</h4>
                  <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-1 mb-2 text-xs">
                  <span className="text-yellow-400">★ {comment.rating}/10</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{comment.content}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-gray-500 italic">
            Chưa có bình luận nào. Hãy là người đầu tiên để lại ý kiến!
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentSection;
