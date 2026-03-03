/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Menu, 
  Grid, 
  List as ListIcon, 
  Eye, 
  ChevronRight, 
  Download, 
  CheckCircle2, 
  ArrowLeft,
  MessageSquare,
  Send,
  Heart,
  ExternalLink,
  Info,
  History,
  User,
  LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { APK, Comment, Request } from './types';
import { APK_DATA } from './data/apks';

const LOGO_URL = 'https://i.ibb.co.com/mCdXYPt8/ai-repair-20260220002234645.jpg';

export default function App() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name-az' | 'name-za' | 'latest' | 'popular'>('latest');
  const [currentView, setCurrentView] = useState<{ type: 'home' | 'detail', apkId?: string }>({ type: 'home' });
  const [hits, setHits] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Comment[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Initialize data from localStorage
  useEffect(() => {
    const storedHits = localStorage.getItem('manzmodz_hits');
    if (storedHits) {
      setHits(JSON.parse(storedHits));
    } else {
      // Initial random hits
      const initialHits: Record<string, number> = {};
      APK_DATA.forEach(apk => {
        initialHits[apk.id] = Math.floor(Math.random() * (1000 - 100 + 1)) + 100;
      });
      setHits(initialHits);
      localStorage.setItem('manzmodz_hits', JSON.stringify(initialHits));
    }

    const storedComments = localStorage.getItem('manzmodz_comments');
    if (storedComments) setComments(JSON.parse(storedComments));

    const storedRequests = localStorage.getItem('manzmodz_requests');
    if (storedRequests) setRequests(JSON.parse(storedRequests));
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (Object.keys(hits).length > 0) {
      localStorage.setItem('manzmodz_hits', JSON.stringify(hits));
    }
  }, [hits]);

  useEffect(() => {
    localStorage.setItem('manzmodz_comments', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem('manzmodz_requests', JSON.stringify(requests));
  }, [requests]);

  const categories = useMemo(() => {
    const cats: Record<string, number> = {};
    APK_DATA.forEach(apk => {
      cats[apk.category] = (cats[apk.category] || 0) + 1;
    });
    return cats;
  }, []);

  const filteredAPKs = useMemo(() => {
    let result = [...APK_DATA];

    if (selectedCategory) {
      result = result.filter(apk => apk.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(apk => 
        apk.name.toLowerCase().includes(query) || 
        apk.description.toLowerCase().includes(query) ||
        apk.category.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name-az': return a.name.localeCompare(b.name);
        case 'name-za': return b.name.localeCompare(a.name);
        case 'popular': return (hits[b.id] || 0) - (hits[a.id] || 0);
        case 'latest': default: return b.date.localeCompare(a.date);
      }
    });

    return result;
  }, [searchQuery, selectedCategory, sortBy, hits]);

  const featuredAPKs = useMemo(() => {
    return [...APK_DATA]
      .sort((a, b) => (hits[b.id] || 0) - (hits[a.id] || 0))
      .slice(0, 5);
  }, [hits]);

  const streamingDramaAPKs = useMemo(() => {
    return APK_DATA.filter(apk => apk.category === 'Streaming Drama');
  }, []);

  const handleAPKClick = (id: string) => {
    setHits(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    setCurrentView({ type: 'detail', apkId: id });
    window.scrollTo(0, 0);
  };

  const addComment = (name: string, text: string) => {
    const newComment: Comment = {
      id: Date.now().toString(),
      name,
      text,
      time: new Date().toLocaleString('id-ID')
    };
    setComments(prev => [newComment, ...prev]);
  };

  const addRequest = (userName: string, appName: string) => {
    const newRequest: Request = {
      id: Date.now().toString(),
      userName,
      appName,
      time: new Date().toLocaleString('id-ID')
    };
    setRequests(prev => [newRequest, ...prev]);
  };

  const currentAPK = currentView.apkId ? APK_DATA.find(apk => apk.id === currentView.apkId) : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setCurrentView({ type: 'home' })}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-200 via-yellow-500 to-yellow-700 rounded-xl flex items-center justify-center text-black font-black text-xl shadow-lg shadow-yellow-500/20">
                M
              </div>
              <span className="text-2xl font-display font-black tracking-tighter text-white hidden sm:block italic">
                Manz<span className="gold-text">Modz</span>
              </span>
            </div>
          </div>

          <div className="flex-1 max-w-xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Cari aplikasi premium..."
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-full focus:ring-2 focus:ring-yellow-500 transition-all outline-none text-white placeholder:text-gray-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] font-black gold-text uppercase tracking-[0.2em]">Database</span>
              <span className="text-lg font-black text-white leading-none">{APK_DATA.length} APK</span>
            </div>
            <img 
              src={LOGO_URL} 
              alt="Profile" 
              className="w-10 h-10 rounded-full border-2 border-yellow-500 object-cover shadow-lg shadow-yellow-500/20"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </header>

      {/* Running Text */}
      <div className="bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600 py-2 overflow-hidden border-y border-yellow-500/30">
        <div className="animate-marquee text-black font-black text-[10px] uppercase tracking-[0.3em]">
          ManzModz Memberikan Aplikasi 100% Aman, Dan Terimakasih Yang Sudah Support🎉🎉 &nbsp;&nbsp;&nbsp;&nbsp; 
          ManzModz Memberikan Aplikasi 100% Aman, Dan Terimakasih Yang Sudah Support🎉🎉 &nbsp;&nbsp;&nbsp;&nbsp;
          ManzModz Memberikan Aplikasi 100% Aman, Dan Terimakasih Yang Sudah Support🎉🎉
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {currentView.type === 'home' ? (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <aside className={`
              fixed inset-y-0 left-0 z-40 w-64 bg-premium-black border-r border-white/5 p-6 transform transition-transform duration-300 lg:relative lg:translate-x-0 lg:z-0 lg:bg-transparent lg:border-none lg:p-0
              ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
              <div className="flex items-center justify-between mb-6 lg:hidden">
                <span className="font-display font-black text-xl gold-text italic">Kategori</span>
                <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-white/5 rounded-lg text-white">
                  <ArrowLeft size={20} />
                </button>
              </div>
              
              <div className="glass-card rounded-2xl overflow-hidden">
                <div className="p-4 bg-white/5 border-b border-white/5 flex items-center gap-2">
                  <LayoutGrid size={18} className="text-yellow-500" />
                  <span className="font-black text-xs uppercase tracking-widest text-gray-400">Kategori APK</span>
                </div>
                <div className="p-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
                  <button 
                    onClick={() => { setSelectedCategory(null); setIsSidebarOpen(false); }}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group ${selectedCategory === null ? 'bg-gradient-to-br from-yellow-200 via-yellow-500 to-yellow-700 text-black shadow-lg shadow-yellow-500/20' : 'hover:bg-white/5 text-gray-400'}`}
                  >
                    <span className="font-bold text-sm">Semua Aplikasi</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${selectedCategory === null ? 'bg-black/20' : 'bg-white/5 text-gray-500 group-hover:bg-yellow-500/20 group-hover:text-yellow-500'}`}>
                      {APK_DATA.length}
                    </span>
                  </button>
                  {Object.entries(categories).map(([cat, count]) => (
                    <button 
                      key={cat}
                      onClick={() => { setSelectedCategory(cat); setIsSidebarOpen(false); }}
                      className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group mt-1 ${selectedCategory === cat ? 'bg-gradient-to-br from-yellow-200 via-yellow-500 to-yellow-700 text-black shadow-lg shadow-yellow-500/20' : 'hover:bg-white/5 text-gray-400'}`}
                    >
                      <span className="font-bold text-sm">{cat}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${selectedCategory === cat ? 'bg-black/20' : 'bg-white/5 text-gray-500 group-hover:bg-yellow-500/20 group-hover:text-yellow-500'}`}>
                        {count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Telegram Promo */}
              <div className="mt-6 bg-blue-500 rounded-2xl p-6 text-white shadow-lg shadow-blue-200 relative overflow-hidden">
                <div className="relative z-10">
                  <h4 className="font-bold text-lg mb-2">Join Telegram</h4>
                  <p className="text-xs text-blue-100 mb-4 opacity-80">Dapatkan update APK Mod terbaru setiap hari!</p>
                  <a 
                    href="https://t.me/AllApkModzMxM" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white text-blue-500 px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors"
                  >
                    Gabung Sekarang
                  </a>
                </div>
                <div className="absolute -right-4 -bottom-4 opacity-20 transform rotate-12">
                  <Send size={80} />
                </div>
              </div>
            </aside>

            {/* Content Area */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col items-center mb-16">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="relative"
                >
                  <div className="absolute inset-0 bg-yellow-500/20 blur-[100px] rounded-full"></div>
                  <motion.img 
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    src={LOGO_URL} 
                    alt="Character" 
                    className="w-full max-w-[320px] object-contain drop-shadow-[0_35px_35px_rgba(212,175,55,0.3)] relative z-10"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
                <h1 className="text-6xl font-display font-black text-white mt-8 tracking-tighter italic">
                  Manz<span className="gold-text">Modz</span>
                </h1>
                <p className="text-yellow-500/60 font-black uppercase tracking-[0.5em] text-xs mt-4">Premium Mod Directory</p>
              </div>

              {/* Featured Apps */}
              <section className="mb-16">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-1 h-8 bg-yellow-500 rounded-full"></div>
                  <h3 className="text-xl font-display font-black text-white uppercase tracking-widest italic">Aplikasi Unggulan</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                  {featuredAPKs.map(apk => (
                    <motion.div 
                      whileHover={{ y: -10 }}
                      key={apk.id}
                      onClick={() => handleAPKClick(apk.id)}
                      className="glass-card p-5 rounded-3xl hover:bg-white/10 hover:border-yellow-500/30 transition-all duration-500 cursor-pointer group text-center relative overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative w-24 h-24 mx-auto mb-4">
                        <img src={apk.logo} alt={apk.name} className="w-full h-full rounded-3xl object-cover shadow-2xl group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                        <div className="absolute -top-2 -right-2 bg-gradient-to-br from-yellow-200 to-yellow-600 text-black p-1.5 rounded-xl shadow-lg">
                          <Heart size={14} fill="currentColor" />
                        </div>
                      </div>
                      <h4 className="font-black text-white line-clamp-1 group-hover:gold-text transition-colors text-lg">{apk.name}</h4>
                      <p className="text-[10px] text-yellow-500/50 font-black uppercase tracking-[0.2em] mb-3">{apk.category}</p>
                      <div className="flex items-center justify-center gap-1.5 text-gray-500 text-xs font-black">
                        <Eye size={14} className="text-yellow-500/50" />
                        <span>{hits[apk.id] || 0}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Streaming Drama Slider */}
              <section className="mb-16">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-1 h-8 bg-yellow-500 rounded-full"></div>
                    <h3 className="text-xl font-display font-black text-white uppercase tracking-widest italic">Streaming Drama</h3>
                  </div>
                  <button className="gold-text font-black text-xs uppercase tracking-widest flex items-center gap-1 hover:opacity-80 transition-opacity">
                    Lihat Semua <ChevronRight size={14} />
                  </button>
                </div>
                <div className="flex gap-6 overflow-x-auto pb-6 custom-scrollbar snap-x">
                  {streamingDramaAPKs.map(apk => (
                    <div 
                      key={apk.id}
                      onClick={() => handleAPKClick(apk.id)}
                      className="min-w-[240px] glass-card p-6 rounded-3xl hover:bg-white/10 transition-all duration-500 cursor-pointer snap-start group"
                    >
                      <div className="relative w-20 h-20 mb-4">
                        <img src={apk.logo} alt={apk.name} className="w-full h-full rounded-2xl object-cover shadow-2xl group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                      </div>
                      <h4 className="font-black text-white line-clamp-1 text-lg group-hover:gold-text transition-colors">{apk.name}</h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-2 leading-relaxed font-medium">{apk.description}</p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-[10px] bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-lg font-black uppercase tracking-widest border border-yellow-500/20">{apk.version}</span>
                        <div className="flex items-center gap-1.5 text-gray-500 text-[10px] font-black">
                          <Eye size={12} className="text-yellow-500/50" />
                          <span>{hits[apk.id] || 0}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Main Grid Controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 glass-card p-5 rounded-3xl">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-2.5 rounded-xl transition-all duration-500 ${viewMode === 'grid' ? 'bg-gradient-to-br from-yellow-200 to-yellow-600 text-black shadow-lg shadow-yellow-500/20' : 'bg-white/5 text-gray-500 hover:bg-white/10'}`}
                  >
                    <Grid size={20} />
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2.5 rounded-xl transition-all duration-500 ${viewMode === 'list' ? 'bg-gradient-to-br from-yellow-200 to-yellow-600 text-black shadow-lg shadow-yellow-500/20' : 'bg-white/5 text-gray-500 hover:bg-white/10'}`}
                  >
                    <ListIcon size={20} />
                  </button>
                  <div className="h-8 w-px bg-white/10 mx-2"></div>
                  <span className="text-xs font-black text-gray-500 uppercase tracking-widest">
                    Database: <span className="gold-text">{filteredAPKs.length}</span> APK
                  </span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] whitespace-nowrap">Sort By:</span>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-black text-gray-300 outline-none focus:ring-2 focus:ring-yellow-500 w-full sm:w-auto appearance-none cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    <option value="latest" className="bg-premium-black">Versi Terbaru</option>
                    <option value="popular" className="bg-premium-black">Paling Populer</option>
                    <option value="name-az" className="bg-premium-black">Nama (A-Z)</option>
                    <option value="name-za" className="bg-premium-black">Nama (Z-A)</option>
                  </select>
                </div>
              </div>

              {/* APK Grid/List */}
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'flex flex-col gap-4'}>
                <AnimatePresence mode="popLayout">
                  {filteredAPKs.map((apk) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      key={apk.id}
                      onClick={() => handleAPKClick(apk.id)}
                      className={`
                        glass-card hover:bg-white/10 hover:border-yellow-500/30 transition-all duration-500 cursor-pointer group relative overflow-hidden
                        ${viewMode === 'grid' ? 'p-6 rounded-[32px] flex flex-col' : 'p-5 rounded-2xl flex items-center gap-6'}
                      `}
                    >
                      <div className={`relative flex-shrink-0 ${viewMode === 'grid' ? 'w-24 h-24 mb-6' : 'w-20 h-20'}`}>
                        <img src={apk.logo} alt={apk.name} className="w-full h-full rounded-3xl object-cover shadow-2xl group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                        <div className="absolute -bottom-2 -right-2 bg-gradient-to-br from-yellow-200 to-yellow-600 text-black p-1.5 rounded-xl shadow-xl">
                          <CheckCircle2 size={16} />
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="font-black text-white text-xl line-clamp-1 group-hover:gold-text transition-colors">{apk.name}</h4>
                          <span className="text-[10px] font-black bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-lg uppercase whitespace-nowrap border border-yellow-500/20">{apk.version}</span>
                        </div>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mt-1">{apk.category}</p>
                        <p className={`text-sm text-gray-400 mt-4 leading-relaxed line-clamp-2 font-medium ${viewMode === 'list' ? 'hidden sm:line-clamp-1' : ''}`}>
                          {apk.description}
                        </p>
                        
                        <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-5">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5 text-gray-500 text-xs font-black">
                              <Eye size={16} className="text-yellow-500/50" />
                              <span>{hits[apk.id] || 0}</span>
                            </div>
                          </div>
                          <button className="bg-white/5 group-hover:bg-gradient-to-br group-hover:from-yellow-200 group-hover:to-yellow-600 text-gray-500 group-hover:text-black p-2.5 rounded-xl transition-all duration-500 shadow-lg">
                            <Download size={20} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Comments Section */}
              <section className="mt-16 glass-card rounded-[32px] overflow-hidden">
                <div className="p-6 bg-white/5 border-b border-white/5 flex items-center gap-2">
                  <MessageSquare size={20} className="text-yellow-500" />
                  <h3 className="text-xl font-display font-black text-white italic">Komentar Premium</h3>
                </div>
                <div className="p-8">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.target as HTMLFormElement;
                      const name = (form.elements.namedItem('name') as HTMLInputElement).value;
                      const text = (form.elements.namedItem('text') as HTMLTextAreaElement).value;
                      if (name && text) {
                        addComment(name, text);
                        form.reset();
                      }
                    }}
                    className="space-y-6 mb-12"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <input 
                        name="name"
                        type="text" 
                        placeholder="Nama Anda" 
                        required
                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-yellow-500 outline-none font-bold text-white placeholder:text-gray-600"
                      />
                    </div>
                    <textarea 
                      name="text"
                      placeholder="Tulis komentar premium Anda..." 
                      required
                      rows={3}
                      className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-yellow-500 outline-none font-bold text-white placeholder:text-gray-600 resize-none"
                    ></textarea>
                    <button type="submit" className="bg-gradient-to-br from-yellow-200 via-yellow-500 to-yellow-700 text-black px-10 py-4 rounded-2xl font-black shadow-xl shadow-yellow-500/20 hover:opacity-90 transition-all flex items-center gap-2 uppercase tracking-widest text-xs">
                      Kirim Komentar <Send size={18} />
                    </button>
                  </form>

                  <div className="space-y-8">
                    {comments.length > 0 ? comments.map(comment => (
                      <div key={comment.id} className="flex gap-6 group">
                        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-yellow-500 flex-shrink-0 group-hover:bg-yellow-500/10 transition-colors">
                          <User size={28} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-black text-white text-lg">{comment.name}</h5>
                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{comment.time}</span>
                          </div>
                          <p className="text-gray-400 leading-relaxed font-medium">{comment.text}</p>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-12 text-gray-600 font-black uppercase tracking-[0.3em] text-xs">Belum ada komentar premium.</div>
                    )}
                  </div>
                </div>
              </section>

              {/* Request APK Section */}
              <section className="mt-8 glass-card rounded-[32px] overflow-hidden">
                <div className="p-6 bg-white/5 border-b border-white/5 flex items-center gap-2">
                  <History size={20} className="text-yellow-500" />
                  <h3 className="text-xl font-display font-black text-white italic">Request APK Premium</h3>
                </div>
                <div className="p-8">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.target as HTMLFormElement;
                      const userName = (form.elements.namedItem('userName') as HTMLInputElement).value;
                      const appName = (form.elements.namedItem('appName') as HTMLInputElement).value;
                      if (userName && appName) {
                        addRequest(userName, appName);
                        form.reset();
                      }
                    }}
                    className="flex flex-col sm:flex-row gap-6 mb-12"
                  >
                    <input 
                      name="userName"
                      type="text" 
                      placeholder="Nama Anda" 
                      required
                      className="flex-1 px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-yellow-500 outline-none font-bold text-white placeholder:text-gray-600"
                    />
                    <input 
                      name="appName"
                      type="text" 
                      placeholder="Nama Aplikasi yang di-request" 
                      required
                      className="flex-[2] px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-yellow-500 outline-none font-bold text-white placeholder:text-gray-600"
                    />
                    <button type="submit" className="bg-white/5 border border-white/10 text-yellow-500 px-10 py-4 rounded-2xl font-black hover:bg-yellow-500/10 transition-all uppercase tracking-widest text-xs">
                      Request
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {requests.map(req => (
                      <div key={req.id} className="p-5 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between group hover:border-yellow-500/30 transition-colors">
                        <div>
                          <h5 className="font-black text-white group-hover:gold-text transition-colors">{req.appName}</h5>
                          <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Oleh: {req.userName}</p>
                        </div>
                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{req.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>
        ) : (
          /* Detail View */
          <div className="max-w-5xl mx-auto">
            <button 
              onClick={() => setCurrentView({ type: 'home' })}
              className="mb-10 flex items-center gap-2 text-gray-500 font-black uppercase tracking-widest text-xs hover:gold-text transition-all group"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              Back to Premium Directory
            </button>

            {currentAPK && (
              <div className="space-y-12">
                {/* Main Info Card */}
                <div className="glass-card rounded-[48px] p-10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-500/10 rounded-full -mr-48 -mt-48 blur-[100px]"></div>
                  
                  <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center md:items-start text-center md:text-left">
                    <div className="relative">
                      <div className="absolute inset-0 bg-yellow-500/20 blur-2xl rounded-full"></div>
                      <img 
                        src={currentAPK.logo} 
                        alt={currentAPK.name} 
                        className="w-48 h-48 rounded-[40px] shadow-2xl object-cover border-4 border-white/10 relative z-10"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-6">
                        <span className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                          {currentAPK.category}
                        </span>
                        <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                          <History size={14} className="text-yellow-500/50" />
                          {currentAPK.date}
                        </span>
                      </div>
                      <h1 className="text-5xl md:text-7xl font-display font-black text-white tracking-tighter mb-6 italic">
                        {currentAPK.name}
                      </h1>
                      <p className="text-xl text-gray-400 leading-relaxed font-medium mb-10 max-w-2xl">
                        {currentAPK.description}
                      </p>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                        <div className="bg-white/5 p-5 rounded-3xl text-center border border-white/5">
                          <span className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Version</span>
                          <span className="font-black text-white">{currentAPK.version}</span>
                        </div>
                        <div className="bg-white/5 p-5 rounded-3xl text-center border border-white/5">
                          <span className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Arch</span>
                          <span className="font-black text-white">{currentAPK.info.architecture}</span>
                        </div>
                        <div className="bg-white/5 p-5 rounded-3xl text-center border border-white/5">
                          <span className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Android</span>
                          <span className="font-black text-white">{currentAPK.info.androidSupport}</span>
                        </div>
                        <div className="bg-white/5 p-5 rounded-3xl text-center border border-white/5">
                          <span className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Hits</span>
                          <span className="font-black text-white">{hits[currentAPK.id] || 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Changelog & Features */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="glass-card rounded-[40px] p-10">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-12 h-12 bg-yellow-500/10 text-yellow-500 rounded-2xl flex items-center justify-center border border-yellow-500/20">
                        <CheckCircle2 size={24} />
                      </div>
                      <h3 className="text-2xl font-display font-black text-white italic">Fitur Premium MOD</h3>
                    </div>
                    <ul className="space-y-5">
                      {currentAPK.changelog.map((item, i) => (
                        <li key={i} className="flex items-start gap-4 text-gray-400 font-medium">
                          <div className="w-6 h-6 bg-yellow-500/10 text-yellow-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                            <CheckCircle2 size={14} />
                          </div>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="glass-card rounded-[40px] p-10">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-12 h-12 bg-white/5 text-gray-400 rounded-2xl flex items-center justify-center border border-white/10">
                        <Info size={24} />
                      </div>
                      <h3 className="text-2xl font-display font-black text-white italic">Informasi Teknis</h3>
                    </div>
                    <div className="space-y-6">
                      <div className="flex justify-between items-center py-3 border-b border-white/5">
                        <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Developer</span>
                        <span className="font-black text-white">{currentAPK.info.developer}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-white/5">
                        <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Category</span>
                        <span className="font-black text-white">{currentAPK.category}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-white/5">
                        <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Last Update</span>
                        <span className="font-black text-white">{currentAPK.date}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Download Area */}
                <div className="bg-gradient-to-br from-yellow-600 to-yellow-900 rounded-[48px] p-16 text-center text-black shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                  <div className="relative z-10">
                    <h2 className="text-4xl font-display font-black mb-6 italic">Unlock Premium Experience</h2>
                    <p className="text-black/70 font-bold mb-12 max-w-xl mx-auto text-lg">
                      Aplikasi ini telah diverifikasi dan dimodifikasi untuk memberikan fitur eksklusif tanpa batasan.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                      <a 
                        href={currentAPK.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto bg-black text-yellow-500 px-12 py-6 rounded-[24px] font-black text-xl shadow-2xl hover:scale-105 transition-all flex items-center justify-center gap-4 group/btn"
                      >
                        Download Premium <Download size={28} className="group-hover/btn:translate-y-1 transition-transform" />
                      </a>
                      <a 
                        href="https://t.me/AllApkModzMxM" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto bg-white/20 hover:bg-white/30 text-black px-12 py-6 rounded-[24px] font-black text-xl backdrop-blur-md transition-all flex items-center justify-center gap-4"
                      >
                        Join Exclusive <Send size={28} />
                      </a>
                    </div>
                    <p className="mt-12 text-[10px] font-black text-black/40 uppercase tracking-[0.5em]">
                      Crafted by Manz × Mayimi MODS
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-premium-black border-t border-white/5 pt-20 pb-10 mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-200 via-yellow-500 to-yellow-700 rounded-2xl flex items-center justify-center text-black font-black text-2xl shadow-xl shadow-yellow-500/20">
                  M
                </div>
                <span className="text-3xl font-display font-black tracking-tighter text-white italic">
                  Manz<span className="gold-text">Modz</span>
                </span>
              </div>
              <p className="text-gray-500 font-medium leading-relaxed mb-8">
                The ultimate destination for premium Android modifications. Secure, verified, and exclusive content for the elite user.
              </p>
              <div className="flex items-center gap-6">
                <a href="#" className="text-gray-500 hover:gold-text transition-all font-black text-[10px] uppercase tracking-widest">About</a>
                <a href="#" className="text-gray-500 hover:gold-text transition-all font-black text-[10px] uppercase tracking-widest">Privacy</a>
              </div>
            </div>

            <div>
              <h4 className="font-black text-white uppercase tracking-[0.3em] text-[10px] mb-8">Exclusive Categories</h4>
              <ul className="space-y-5">
                {Object.keys(categories).slice(0, 5).map(cat => (
                  <li key={cat}>
                    <button 
                      onClick={() => { setSelectedCategory(cat); setCurrentView({ type: 'home' }); window.scrollTo(0, 0); }}
                      className="text-gray-500 hover:gold-text font-bold transition-all flex items-center gap-3 group"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/30 group-hover:bg-yellow-500 transition-colors"></div>
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-black text-white uppercase tracking-[0.3em] text-[10px] mb-8">Support & Connect</h4>
              <ul className="space-y-5">
                <li>
                  <a href="https://t.me/AllApkModzMxM" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 text-gray-500 hover:text-blue-400 font-bold transition-all group">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-blue-500/10 group-hover:text-blue-400 transition-all border border-white/5">
                      <Send size={18} />
                    </div>
                    Telegram VIP
                  </a>
                </li>
                <li>
                  <a href="https://saweria.co/ManzNov" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 text-gray-500 hover:text-yellow-500 font-bold transition-all group">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-yellow-500/10 group-hover:text-yellow-500 transition-all border border-white/5">
                      <Heart size={18} />
                    </div>
                    Support Project
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-black text-white uppercase tracking-[0.3em] text-[10px] mb-8">Newsletter</h4>
              <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-6">Stay updated with premium releases.</p>
              <div className="flex gap-3">
                <input type="email" placeholder="VIP Email" className="flex-1 bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-yellow-500 text-white" />
                <button className="bg-gradient-to-br from-yellow-200 to-yellow-600 text-black p-3 rounded-xl shadow-xl shadow-yellow-500/20">
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-gray-600 font-black text-[10px] uppercase tracking-[0.2em]">
              &copy; 2026 ManzModz Premium. Developed by <span className="text-gray-400">Manz &times; Mayimi MODS</span>
            </p>
            <div className="flex items-center gap-8">
              <span className="text-[10px] font-black text-gray-700 uppercase tracking-[0.4em]">Encrypted</span>
              <span className="text-[10px] font-black text-gray-700 uppercase tracking-[0.4em]">Verified</span>
              <span className="text-[10px] font-black text-gray-700 uppercase tracking-[0.4em]">Elite</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
