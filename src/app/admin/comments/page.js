"use client";

import React, { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { format } from "date-fns";

export default function AdminCommentsPage() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("pending");

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      try {
        const res = await apiClient.get("/comments/admin/all");
        if (!cancelled) {
          setComments(res.data.data || res.data || []);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError("Failed to fetch comments.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleModerate = async (id, status) => {
    try {
      await apiClient.patch(`/comments/admin/${id}`, { status });
      setComments((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update comment status");
    }
  };

  const filteredComments = comments.filter((c) => c.status === filter);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
          Comment Moderation
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 p-4 rounded-xl border border-red-200 dark:border-red-900 font-semibold">
          {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        {["pending", "approved", "rejected", "spam"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-6 py-2 rounded-full font-bold text-sm uppercase tracking-wider transition-colors ${
              filter === status
                ? "bg-orange-600 text-white shadow-sm"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-orange-500"
            }`}
          >
            {status} ({comments.filter((c) => c.status === status).length})
          </button>
        ))}
      </div>

      {/* Comments List */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">
          Loading...
        </div>
      ) : filteredComments.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">
            No comments found for status: {filter}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredComments.map((comment) => (
            <div
              key={comment.id}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center justify-between transition-all hover:border-orange-500/40 hover:shadow-md"
            >
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-800 dark:text-white font-black uppercase text-sm">
                    {String(comment.author_name || "AN").substring(0, 2)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {comment.author_name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                      {comment.author_email && <span>{comment.author_email} &bull; </span>}
                      <span>{format(new Date(comment.createdAt), "MMM d, yyyy h:mm a")}</span>
                      {comment.ip_hash && <span> &bull; IP: {comment.ip_hash.substring(0, 8)}...</span>}
                      {comment.Update && <span> &bull; Post ID: {comment.Update.id}</span>}
                    </div>
                  </div>
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm md:text-base mt-2 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  {comment.content}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto">
                {filter !== "approved" && (
                  <button
                    onClick={() => handleModerate(comment.id, "approved")}
                    className="flex-1 md:flex-none px-6 py-2 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 hover:bg-green-600 hover:text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors border border-green-200 dark:border-green-800 hover:border-green-600"
                  >
                    Approve
                  </button>
                )}
                {filter !== "rejected" && (
                  <button
                    onClick={() => handleModerate(comment.id, "rejected")}
                    className="flex-1 md:flex-none px-6 py-2 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 hover:bg-orange-600 hover:text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors border border-orange-200 dark:border-orange-800 hover:border-orange-600"
                  >
                    Reject
                  </button>
                )}
                {filter !== "spam" && (
                  <button
                    onClick={() => handleModerate(comment.id, "spam")}
                    className="flex-1 md:flex-none px-6 py-2 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-600 hover:text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors border border-red-200 dark:border-red-800 hover:border-red-600"
                  >
                    Mark Spam
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
