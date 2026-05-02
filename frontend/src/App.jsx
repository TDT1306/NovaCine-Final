import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import Home from './pages/Home';
import CustomCursor from './components/CustomCursor';
import ConnectionBanner from './components/layout/ConnectionBanner';

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const MovieDetails = lazy(() => import('./pages/MovieDetails'));
const Auth = lazy(() => import('./pages/Auth'));
const Search = lazy(() => import('./pages/Search'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const Watchlist = lazy(() => import('./pages/Watchlist'));
const History = lazy(() => import('./pages/History'));
const NowPlayingPage = lazy(() => import('./pages/NowPlayingPage'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const CinemasPage = lazy(() => import('./pages/CinemasPage'));
const Profile = lazy(() => import('./pages/Profile'));
const PublicProfile = lazy(() => import('./pages/PublicProfile'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const AvatarStore = lazy(() => import('./pages/AvatarStore'));
const ForumThread = lazy(() => import('./pages/ForumThread'));
const NovaReels = lazy(() => import('./pages/NovaReels'));
const NewsSection = lazy(() => import('./pages/NewsSection'));
const PersonProfile = lazy(() => import('./pages/PersonProfile'));

const LoadingFallback = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] flex items-center justify-center">
    <div className="text-primary text-4xl font-black animate-pulse uppercase tracking-[0.3em]" style={{fontFamily: 'Rajdhani'}}>NOVACINE</div>
  </div>
);

function App() {
  return (
    <>
      <CustomCursor />
      <ConnectionBanner />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="movie/:id" element={<MovieDetails />} />
            <Route path="search" element={<Search />} />
            <Route path="watchlist" element={<Watchlist />} />
            <Route path="history" element={<History />} />
            <Route path="danh-muc/:slug" element={<CategoryPage type="category" />} />
            <Route path="the-loai/:slug" element={<CategoryPage type="genre" />} />
            <Route path="quoc-gia/:slug" element={<CategoryPage type="country" />} />
            <Route path="phim-dang-chieu" element={<NowPlayingPage />} />
            <Route path="booking/:showtimeId" element={<BookingPage />} />
            <Route path="he-thong-rap" element={<CinemasPage />} />
            <Route path="profile" element={<Profile />} />
            <Route path="u/:username" element={<PublicProfile />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="store" element={<AvatarStore />} />
            <Route path="forum/:id" element={<ForumThread />} />
            <Route path="news" element={<NewsSection />} />
            <Route path="person/:id" element={<PersonProfile />} />
          </Route>
          <Route path="/reels" element={<NovaReels />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
