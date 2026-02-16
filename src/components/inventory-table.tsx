"use client";

import { useState } from "react";
import { AlertTriangle, Package, Trash2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unitCost: number;
  reorderPoint: number;
  supplier: string;
  category: string;
  lastRestocked: string;
}

interface InventoryTableProps {
  items: InventoryItem[];
  onDelete: (id: string) => void;
  onReorder: (id: string) => void;
  onUpdateStock: (id: string, newQuantity: number) => void;
  searchQuery: string;
  sortBy: string;
}

export function InventoryTable({ items, onDelete, onReorder, onUpdateStock, searchQuery, sortBy }: InventoryTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredItems = items
    .filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "quantity") return a.quantity - b.quantity;
      if (sortBy === "cost") return a.unitCost - b.unitCost;
      return 0;
    });

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      onDelete(id);
      setDeletingId(null);
    }, 200);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Package className="w-12 h-12 text-text-tertiary mb-4" />
        <h3 className="text-base font-medium text-text-primary mb-1">No inventory items</h3>
        <p className="text-sm text-text-secondary mb-4">Add your first product to get started</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border-default">
            <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary uppercase tracking-wider">Item</th>
            <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary uppercase tracking-wider">SKU</th>
            <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary uppercase tracking-wider">Stock</th>
            <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary uppercase tracking-wider">Unit Cost</th>
            <th className="text-left py-3 px-4 text-xs font-medium text-text-secondary uppercase tracking-wider">Status</th>
            <th className="text-right py-3 px-4 text-xs font-medium text-text-secondary uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-default">
          {filteredItems.map((item) => (
            <tr 
              key={item.id} 
              className={cn(
                "group transition-all duration-150",
                deletingId === item.id ? "opacity-0 translate-x-4" : "opacity-100",
                item.quantity <= item.reorderPoint && "bg-error/5"
              )}
            >
              <td className="py-3 px-4">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-text-primary">{item.name}</span>
                  <span className="text-xs text-text-secondary">{item.category}</span>
                </div>
              </td>
              <td className="py-3 px-4 text-sm text-text-secondary font-mono">{item.sku}</td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-sm font-medium tabular-nums",
                    item.quantity <= item.reorderPoint ? "text-error" : "text-text-primary"
                  )}>
                    {item.quantity}
                  </span>
                  <button 
                    onClick={() => onUpdateStock(item.id, item.quantity + 10)}
                    className="p-1 hover:bg-bg-hover rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Plus className="w-3 h-3 text-text-secondary" />
                  </button>
                </div>
              </td>
              <td className="py-3 px-4 text-sm text-text-primary tabular-nums">${item.unitCost.toFixed(2)}</td>
              <td className="py-3 px-4">
                {item.quantity <= item.reorderPoint ? (
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-error" />
                    <span className="text-xs font-medium text-error">Low Stock</span>
                  </div>
                ) : (
                  <span className="text-xs text-success font-medium">In Stock</span>
                )}
              </td>
              <td className="py-3 px-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  {item.quantity <= item.reorderPoint && (
                    <button
                      onClick={() => onReorder(item.id)}
                      className="px-3 py-1.5 text-xs font-medium bg-accent text-white rounded-md hover:bg-accent-hover transition-colors"
                    >
                      Reorder
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-text-secondary hover:text-error hover:bg-error/10 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}