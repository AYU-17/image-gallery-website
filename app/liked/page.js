"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LikedPage() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const loggedIn = localStorage.getItem("isUserLoggedIn") === "true";
      
      if (!loggedIn) {
        router.push("/login");
        return;
      }

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/images/liked`,
          {
            credentials: "include" // sends userToken cookie
          }
        );

        if (res.ok) {
          const data = await res.json();
          setImages(data);
        } else {
          console.error("Failed to fetch liked images");
        }
      } catch (error) {
        console.error("Error fetching liked images:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAuthAndFetch();
  }, [router]);

  // Handle unlike from the liked page?
  // For now just display finding them. Implementing toggleLike here would be duplicate logic 
  // unless extracted to a hook/component.

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
       <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-black/70 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-bold text-xl tracking-tight">GalleryPro</span>
            </div>
            
            <button
              onClick={() => router.push("/")}
              className="text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
            >
              Back to Feed
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-600 mb-10">
          Liked Collection
        </h1>

        {loading ? (
           <div className="flex justify-center items-center py-20">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
           </div>
        ) : images.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p>You haven't liked any images yet.</p>
            <button onClick={() => router.push("/")} className="mt-4 text-indigo-600 hover:underline">Go explore!</button>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
            {images.map((img) => (
              <div key={img._id} className="group relative break-inside-avoid rounded-2xl overflow-hidden shadow-md bg-white dark:bg-gray-800">
                <img
                  src={img.imageUrl}
                  alt={img.title}
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <p className="text-white font-medium truncate">{img.title}</p>
                </div>
                <div className="p-4 flex justify-between items-center bg-white dark:bg-gray-800">
                   <span className="text-sm font-semibold flex items-center gap-1">
                    ❤️ {img.likesCount}
                   </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}