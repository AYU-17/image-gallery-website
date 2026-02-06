"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface ImageItem {
  _id: string;
  imageUrl: string;
  title: string;
  likesCount: number;
  likedBy: string[];
}

export default function HomePage() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Check for login flag on mount
    const loggedIn = localStorage.getItem("isUserLoggedIn") === "true";
    const storedUserId = localStorage.getItem("userId");
    setIsLoggedIn(loggedIn);
    setUserId(storedUserId);
    fetchImages(sort);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchImages = async (sortOption: string) => {
    setLoading(true);
    try {
      // images endpoint is public, no need for credentials unless checking personal likes state logic?
      // Actually simple fetch is fine.
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/images?sort=${sortOption}`
      );
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setImages(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSort = e.target.value;
    setSort(newSort);
    fetchImages(newSort);
  };

  const toggleLike = async (imageId: string) => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    // Optimistic update
    setImages((prev) =>
      prev.map((img) => {
        if (img._id === imageId) {
          const isLiked = userId && img.likedBy?.includes(userId);
          const newLikesCount = isLiked ? img.likesCount - 1 : img.likesCount + 1;
          const newLikedBy = isLiked
            ? img.likedBy.filter((id) => id !== userId)
            : [...img.likedBy, userId!];

          return { ...img, likesCount: newLikesCount, likedBy: newLikedBy };
        }
        return img;
      })
    );

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/images/${imageId}/like`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include" // Send cookie
        }
      );

      if (res.ok) {
        const data = await res.json();
        // Sync with server truth
        setImages((prev) =>
          prev.map((img) =>
            img._id === imageId ? { ...img, likesCount: data.likesCount, likedBy: data.likedBy } : img
          )
        );
      }
    } catch (error) {
      console.error("Like failed", error);
      fetchImages(sort); // revert on error
    }
  };

  const handleLogout = () => {
    // Ideally call backend to clear cookie, but for now clear local state
    // We can also call a fetch to /logout endpoint if created
    localStorage.removeItem("isUserLoggedIn");
    localStorage.removeItem("userId");
    setIsLoggedIn(false);
    setUserId(null);

    // Optional: force reload to clear httpOnly cookies if we had a logout endpoint
    // document.cookie = ... (cannot clear httpOnly)
    // For now we just assume session ends or user is logically logged out in UI
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-black/70 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <span className="font-bold text-xl tracking-tight">
                GalleryPro
              </span>
            </div>

            <div className="flex items-center gap-4">
              {isLoggedIn ? (
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => router.push("/liked")}
                    className="text-sm font-medium text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    Liked Images
                  </button>
                  <button
                    onClick={handleLogout}
                    className="text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => router.push("/login")}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-all shadow-lg hover:shadow-indigo-500/30"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-4">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">
            Explore Collection
          </h1>

          <div className="relative">
            <select
              value={sort}
              onChange={handleSortChange}
              className="appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 py-2 pl-4 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer shadow-sm"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Popular</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
            {images.map((img) => (
              <div
                key={img._id}
                className="group relative break-inside-avoid rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 bg-white dark:bg-gray-800"
              >
                <div className="relative w-full">
                  {/* Fallback to simple img for external urls to avoid config hassle initially */}
                  <img
                    src={img.imageUrl}
                    alt={img.title}
                    className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <p className="text-white font-medium truncate">{img.title}</p>
                  </div>
                </div>

                <div className="p-4 flex justify-between items-center bg-white dark:bg-gray-800/90 backdrop-blur-sm absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <span className="text-sm font-semibold flex items-center gap-1">
                    <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" /></svg>
                    {img.likesCount}
                  </span>

                  <button
                    onClick={() => toggleLike(img._id)}
                    className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-500 transition-colors"
                    title={isLoggedIn ? "Like/Unlike" : "Login to like"}
                  >
                    <svg
                      className="w-5 h-5"
                      fill={userId && img.likedBy?.includes(userId) ? "currentColor" : "none"}
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && images.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <p>No images found. Upload some from the Admin Dashboard!</p>
          </div>
        )}
      </main>
    </div>
  );
}