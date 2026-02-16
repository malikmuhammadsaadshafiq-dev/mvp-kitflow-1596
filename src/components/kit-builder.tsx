"use client";

import { useState, useRef } from "react";
import { Package, Plus, Trash2, GripVertical, Sparkles, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { askAI } from "@/lib/ai";

interface InventoryItem {
  id: string;
  name: string;
  unitCost: number;
  quantity: number;
}

interface KitItem {
  itemId: string;
  quantity: number;
  item: InventoryItem;
}

interface Kit {
  id: string;
  name: string;
  items: KitItem[];
  sellingPrice: number;
}

interface KitBuilderProps {
  inventory: InventoryItem[];
  kits: Kit[];
  onSaveKit: (kit: Kit) => void;
  onDeleteKit: (id: string) => void;
}

export function KitBuilder({ inventory, kits, onSaveKit, onDeleteKit }: KitBuilderProps) {
  const [currentKit, setCurrentKit] = useState<KitItem[]>([]);
  const [kitName, setKitName] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [draggedItem, setDraggedItem] = useState<InventoryItem | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [fileImportError, setFileImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalCost = currentKit.reduce((sum, ki) => sum + (ki.item.unitCost * ki.quantity), 0);
  const margin = sellingPrice ? ((parseFloat(sellingPrice) - totalCost) / parseFloat(sellingPrice)) * 100 : 0;

  const handleDragStart = (item: InventoryItem) => {
    setDraggedItem(item);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedItem) {
      const existing = currentKit.find(ki => ki.itemId === draggedItem.id);
      if (existing) {
        setCurrentKit(currentKit.map(ki => 
          ki.itemId === draggedItem.id 
            ? { ...ki, quantity: ki.quantity + 1 }
            : ki
        ));
      } else {
        setCurrentKit([...currentKit, { itemId: draggedItem.id, quantity: 1, item: draggedItem }]);
      }
      setDraggedItem(null);
    }
  };

  const removeFromKit = (itemId: string) => {
    setCurrentKit(currentKit.filter(ki => ki.itemId !== itemId));
  };

  const updateQuantity = (itemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromKit(itemId);
    } else {
      setCurrentKit(currentKit.map(ki => ki.itemId === itemId ? { ...ki, quantity: qty } : ki));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kitName || currentKit.length === 0 || !sellingPrice) return;
    
    onSaveKit({
      id: Math.random().toString(36).substr(2, 9),
      name: kitName,
      items: currentKit,
      sellingPrice: parseFloat(sellingPrice),
    });
    
    setCurrentKit([]);
    setKitName("");
    setSellingPrice("");
    setAiSuggestion(null);
  };

  const analyzeWithAI = async () => {
    if (currentKit.length === 0) return;
    setAiLoading(true);
    try {
      const prompt = `Analyze this subscription box kit: ${currentKit.map(k => `${k.item.name} (cost $${k.item.unitCost})`).join(", ")}. Selling price: $${sellingPrice || "not set"}. Suggest optimal pricing and margin improvements in 2 sentences.`;
      const result = await askAI(prompt, "You are a subscription box business consultant. Provide concise, actionable advice.");
      setAiSuggestion(result);
    } catch (e) {
      setAiSuggestion("Unable to analyze at this time.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileImportError(null);
    setImportSuccess(null);
    
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        const data = JSON.parse(text);
        if (Array.isArray(data)) {
          setImportSuccess(`Imported ${data.length} items from ${file.name}`);
          setTimeout(() => setImportSuccess(null), 3000);
        } else {
          setFileImportError("Invalid file format: expected array");
        }
      } catch {
        setFileImportError("Invalid JSON file");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-text-primary">Available Items</h3>
          <input
            type="file"
            accept=".json,.csv"
            ref={fileInputRef}
            onChange={handleFileImport}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 text-xs text-accent hover:text-accent-hover font-medium"
          >
            <Upload className="w-3.5 h-3.5" />
            Import Items
          </button>
        </div>
        
        {fileImportError && (
          <div className="text-xs text-error bg-error/10 px-3 py-2 rounded-md">{fileImportError}</div>
        )}
        {importSuccess && (
          <div className="text-xs text-success bg-success/10 px-3 py-2 rounded-md">{importSuccess}</div>
        )}
        
        <div className="bg-bg-raised border border-border-default rounded-lg p-4 space-y-2 max-h-[400px] overflow-y-auto">
          {inventory.length === 0 ? (
            <div className="text-center py-8 text-text-secondary text-sm">
              <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No items available
            </div>
          ) : (
            inventory.map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => handleDragStart(item)}
                className="flex items-center justify-between p-3 bg-bg-base border border-border-default rounded-md cursor-move hover:border-accent transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="w-4 h-4 text-text-tertiary" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">{item.name}</p>
                    <p className="text-xs text-text-secondary">${item.unitCost.toFixed(2)} • {item.quantity} in stock</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const existing = currentKit.find(ki => ki.itemId === item.id);
                    if (existing) {
                      setCurrentKit(currentKit.map(ki => 
                        ki.itemId === item.id ? { ...ki, quantity: ki.quantity + 1 } : ki
                      ));
                    } else {
                      setCurrentKit([...currentKit, { itemId: item.id, quantity: 1, item }]);
                    }
                  }}
                  className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-bg-hover rounded"
                >
                  <Plus className="w-4 h-4 text-accent" />
                </button>
              </div>
            ))}
          )}
        </div>

        {kits.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-text-primary">Saved Kits</h3>
            {kits.map((kit) => (
              <div key={kit.id} className="flex items-center justify-between p-3 bg-bg-raised border border-border-default rounded-md">
                <div>
                  <p className="text-sm font-medium text-text-primary">{kit.name}</p>
                  <p className="text-xs text-text-secondary">{kit.items.length} items • ${kit.sellingPrice}</p>
                </div>
                <button
                  onClick={() => onDeleteKit(kit.id)}
                  className="p-1.5 text-text-secondary hover:text-error hover:bg-error/10 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div 
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={cn(
            "min-h-[300px] bg-bg-raised border-2 border-dashed border-border-default rounded-lg p-6 transition-colors",
            draggedItem && "border-accent bg-accent/5"
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-text-primary">Kit Builder</h3>
            <span className="text-xs text-text-secondary">Drop items here</span>
          </div>

          {currentKit.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Package className="w-12 h-12 text-text-tertiary mb-2" />
              <p className="text-sm text-text-secondary">Drag items here to build your kit</p>
            </div>
          ) : (
            <div className="space-y-2">
              {currentKit.map((kitItem) => (
                <div key={kitItem.itemId} className="flex items-center justify-between p-3 bg-bg-base border border-border-default rounded-md">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-text-primary">{kitItem.item.name}</span>
                    <span className="text-xs text-text-secondary">×</span>
                    <input
                      type="number"
                      min="1"
                      value={kitItem.quantity}
                      onChange={(e) => updateQuantity(kitItem.itemId, parseInt(e.target.value) || 0)}
                      className="w-16 h-8 px-2 text-sm bg-bg-base border border-border-default rounded focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-text-secondary tabular-nums">
                      ${(kitItem.item.unitCost * kitItem.quantity).toFixed(2)}
                    </span>
                    <button
                      onClick={() => removeFromKit(kitItem.itemId)}
                      className="p-1 text-text-secondary hover:text-error"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {currentKit.length > 0 && (
          <div className="bg-bg-raised border border-border-default rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">Total Cost</span>
              <span className="text-lg font-semibold text-text-primary tabular-nums">${totalCost.toFixed(2)}</span>
            </div>
            
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Kit Name</label>
                <input
                  type="text"
                  value={kitName}
                  onChange={(e) => setKitName(e.target.value)}
                  placeholder="e.g., Premium Coffee Box"
                  className="w-full h-8 px-3 text-sm bg-bg-base border border-border-default rounded-md focus:border-accent focus:outline-none"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Selling Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  placeholder="e.g., 49.99"
                  className="w-full h-8 px-3 text-sm bg-bg-base border border-border-default rounded-md focus:border-accent focus:outline-none"
                  required
                />
              </div>

              {sellingPrice && (
                <div className={cn(
                  "flex items-center justify-between p-3 rounded-md",
                  margin < 0 ? "bg-error/10" : "bg-success/10"
                )}>
                  <span className="text-sm font-medium text-text-primary">Margin</span>
                  <span className={cn(
                    "text-sm font-semibold tabular-nums",
                    margin < 0 ? "text-error" : "text-success"
                  )}>
                    {margin.toFixed(1)}%
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={analyzeWithAI}
                  disabled={aiLoading}
                  className="flex-1 h-8 px-4 text-sm font-medium border border-border-default text-text-primary rounded-md hover:bg-bg-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {aiLoading ? "Analyzing..." : <><Sparkles className="w-3.5 h-3.5" /> AI Analyze</>}
                </button>
                <button
                  type="submit"
                  className="flex-1 h-8 px-4 text-sm font-medium bg-accent text-white rounded-md hover:bg-accent-hover transition-colors"
                >
                  Save Kit
                </button>
              </div>
            </form>

            {aiSuggestion && (
              <div className="p-3 bg-bg-base border border-border-default rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span className="text-xs font-medium text-text-primary">AI Suggestion</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">{aiSuggestion}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}