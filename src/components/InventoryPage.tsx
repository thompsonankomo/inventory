"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Plus,
  Filter,
  Loader2,
  AlertTriangle,
  Package,
  Layers,
  RefreshCw,
} from "lucide-react";
import Navbar from "./Navbar";
import BoardCard from "./BoardCard";
import BoardForm from "./BoardForm";

interface Board {
  id: number;
  name: string;
  type: string;
  thickness: string | null;
  dimensions: string | null;
  quantity: number;
  price: string | null;
  supplier: string | null;
  location: string | null;
  description: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

interface User {
  id: number;
  email: string;
  name: string | null;
  role: string;
}

interface InventoryPageProps {
  user: User;
}

export default function InventoryPage({ user }: InventoryPageProps) {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    lowStock: 0,
    outOfStock: 0,
    totalValue: 0,
  });

  const isAdmin = user.role === "admin";

  const applyBoardData = useCallback((allBoards: Board[]) => {
    const lowStock = allBoards.filter(
      (b) => b.quantity > 0 && b.quantity < 20
    ).length;
    const outOfStock = allBoards.filter((b) => b.quantity <= 0).length;
    const totalValue = allBoards.reduce(
      (sum, b) => sum + (Number(b.price) || 0) * b.quantity,
      0
    );

    setBoards(allBoards);
    setStats({
      total: allBoards.length,
      lowStock,
      outOfStock,
      totalValue,
    });
  }, []);

  const fetchBoards = useCallback(
    async (showLoading = false) => {
      if (showLoading) {
        setLoading(true);
      }

      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (typeFilter) params.set("type", typeFilter);

        const res = await fetch(`/api/boards?${params.toString()}`);
        const data = await res.json();
        applyBoardData(data.boards || []);
      } catch (error) {
        console.error("Failed to fetch boards:", error);
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    },
    [applyBoardData, search, typeFilter]
  );

  useEffect(() => {
    let cancelled = false;

    const loadBoards = async () => {
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (typeFilter) params.set("type", typeFilter);

        const res = await fetch(`/api/boards?${params.toString()}`);
        const data = await res.json();

        if (cancelled) return;
        applyBoardData(data.boards || []);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch boards:", error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadBoards();

    return () => {
      cancelled = true;
    };
  }, [applyBoardData, search, typeFilter]);

  const handleEdit = (board: Board) => {
    setEditingBoard(board);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      return;
    }

    try {
      const res = await fetch(`/api/boards/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBoards((prev) => prev.filter((b) => b.id !== id));
        setDeleteConfirm(null);
        fetchBoards();
      }
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingBoard(null);
  };

  const boardTypes = [
    "All",
    "Plywood",
    "MDF",
    "Particle Board",
    "Hardboard",
    "OSB",
    "Chipboard",
    "Fiberboard",
    "Other",
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats Cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Package size={20} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Items</p>
                <p className="text-xl font-bold text-slate-900">{stats.total}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <Layers size={20} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Inventory Value</p>
                <p className="text-xl font-bold text-slate-900">
                  ${stats.totalValue.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <AlertTriangle size={20} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Low Stock</p>
                <p className="text-xl font-bold text-slate-900">{stats.lowStock}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <AlertTriangle size={20} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Out of Stock</p>
                <p className="text-xl font-bold text-slate-900">{stats.outOfStock}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search boards, suppliers, locations..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
            <button
              onClick={() => void fetchBoards(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700"
              title="Refresh"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                setEditingBoard(null);
                setShowForm(true);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-amber-700"
            >
              <Plus size={18} />
              Add Board
            </button>
          )}
        </div>

        {/* Type Filter */}
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
          <Filter size={16} className="shrink-0 text-slate-400" />
          {boardTypes.map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type === "All" ? "" : type)}
              className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
                (type === "All" && !typeFilter) || typeFilter === type
                  ? "bg-amber-600 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Delete Confirmation */}
        {deleteConfirm !== null && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-red-700">
                Are you sure you want to delete this board? This action cannot be undone.
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Boards Grid */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 size={32} className="animate-spin text-amber-600" />
          </div>
        ) : boards.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
            <Package size={40} className="mb-3 text-slate-300" />
            <p className="text-sm font-medium text-slate-500">
              No boards found
            </p>
            <p className="text-xs text-slate-400">
              {search || typeFilter
                ? "Try adjusting your search or filters"
                : isAdmin
                ? "Add your first board to get started"
                : "The inventory is currently empty"}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                isAdmin={isAdmin}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <BoardForm
          key={editingBoard?.id ?? "new"}
          board={editingBoard}
          onClose={handleFormClose}
          onSuccess={() => void fetchBoards(true)}
        />
      )}
    </div>
  );
}
