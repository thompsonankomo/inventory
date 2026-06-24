"use client";

import { useState } from "react";
import {
  Package,
  MapPin,
  DollarSign,
  Ruler,
  Layers,
  Building2,
  FileText,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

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

interface BoardCardProps {
  board: Board;
  isAdmin: boolean;
  onEdit: (board: Board) => void;
  onDelete: (id: number) => void;
}

export default function BoardCard({
  board,
  isAdmin,
  onEdit,
  onDelete,
}: BoardCardProps) {
  const [expanded, setExpanded] = useState(false);

  const getStockStatus = (quantity: number) => {
    if (quantity <= 0) return { label: "Out of Stock", color: "bg-red-100 text-red-700" };
    if (quantity < 20) return { label: "Low Stock", color: "bg-amber-100 text-amber-700" };
    return { label: "In Stock", color: "bg-emerald-100 text-emerald-700" };
  };

  const stockStatus = getStockStatus(board.quantity);

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md hover:border-slate-300">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                <Layers size={12} className="mr-1" />
                {board.type}
              </span>
              <span
                className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${stockStatus.color}`}
              >
                {stockStatus.label}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 truncate">
              {board.name}
            </h3>
          </div>
          {isAdmin && (
            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={() => onEdit(board)}
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-amber-600"
                title="Edit"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => onDelete(board.id)}
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
            <Package size={14} className="text-slate-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">Quantity</p>
              <p className="text-sm font-semibold text-slate-800">
                {board.quantity} units
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
            <DollarSign size={14} className="text-slate-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">Price</p>
              <p className="text-sm font-semibold text-slate-800">
                {board.price ? `$${board.price}` : "N/A"}
              </p>
            </div>
          </div>
          {board.thickness && (
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
              <Ruler size={14} className="text-slate-400 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Thickness</p>
                <p className="text-sm font-semibold text-slate-800">
                  {board.thickness}
                </p>
              </div>
            </div>
          )}
          {board.dimensions && (
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
              <Ruler size={14} className="text-slate-400 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Dimensions</p>
                <p className="text-sm font-semibold text-slate-800">
                  {board.dimensions}
                </p>
              </div>
            </div>
          )}
        </div>

        {(board.supplier || board.location || board.description) && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700"
          >
            {expanded ? (
              <>
                <ChevronUp size={14} /> Less details
              </>
            ) : (
              <>
                <ChevronDown size={14} /> More details
              </>
            )}
          </button>
        )}

        {expanded && (
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            {board.supplier && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Building2 size={14} className="text-slate-400 shrink-0" />
                <span className="font-medium">Supplier:</span> {board.supplier}
              </div>
            )}
            {board.location && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <MapPin size={14} className="text-slate-400 shrink-0" />
                <span className="font-medium">Location:</span> {board.location}
              </div>
            )}
            {board.description && (
              <div className="flex items-start gap-2 text-sm text-slate-600">
                <FileText size={14} className="mt-0.5 text-slate-400 shrink-0" />
                <span>{board.description}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
