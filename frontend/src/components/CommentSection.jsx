import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useComments from '../hooks/useComments';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Star, Send, UserCircle2 } from 'lucide-react';
import CommentInteractions from '../features/social/CommentInteractions';
import SpoilerGuard from '../features/social/SpoilerGuard';

const CommentSection = ({ movieSlug }) => {
  const { comments, loading, submitting, postComment } = useComments(movieSlug);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(10);
  const [hoveredRating, setHoveredRating] = useState(0);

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
      alert(err.response?.data?.msg || 'Bạn cần đăng nhập để bình luận');
    }
  };

  // Calculate average rating safely
  const averageRating = comments.length > 0 
    ? (comments.reduce((acc, curr) => acc + curr.rating, 0) / comments.length).toFixed(1)
    : 0;

  return (
    <div className="mt-16 bg-white/[0.02] rounded-[3rem] p-6 md:p-12 border border-white/5 relative overflow-hidden group/comments">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] -mr-48 -mt-48 pointer-events-none transition-all group-hover/comments:bg-primary/10"></div>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 relative z-10 gap-6">
        <div>
          <h3 className="text-3xl md:text-5xl font-black mb-2 flex items-center gap-4 uppercase italic tracking-tighter text-white" style={{fontFamily: 'Rajdhani'}}>
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/30 shadow-[0_0_30px_rgba(232,0,30,0.3)]">
              <MessageSquare className="text-primary" size={24} />
            </div>
            Bình Luận & Đánh Giá
          </h3>
          <p className="text-gray-400 font-medium">Khán giả đang nói gì về siêu phẩm này?</p>
        </div>
        
        {comments.length > 0 && (
          <div className="flex items-center gap-4 bg-white/5 px-6 py-4 rounded-2xl border border-white/10">
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] mb-1">Điểm đánh giá</span>
              <div className="flex items-end gap-1">
                <span className="text-4xl font-black text-white italic leading-none">{averageRating}</span>
                <span className="text-sm font-bold text-gray-500 mb-1">/10</span>
              </div>
            </div>
            <div className="w-px h-12 bg-white/10 mx-2"></div>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] mb-1">Tổng cộng</span>
              <span className="text-2xl font-black text-primary italic leading-none">{comments.length} <span className="text-xs text-gray-500 font-bold not-italic uppercase tracking-widest">Lượt</span></span>
            </div>
          </div>
        )}
      </div>

      {/* Form bình luận */}
      <div className="mb-16 relative z-10">
        {user ? (
          <motion.form 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit} 
            className="bg-black/40 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-transparent"></div>
            <div className="flex flex-col md:flex-row gap-6 mb-6">
               <div className="flex items-center gap-4">
                 <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-[#ff4b4b] flex items-center justify-center font-black text-2xl text-white shadow-lg shadow-primary/30">
                   {user.username.charAt(0).toUpperCase()}
                 </div>
                 <div>
                   <p className="font-black text-lg text-white tracking-tight">{user.username}</p>
                   <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Thành viên NovaCine</p>
                 </div>
               </div>
               
               <div className="md:ml-auto bg-white/5 px-6 py-3 rounded-2xl border border-white/5 flex flex-col justify-center">
                 <span className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-2 text-center">Chấm điểm phim</span>
                 <div className="flex items-center gap-1">
                   {[...Array(10)].map((_, i) => (
                     <motion.button
                       key={i}
                       type="button"
                       whileHover={{ scale: 1.3 }}
                       whileTap={{ scale: 0.9 }}
                       onMouseEnter={() => setHoveredRating(i + 1)}
                       onMouseLeave={() => setHoveredRating(0)}
                       onClick={() => setRating(i + 1)}
                       className="focus:outline-none"
                     >
                       <Star 
                         size={22} 
                         className={`transition-all duration-300 ${
                           (hoveredRating || rating) > i 
                             ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]' 
                             : 'text-gray-700'
                         }`} 
                       />
                     </motion.button>
                   ))}
                   <span className="ml-3 text-sm font-black text-yellow-400 w-8 text-center">{hoveredRating || rating}/10</span>
                 </div>
               </div>
            </div>
            
            <div className="relative group/textarea">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Phim hay không? Kỹ xảo thế nào? Hãy chia sẻ cảm nhận của anh nhé..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-white text-base placeholder:text-gray-600 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all min-h-[120px] resize-none peer"
              />
              <div className="absolute inset-0 rounded-2xl border border-primary/0 peer-focus:border-primary/30 pointer-events-none transition-colors"></div>
            </div>
            
            <div className="flex justify-end mt-6">
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="bg-primary hover:bg-primary-dark disabled:bg-white/5 disabled:text-gray-600 disabled:border-transparent text-white font-black py-4 px-10 rounded-2xl transition-all shadow-xl shadow-primary/20 disabled:shadow-none flex items-center gap-3 group/btn uppercase tracking-widest text-xs"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Gửi Đánh Giá</span>
                    <Send size={16} className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
          >
            <div className="absolute -left-10 -top-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="flex items-center gap-6 relative z-10">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-primary border border-white/10">
                <UserCircle2 size={32} />
              </div>
              <div>
                <h4 className="text-xl font-black text-white uppercase tracking-tight mb-1">Tham Gia Thảo Luận</h4>
                <p className="text-sm text-gray-400">Đăng nhập để chia sẻ cảm nhận và chấm điểm phim cùng cộng đồng NovaCine.</p>
              </div>
            </div>
            <Link to="/auth" className="whitespace-nowrap bg-white text-black hover:bg-gray-200 font-black py-4 px-10 rounded-2xl transition-all shadow-2xl flex items-center gap-2 uppercase tracking-widest text-xs relative z-10">
              Đăng Nhập Ngay <Send size={14} />
            </Link>
          </motion.div>
        )}
      </div>

      {/* Danh sách bình luận */}
      <div className="space-y-6 relative z-10">
        <h4 className="text-sm font-black text-gray-500 uppercase tracking-[0.3em] mb-8 border-b border-white/5 pb-4">Tất cả bình luận ({comments.length})</h4>
        
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex gap-6 p-6 rounded-3xl bg-white/5 border border-white/5 animate-pulse">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex-shrink-0"></div>
                <div className="flex-1 space-y-4 py-1">
                  <div className="h-4 bg-white/10 rounded-lg w-1/4"></div>
                  <div className="h-3 bg-white/5 rounded-lg w-full"></div>
                  <div className="h-3 bg-white/5 rounded-lg w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        ) : comments.length > 0 ? (
          <AnimatePresence>
            {comments.map((comment, idx) => (
              <motion.div 
                key={comment._id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex flex-col sm:flex-row gap-6 p-6 md:p-8 rounded-3xl bg-white/[0.03] hover:bg-white/[0.06] transition-all border border-transparent hover:border-white/10 group/item"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-white/10 flex-shrink-0 flex items-center justify-center font-black text-xl text-gray-400 shadow-inner group-hover/item:border-primary/30 group-hover/item:text-primary transition-colors">
                  {comment.user?.username?.charAt(0).toUpperCase()}
                </div>
                
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                    <div className="flex items-center gap-4">
                      <h4 className="font-black text-base text-white tracking-tight">{comment.user?.username}</h4>
                      <div className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
                        <Star size={12} className="fill-yellow-400 text-yellow-400" />
                        <span className="text-[10px] font-black text-yellow-400">{comment.rating}/10</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-600 font-bold uppercase tracking-[0.2em]">
                      {new Date(comment.createdAt).toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <SpoilerGuard text={comment.content} />
                  <CommentInteractions />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10"
          >
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare size={32} className="text-gray-600" />
            </div>
            <h5 className="text-xl font-black text-white mb-2 uppercase tracking-tight italic">Chưa có bình luận nào</h5>
            <p className="text-gray-500 font-medium text-sm">Hãy trở thành người đầu tiên chia sẻ cảm nhận về bộ phim này!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default CommentSection;
