"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  LayoutDashboard, 
  Package, 
  Boxes, 
  Settings, 
  Search, 
  Plus, 
  Trash2, 
  AlertTriangle,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Download,
  Upload,
  Sparkles,
  GripVertical,
  X,
  Check,
  ArrowUpDown,
  MoreHorizontal,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { FileDropZone } from "@/components/file-drop-zone";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { askAI } from "@/lib/ai";

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitCost: number;
  retailPrice: number;
  stockQuantity: number;
  reorderPoint: number;
  supplier: string;
  lastRestocked: string;
  description: string;
}

interface KitItem {
  itemId: string;
  quantity: number;
}

interface Kit {
  id: string;
  name: string;
  items: KitItem[];
  retailPrice: number;
  status: "draft" | "active" | "discontinued";
  createdAt: string;
}

interface Order {
  id: string;
  kitId: string;
  quantity: number;
  shippedAt: string;
  status: "pending" | "shipped" | "delivered";
}

const INITIAL_ITEMS: InventoryItem[] = [
  { id: "1", name: "Artisan Coffee Beans - Ethiopia", sku: "CF-ETH-001", category: "Food & Beverage", unitCost: 8.50, retailPrice: 14.99, stockQuantity: 45, reorderPoint: 20, supplier: "Blue Mountain Roasters", lastRestocked: "2024-03-15", description: "Single-origin arabica beans with notes of blueberry and chocolate. Perfect for morning subscriptions." },
  { id: "2", name: "Organic Green Tea Sampler", sku: "TEA-ORG-002", category: "Food & Beverage", unitCost: 6.25, retailPrice: 12.50, stockQuantity: 12, reorderPoint: 15, supplier: "Zen Gardens Tea Co", lastRestocked: "2024-03-10", description: "Ceremonial grade matcha and sencha blend. Sustainably harvested from Kyoto prefecture." },
  { id: "3", name: "Handmade Ceramic Mug", sku: "MUG-CRM-003", category: "Home & Living", unitCost: 12.00, retailPrice: 28.00, stockQuantity: 78, reorderPoint: 25, supplier: "Clayworks Studio", lastRestocked: "2024-03-20", description: "Microwave and dishwasher safe stoneware. Each piece uniquely glazed by local artisans." },
  { id: "4", name: "Dark Chocolate Sea Salt Bar", sku: "CHOC-DK-004", category: "Food & Beverage", unitCost: 3.50, retailPrice: 7.99, stockQuantity: 156, reorderPoint: 50, supplier: "Cocoa Craft Chocolatiers", lastRestocked: "2024-03-22", description: "70% cacao with Himalayan pink salt. Vegan and gluten-free certified production facility." },
  { id: "5", name: "Lavender Soy Candle", sku: "CND-LAV-005", category: "Home & Living", unitCost: 8.00, retailPrice: 18.00, stockQuantity: 8, reorderPoint: 10, supplier: "Scented Dreams", lastRestocked: "2024-03-01", description: "40-hour burn time. Essential oil blend promotes relaxation and better sleep quality." },
  { id: "6", name: "Bath Bomb Set (4pc)", sku: "BTH-BOM-006", category: "Beauty & Wellness", unitCost: 9.50, retailPrice: 22.00, stockQuantity: 34, reorderPoint: 20, supplier: "Fizz & Bubble", lastRestocked: "2024-03-18", description: "Includes lavender, eucalyptus, rose, and citrus scents. Made with shea butter and coconut oil." },
  { id: "7", name: "Essential Oil Blend - Focus", sku: "OIL-FCS-007", category: "Beauty & Wellness", unitCost: 15.00, retailPrice: 32.00, stockQuantity: 23, reorderPoint: 10, supplier: "Pure Essence Oils", lastRestocked: "2024-03-12", description: "Rosemary, peppermint, and lemon blend designed to enhance concentration during work hours." },
  { id: "8", name: "Merino Wool Socks", sku: "SOCK-WOL-008", category: "Apparel", unitCost: 11.00, retailPrice: 24.00, stockQuantity: 67, reorderPoint: 30, supplier: "Comfort Knitwear", lastRestocked: "2024-03-08", description: "Temperature regulating natural fibers. Moisture-wicking properties keep feet dry all day." },
  { id: "9", name: "Minimalist Stationery Set", sku: "STAT-MIN-009", category: "Office & Paper", unitCost: 7.25, retailPrice: 16.50, stockQuantity: 89, reorderPoint: 25, supplier: "Paper & Ink Co", lastRestocked: "2024-03-19", description: "Includes 3 notebooks, 2 pens, and sticky notes. Recycled paper with FSC certification." },
  { id: "10", name: "Live Succulent - Echeveria", sku: "PLANT-EC-010", category: "Home & Living", unitCost: 4.50, retailPrice: 12.00, stockQuantity: 5, reorderPoint: 15, supplier: "Green Thumb Nursery", lastRestocked: "2024-02-28", description: "Low-maintenance desert plant in 4-inch ceramic pot. Includes care instructions card." },
  { id: "11", name: "Raw Wildflower Honey", sku: "HNY-WLD-011", category: "Food & Beverage", unitCost: 9.00, retailPrice: 19.99, stockQuantity: 42, reorderPoint: 20, supplier: "Bee Happy Apiaries", lastRestocked: "2024-03-21", description: "Unfiltered and unpasteurized. Sourced from local California wildflower fields." },
  { id: "12", name: "Oatmeal Lavender Soap", sku: "SOAP-OAT-012", category: "Beauty & Wellness", unitCost: 5.50, retailPrice: 11.00, stockQuantity: 112, reorderPoint: 40, supplier: "Clean Slate Soapery", lastRestocked: "2024-03-14", description: "Gentle exfoliating bar suitable for sensitive skin. Colloidal oatmeal soothes irritation." },
];

const INITIAL_KITS: Kit[] = [
  { id: "k1", name: "Morning Ritual Box", items: [{ itemId: "1", quantity: 1 }, { itemId: "3", quantity: 1 }, { itemId: "4", quantity: 2 }], retailPrice: 65.00, status: "active", createdAt: "2024-03-01" },
  { id: "k2", name: "Self-Care Sunday", items: [{ itemId: "5", quantity: 1 }, { itemId: "6", quantity: 1 }, { itemId: "7", quantity: 1 }, { itemId: "12", quantity: 1 }], retailPrice: 85.00, status: "active", createdAt: "2024-03-05" },
];

const INITIAL_ORDERS: Order[] = [
  { id: "o1", kitId: "k1", quantity: 5, shippedAt: "2024-03-20", status: "shipped" },
  { id: "o2", kitId: "k2", quantity: 3, shippedAt: "2024-03-21", status: "pending" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [kits, setKits] = useState<Kit[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "stock" | "category">("name");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showReorderModal, setShowReorderModal] = useState(false);
  const [reorderItem, setReorderItem] = useState<InventoryItem | null>(null);
  const [reorderQuantity, setReorderQuantity] = useState("");
  const [draggedItem, setDraggedItem] = useState<InventoryItem | null>(null);
  const [currentKit, setCurrentKit] = useState<Kit>({ id: "", name: "", items: [], retailPrice: 0, status: "draft", createdAt: "" });
  const [showKitBuilder, setShowKitBuilder] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [userName, setUserName] = useState("Alex Chen");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [newItem, setNewItem] = useState({
    name: "",
    sku: "",
    category: "",
    unitCost: "",
    retailPrice: "",
    stockQuantity: "",
    reorderPoint: "",
    supplier: "",
    description: "",
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const savedItems = localStorage.getItem("kitflow-items");
      const savedKits = localStorage.getItem("kitflow-kits");
      const savedOrders = localStorage.getItem("kitflow-orders");
      const savedDark = localStorage.getItem("kitflow-dark");
      const savedName = localStorage.getItem("kitflow-user");
      
      setItems(savedItems ? JSON.parse(savedItems) : INITIAL_ITEMS);
      setKits(savedKits ? JSON.parse(savedKits) : INITIAL_KITS);
      setOrders(savedOrders ? JSON.parse(savedOrders) : INITIAL_ORDERS);
      if (savedDark) setDarkMode(savedDark === "true");
      if (savedName) setUserName(savedName);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem("kitflow-items", JSON.stringify(items));
      localStorage.setItem("kitflow-kits", JSON.stringify(kits));
      localStorage.setItem("kitflow-orders", JSON.stringify(orders));
      localStorage.setItem("kitflow-dark", String(darkMode));
      localStorage.setItem("kitflow-user", userName);
    }
  }, [items, kits, orders, darkMode, userName, loading]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filteredItems = items
    .filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.sku.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "stock") return a.stockQuantity - b.stockQuantity;
      if (sortBy === "category") return a.category.localeCompare(b.category);
      return 0;
    });

  const lowStockItems = items.filter((item) => item.stockQuantity <= item.reorderPoint);
  const totalInventoryValue = items.reduce((sum, item) => sum + item.unitCost * item.stockQuantity, 0);

  const validateItemForm = () => {
    const errors: Record<string, string> = {};
    if (!newItem.name.trim()) errors.name = "Product name is required";
    if (!newItem.sku.trim()) errors.sku = "SKU is required";
    if (!newItem.category.trim()) errors.category = "Category is required";
    if (!newItem.unitCost || parseFloat(newItem.unitCost) <= 0) errors.unitCost = "Valid unit cost required";
    if (!newItem.retailPrice || parseFloat(newItem.retailPrice) <= 0) errors.retailPrice = "Valid retail price required";
    if (!newItem.stockQuantity) errors.stockQuantity = "Stock quantity required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateItemForm()) return;
    
    const item: InventoryItem = {
      id: Date.now().toString(),
      name: newItem.name,
      sku: newItem.sku,
      category: newItem.category,
      unitCost: parseFloat(newItem.unitCost),
      retailPrice: parseFloat(newItem.retailPrice),
      stockQuantity: parseInt(newItem.stockQuantity),
      reorderPoint: parseInt(newItem.reorderPoint) || 10,
      supplier: newItem.supplier || "TBD",
      lastRestocked: new Date().toISOString().split("T")[0],
      description: newItem.description || "No description provided",
    };
    setItems([...items, item]);
    setNewItem({ name: "", sku: "", category: "", unitCost: "", retailPrice: "", stockQuantity: "", reorderPoint: "", supplier: "", description: "" });
    setFormErrors({});
    setShowAddItem(false);
    showToast("Item added successfully", "success");
  };

  const handleDeleteItem = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      setItems(items.filter((i) => i.id !== id));
      setDeletingId(null);
      showToast("Item deleted", "success");
    }, 200);
  };

  const handleReorderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reorderItem || !reorderQuantity) return;
    const qty = parseInt(reorderQuantity);
    setItems(items.map((item) => 
      item.id === reorderItem.id 
        ? { ...item, stockQuantity: item.stockQuantity + qty, lastRestocked: new Date().toISOString().split("T")[0] }
        : item
    ));
    setShowReorderModal(false);
    setReorderQuantity("");
    showToast(`Restocked ${reorderItem.name} with ${qty} units`, "success");
  };

  const calculateKitCost = (kitItems: KitItem[]) => {
    return kitItems.reduce((sum, ki) => {
      const item = items.find((i) => i.id === ki.itemId);
      return sum + (item?.unitCost || 0) * ki.quantity;
    }, 0);
  };

  const calculateMargin = (cost: number, price: number) => {
    if (price === 0) return 0;
    return ((price - cost) / price) * 100;
  };

  const handleDragStart = (item: InventoryItem) => {
    setDraggedItem(item);
  };

  const handleDropToKit = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedItem) {
      const existing = currentKit.items.find((i) => i.itemId === draggedItem.id);
      if (existing) {
        setCurrentKit({
          ...currentKit,
          items: currentKit.items.map((i) => i.itemId === draggedItem.id ? { ...i, quantity: i.quantity + 1 } : i),
        });
      } else {
        setCurrentKit({
          ...currentKit,
          items: [...currentKit.items, { itemId: draggedItem.id, quantity: 1 }],
        });
      }
      setDraggedItem(null);
    }
  };

  const handleSaveKit = () => {
    if (!currentKit.name.trim() || currentKit.items.length === 0) {
      showToast("Kit name and at least one item required", "error");
      return;
    }
    const kit: Kit = {
      ...currentKit,
      id: currentKit.id || Date.now().toString(),
      createdAt: currentKit.createdAt || new Date().toISOString(),
    };
    if (currentKit.id) {
      setKits(kits.map((k) => k.id === kit.id ? kit : k));
    } else {
      setKits([...kits, kit]);
    }
    setCurrentKit({ id: "", name: "", items: [], retailPrice: 0, status: "draft", createdAt: "" });
    setShowKitBuilder(false);
    showToast("Kit saved successfully", "success");
  };

  const handleShipOrder = (kitId: string, quantity: number) => {
    const kit = kits.find((k) => k.id === kitId);
    if (!kit) return;
    
    let canShip = true;
    kit.items.forEach((ki) => {
      const item = items.find((i) => i.id === ki.itemId);
      if (!item || item.stockQuantity < ki.quantity * quantity) {
        canShip = false;
      }
    });

    if (!canShip) {
      showToast("Insufficient inventory to fulfill order", "error");
      return;
    }

    setItems(items.map((item) => {
      const kitItem = kit.items.find((ki) => ki.itemId === item.id);
      if (kitItem) {
        return { ...item, stockQuantity: item.stockQuantity - kitItem.quantity * quantity };
      }
      return item;
    }));

    const order: Order = {
      id: Date.now().toString(),
      kitId,
      quantity,
      shippedAt: new Date().toISOString(),
      status: "shipped",
    };
    setOrders([order, ...orders]);
    showToast(`Shipped ${quantity} ${kit.name} kits`, "success");
  };

  const handleAIAnalysis = async () => {
    setAiLoading(true);
    try {
      const prompt = `Analyze this inventory data and provide 3 specific recommendations for improving cash flow and reducing stockouts: ${JSON.stringify(items.map(i => ({ name: i.name, stock: i.stockQuantity, reorder: i.reorderPoint, turnover: i.stockQuantity > 0 ? Math.round(100/i.stockQuantity) : 0 })))}`;
      const result = await askAI(prompt, "You are an inventory optimization expert. Be concise and specific.");
      showToast(result.slice(0, 100) + "...", "info");
    } catch {
      showToast("AI analysis failed", "error");
    } finally {
      setAiLoading(false);
    }
  };

  const handleFileImport = (content: string, type: "json" | "csv") => {
    try {
      let imported: InventoryItem[] = [];
      if (type === "json") {
        imported = JSON.parse(content);
      } else {
        const lines = content.split("\n");
        const headers = lines[0].split(",");
        imported = lines.slice(1).filter(l => l.trim()).map((line, idx) => {
          const vals = line.split(",");
          return {
            id: `imp-${Date.now()}-${idx}`,
            name: vals[0] || "Imported Item",
            sku: vals[1] || `SKU-${idx}`,
            category: vals[2] || "Uncategorized",
            unitCost: parseFloat(vals[3]) || 0,
            retailPrice: parseFloat(vals[4]) || 0,
            stockQuantity: parseInt(vals[5]) || 0,
            reorderPoint: parseInt(vals[6]) || 10,
            supplier: vals[7] || "Unknown",
            lastRestocked: new Date().toISOString().split("T")[0],
            description: vals[8] || "Imported via CSV",
          };
        });
      }
      setItems([...items, ...imported]);
      showToast(`Imported ${imported.length} items`, "success");
    } catch {
      showToast("Failed to import file", "error");
    }
  };

  const exportData = () => {
    const data = JSON.stringify({ items, kits, orders }, null, 2);
    navigator.clipboard.writeText(data);
    showToast("Data copied to clipboard", "success");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="w-64 space-y-12px">
          <div className="h-32px skeleton rounded-6px" />
          <div className="h-96px skeleton rounded-8px" />
          <div className="h-96px skeleton rounded-8px" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base flex">
      <aside className={cn(
        "h-screen sticky top-0 bg-bg-raised border-r border-border-default flex flex-col transition-all duration-150",
        sidebarCollapsed ? "w-48px" : "w-240px"
      )}>
        <div className="h-48px flex items-center px-16px border-b border-border-default">
          {!sidebarCollapsed && <span className="font-semibold text-text-primary tracking-tight">KitFlow</span>}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="ml-auto p-6px hover:bg-bg-hover rounded-6px transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
        
        <nav className="flex-1 py-8px space-y-2px">
          {[
            { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
            { id: "inventory", icon: Package, label: "Inventory" },
            { id: "kits", icon: Boxes, label: "Kit Builder" },
            { id: "settings", icon: Settings, label: "Settings" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-12px px-12px py-8px text-sm font-medium transition-colors",
                activeTab === tab.id ? "text-accent bg-accent/10" : "text-text-secondary hover:text-text-primary hover:bg-bg-hover",
                sidebarCollapsed && "justify-center px-0"
              )}
            >
              <tab.icon className="w-4 h-4 flex-shrink-0" />
              {!sidebarCollapsed && <span>{tab.label}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-48px border-b border-border-default bg-bg-raised flex items-center px-16px sticky top-0 z-10">
          <h1 className="text-sm font-semibold text-text-primary capitalize">{activeTab}</h1>
          <div className="ml-auto flex items-center gap-12px">
            {lowStockItems.length > 0 && (
              <button 
                onClick={() => setActiveTab("inventory")}
                className="flex items-center gap-6px px-12px py-6px text-13px font-medium text-semantic-warning bg-semantic-warning/10 rounded-6px"
              >
                <AlertTriangle className="w-4 h-4" />
                {lowStockItems.length} Low Stock
              </button>
            )}
            <div className="w-32px h-32px rounded-full bg-accent/20 flex items-center justify-center text-accent font-medium text-13px">
              {userName.charAt(0)}
            </div>
          </div>
        </header>

        <div className="flex-1 p-24px overflow-auto">
          <div className="max-w-1200px mx-auto">
            {activeTab === "dashboard" && (
              <div className="space-y-24px fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-16px">
                  <div className="bg-bg-raised border border-border-default rounded-8px p-16px">
                    <p className="text-13px text-text-secondary mb-4px">Total Items</p>
                    <p className="text-2xl font-semibold text-text-primary">{items.length}</p>
                  </div>
                  <div className="bg-bg-raised border border-border-default rounded-8px p-16px">
                    <p className="text-13px text-text-secondary mb-4px">Inventory Value</p>
                    <p className="text-2xl font-semibold text-text-primary">{formatCurrency(totalInventoryValue)}</p>
                  </div>
                  <div className="bg-bg-raised border border-border-default rounded-8px p-16px">
                    <p className="text-13px text-text-secondary mb-4px">Active Kits</p>
                    <p className="text-2xl font-semibold text-text-primary">{kits.filter(k => k.status === "active").length}</p>
                  </div>
                  <div className="bg-bg-raised border border-border-default rounded-8px p-16px">
                    <p className="text-13px text-text-secondary mb-4px">Low Stock Alerts</p>
                    <p className={cn("text-2xl font-semibold", lowStockItems.length > 0 ? "text-semantic-warning" : "text-text-primary")}>
                      {lowStockItems.length}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24px">
                  <div className="bg-bg-raised border border-border-default rounded-8px p-16px">
                    <div className="flex items-center justify-between mb-16px">
                      <h3 className="font-semibold text-text-primary">Low Stock Items</h3>
                      <Button size="sm" onClick={() => setActiveTab("inventory")}>View All</Button>
                    </div>
                    {lowStockItems.length === 0 ? (
                      <div className="text-center py-32px text-text-secondary">
                        <Check className="w-8 h-8 mx-auto mb-8px text-semantic-success" />
                        <p>All items well stocked</p>
                      </div>
                    ) : (
                      <div className="space-y-8px">
                        {lowStockItems.slice(0, 5).map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-12px bg-bg-base rounded-6px border border-border-default">
                            <div>
                              <p className="text-sm font-medium text-text-primary">{item.name}</p>
                              <p className="text-13px text-text-secondary">{item.stockQuantity} / {item.reorderPoint} units</p>
                            </div>
                            <Button size="sm" variant="primary" onClick={() => { setReorderItem(item); setShowReorderModal(true); }}>
                              Reorder
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-bg-raised border border-border-default rounded-8px p-16px">
                    <div className="flex items-center justify-between mb-16px">
                      <h3 className="font-semibold text-text-primary">Recent Activity</h3>
                      <Button size="sm" variant="ghost" onClick={handleAIAnalysis} loading={aiLoading}>
                        <Sparkles className="w-4 h-4 mr-6px" />
                        AI Insights
                      </Button>
                    </div>
                    <div className="space-y-8px">
                      {orders.slice(0, 5).map((order) => {
                        const kit = kits.find(k => k.id === order.kitId);
                        return (
                          <div key={order.id} className="flex items-center gap-12px p-12px bg-bg-base rounded-6px">
                            <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                              <ShoppingCart className="w-4 h-4 text-accent" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm text-text-primary">Shipped {order.quantity}× {kit?.name || "Unknown Kit"}</p>
                              <p className="text-13px text-text-secondary">{formatDate(order.shippedAt)}</p>
                            </div>
                          </div>
                        );
                      })}
                      {orders.length === 0 && (
                        <p className="text-center py-32px text-text-secondary text-sm">No recent orders</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "inventory" && (
              <div className="space-y-16px fade-in">
                <div className="flex flex-wrap items-center gap-12px">
                  <div className="relative flex-1 min-w-240px">
                    <Search className="absolute left-10px top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                    <Input
                      placeholder="Search by name or SKU..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-32px"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="h-32px px-10px bg-bg-raised border border-border-default rounded-6px text-sm text-text-primary"
                  >
                    <option value="name">Sort by Name</option>
                    <option value="stock">Sort by Stock</option>
                    <option value="category">Sort by Category</option>
                  </select>
                  <Button onClick={() => setShowAddItem(true)}>
                    <Plus className="w-4 h-4 mr-6px" />
                    Add Item
                  </Button>
                  <div className="relative">
                    <input
                      type="file"
                      accept=".json,.csv"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            handleFileImport(evt.target?.result as string, file.name.endsWith(".csv") ? "csv" : "json");
                          };
                          reader.readAsText(file);
                        }
                      }}
                      className="hidden"
                      id="import-file"
                    />
                    <label htmlFor="import-file">
                      <Button variant="secondary" asChild>
                        <span><Upload className="w-4 h-4 mr-6px" />Import</span>
                      </Button>
                    </label>
                  </div>
                </div>

                {filteredItems.length === 0 ? (
                  <div className="text-center py-64px bg-bg-raised border border-border-default rounded-8px">
                    <Package className="w-12 h-12 mx-auto mb-16px text-text-secondary" />
                    <p className="text-text-primary font-medium mb-4px">No items found</p>
                    <p className="text-text-secondary text-sm mb-16px">Add your first inventory item to get started</p>
                    <Button onClick={() => setShowAddItem(true)}>Add First Item</Button>
                  </div>
                ) : (
                  <div className="bg-bg-raised border border-border-default rounded-8px overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-bg-overlay border-b border-border-default">
                        <tr>
                          <th className="text-left px-16px py-12px font-medium text-text-secondary">Product</th>
                          <th className="text-left px-16px py-12px font-medium text-text-secondary">SKU</th>
                          <th className="text-left px-16px py-12px font-medium text-text-secondary">Stock</th>
                          <th className="text-left px-16px py-12px font-medium text-text-secondary">Unit Cost</th>
                          <th className="text-left px-16px py-12px font-medium text-text-secondary">Status</th>
                          <th className="text-right px-16px py-12px font-medium text-text-secondary">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default">
                        {filteredItems.map((item) => (
                          <tr 
                            key={item.id} 
                            className={cn(
                              "hover:bg-bg-hover transition-colors",
                              deletingId === item.id && "opacity-0"
                            )}
                          >
                            <td className="px-16px py-12px">
                              <div>
                                <p className="font-medium text-text-primary">{item.name}</p>
                                <p className="text-13px text-text-secondary">{item.category}</p>
                              </div>
                            </td>
                            <td className="px-16px py-12px text-text-secondary font-mono text-13px">{item.sku}</td>
                            <td className="px-16px py-12px">
                              <span className={cn(
                                "inline-flex items-center gap-6px",
                                item.stockQuantity <= item.reorderPoint ? "text-semantic-warning" : "text-text-primary"
                              )}>
                                {item.stockQuantity <= item.reorderPoint && <AlertTriangle className="w-3 h-3" />}
                                {item.stockQuantity}
                              </span>
                            </td>
                            <td className="px-16px py-12px text-text-primary">{formatCurrency(item.unitCost)}</td>
                            <td className="px-16px py-12px">
                              <span className={cn(
                                "inline-flex px-8px py-4px rounded-full text-13px font-medium",
                                item.stockQuantity <= item.reorderPoint 
                                  ? "bg-semantic-warning/10 text-semantic-warning" 
                                  : "bg-semantic-success/10 text-semantic-success"
                              )}>
                                {item.stockQuantity <= item.reorderPoint ? "Low Stock" : "In Stock"}
                              </span>
                            </td>
                            <td className="px-16px py-12px text-right">
                              <div className="flex items-center justify-end gap-8px">
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  onClick={() => { setReorderItem(item); setShowReorderModal(true); }}
                                >
                                  <ShoppingCart className="w-4 h-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  className="text-semantic-error hover:text-semantic-error"
                                  onClick={() => handleDeleteItem(item.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "kits" && (
              <div className="space-y-16px fade-in">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-text-primary">Kit Builder</h2>
                  <Button onClick={() => setShowKitBuilder(true)}>
                    <Plus className="w-4 h-4 mr-6px" />
                    New Kit
                  </Button>
                </div>

                {!showKitBuilder ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16px">
                    {kits.map((kit) => {
                      const cost = calculateKitCost(kit.items);
                      const margin = calculateMargin(cost, kit.retailPrice);
                      return (
                        <div key={kit.id} className="bg-bg-raised border border-border-default rounded-8px p-16px hover:border-border-strong transition-colors">
                          <div className="flex items-start justify-between mb-12px">
                            <div>
                              <h3 className="font-semibold text-text-primary">{kit.name}</h3>
                              <p className="text-13px text-text-secondary">{kit.items.length} items</p>
                            </div>
                            <span className={cn(
                              "px-8px py-4px rounded-full text-13px font-medium",
                              kit.status === "active" ? "bg-semantic-success/10 text-semantic-success" : "bg-text-tertiary/10 text-text-secondary"
                            )}>
                              {kit.status}
                            </span>
                          </div>
                          <div className="space-y-8px mb-16px">
                            <div className="flex justify-between text-sm">
                              <span className="text-text-secondary">Cost:</span>
                              <span className="text-text-primary font-medium">{formatCurrency(cost)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-text-secondary">Retail:</span>
                              <span className="text-text-primary font-medium">{formatCurrency(kit.retailPrice)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-text-secondary">Margin:</span>
                              <span className={cn("font-medium", margin > 50 ? "text-semantic-success" : "text-semantic-warning")}>
                                {margin.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            className="w-full" 
                            onClick={() => handleShipOrder(kit.id, 1)}
                          >
                            Ship Order
                          </Button>
                        </div>
                      );
                    })}
                    {kits.length === 0 && (
                      <div className="col-span-full text-center py-64px bg-bg-raised border border-border-default rounded-8px">
                        <Boxes className="w-12 h-12 mx-auto mb-16px text-text-secondary" />
                        <p className="text-text-primary font-medium mb-4px">No kits yet</p>
                        <p className="text-text-secondary text-sm mb-16px">Create your first subscription box kit</p>
                        <Button onClick={() => setShowKitBuilder(true)}>Create Kit</Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-bg-raised border border-border-default rounded-8px p-24px">
                    <div className="flex items-center justify-between mb-24px">
                      <h3 className="font-semibold text-text-primary">Build New Kit</h3>
                      <button onClick={() => setShowKitBuilder(false)} className="p-6px hover:bg-bg-hover rounded-6px">
                        <X className="w-4 h-4 text-text-secondary" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-24px">
                      <div>
                        <h4 className="text-sm font-medium text-text-secondary mb-12px">Available Items (Drag to add)</h4>
                        <div className="space-y-8px max-h-400px overflow-auto pr-8px">
                          {items.filter(i => i.stockQuantity > 0).map((item) => (
                            <div
                              key={item.id}
                              draggable
                              onDragStart={() => handleDragStart(item)}
                              className="flex items-center gap-8px p-12px bg-bg-base border border-border-default rounded-6px cursor-move hover:border-accent transition-colors"
                            >
                              <GripVertical className="w-4 h-4 text-text-tertiary" />
                              <div className="flex-1">
                                <p className="text-sm font-medium text-text-primary">{item.name}</p>
                                <p className="text-13px text-text-secondary">{formatCurrency(item.unitCost)}</p>
                              </div>
                              <button
                                onClick={() => {
                                  const existing = currentKit.items.find((i) => i.itemId === item.id);
                                  if (existing) {
                                    setCurrentKit({
                                      ...currentKit,
                                      items: currentKit.items.map((i) => i.itemId === item.id ? { ...i, quantity: i.quantity + 1 } : i),
                                    });
                                  } else {
                                    setCurrentKit({
                                      ...currentKit,
                                      items: [...currentKit.items, { itemId: item.id, quantity: 1 }],
                                    });
                                  }
                                }}
                                className="p-6px hover:bg-bg-hover rounded-6px"
                              >
                                <Plus className="w-4 h-4 text-accent" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-text-secondary mb-12px">Kit Composition</h4>
                        <div 
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={handleDropToKit}
                          className="min-h-200px bg-bg-base border-2 border-dashed border-border-default rounded-8px p-16px space-y-12px"
                        >
                          {currentKit.items.length === 0 ? (
                            <p className="text-center text-text-secondary text-sm py-32px">Drag items here</p>
                          ) : (
                            currentKit.items.map((kitItem) => {
                              const item = items.find((i) => i.id === kitItem.itemId);
                              if (!item) return null;
                              return (
                                <div key={kitItem.itemId} className="flex items-center justify-between p-12px bg-bg-raised rounded-6px border border-border-default">
                                  <div>
                                    <p className="text-sm font-medium text-text-primary">{item.name}</p>
                                    <p className="text-13px text-text-secondary">{formatCurrency(item.unitCost)} × {kitItem.quantity}</p>
                                  </div>
                                  <div className="flex items-center gap-8px">
                                    <button
                                      onClick={() => setCurrentKit({
                                        ...currentKit,
                                        items: currentKit.items.map((i) => i.itemId === kitItem.itemId ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i),
                                      })}
                                      className="p-4px hover:bg-bg-hover rounded-4px"
                                    >
                                      <span className="text-text-secondary">−</span>
                                    </button>
                                    <span className="text-sm text-text-primary w-24px text-center">{kitItem.quantity}</span>
                                    <button
                                      onClick={() => setCurrentKit({
                                        ...currentKit,
                                        items: currentKit.items.map((i) => i.itemId === kitItem.itemId ? { ...i, quantity: i.quantity + 1 } : i),
                                      })}
                                      className="p-4px hover:bg-bg-hover rounded-4px"
                                    >
                                      <span className="text-text-secondary">+</span>
                                    </button>
                                    <button
                                      onClick={() => setCurrentKit({
                                        ...currentKit,
                                        items: currentKit.items.filter((i) => i.itemId !== kitItem.itemId),
                                      })}
                                      className="p-4px hover:bg-semantic-error/10 rounded-4px ml-8px"
                                    >
                                      <Trash2 className="w-4 h-4 text-semantic-error" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        <div className="mt-24px space-y-12px">
                          <div>
                            <label className="block text-13px font-medium text-text-secondary mb-4px">Kit Name</label>
                            <Input
                              value={currentKit.name}
                              onChange={(e) => setCurrentKit({ ...currentKit, name: e.target.value })}
                              placeholder="e.g., Wellness Starter Box"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-12px">
                            <div>
                              <label className="block text-13px font-medium text-text-secondary mb-4px">Retail Price</label>
                              <Input
                                type="number"
                                value={currentKit.retailPrice || ""}
                                onChange={(e) => setCurrentKit({ ...currentKit, retailPrice: parseFloat(e.target.value) || 0 })}
                                placeholder="0.00"
                              />
                            </div>
                            <div>
                              <label className="block text-13px font-medium text-text-secondary mb-4px">Total Cost</label>
                              <div className="h-32px flex items-center px-10px bg-bg-overlay rounded-6px text-text-primary font-medium">
                                {formatCurrency(calculateKitCost(currentKit.items))}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-12px border-t border-border-default">
                            <div>
                              <p className="text-13px text-text-secondary">Margin</p>
                              <p className={cn(
                                "text-lg font-semibold",
                                calculateMargin(calculateKitCost(currentKit.items), currentKit.retailPrice) > 50 ? "text-semantic-success" : "text-text-primary"
                              )}>
                                {calculateMargin(calculateKitCost(currentKit.items), currentKit.retailPrice).toFixed(1)}%
                              </p>
                            </div>
                            <Button onClick={handleSaveKit} disabled={!currentKit.name || currentKit.items.length === 0}>
                              Save Kit
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "settings" && (
              <div className="max-w-2xl mx-auto space-y-24px fade-in">
                <div className="bg-bg-raised border border-border-default rounded-8px p-24px">
                  <h3 className="font-semibold text-text-primary mb-16px">Preferences</h3>
                  <div className="space-y-16px">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-text-primary">Dark Mode</p>
                        <p className="text-13px text-text-secondary">Toggle between dark and light theme</p>
                      </div>
                      <button
                        onClick={() => setDarkMode(!darkMode)}
                        className={cn(
                          "w-44px h-24px rounded-full transition-colors relative",
                          darkMode ? "bg-accent" : "bg-bg-hover"
                        )}
                      >
                        <span className={cn(
                          "absolute top-4px left-4px w-16px h-16px bg-white rounded-full transition-transform",
                          darkMode ? "translate-x-20px" : "translate-x-0"
                        )} />
                      </button>
                    </div>
                    <div className="pt-16px border-t border-border-default">
                      <label className="block text-13px font-medium text-text-secondary mb-4px">Display Name</label>
                      <Input
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="Your name"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-bg-raised border border-border-default rounded-8px p-24px">
                  <h3 className="font-semibold text-text-primary mb-16px">Data Management</h3>
                  <div className="space-y-12px">
                    <Button variant="secondary" onClick={exportData} className="w-full justify-start">
                      <Download className="w-4 h-4 mr-12px" />
                      Export Data to Clipboard
                    </Button>
                    <FileDropZone onFileSelect={handleFileImport} />
                  </div>
                </div>

                <div className="bg-bg-raised border border-border-default rounded-8px p-24px">
                  <h3 className="font-semibold text-text-primary mb-16px">Account</h3>
                  <p className="text-sm text-text-secondary mb-16px">Logged in as {userName}</p>
                  <Button variant="secondary" size="sm">Sign Out</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {showAddItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-16px">
          <div className="bg-bg-raised border border-border-default rounded-8px p-24px w-full max-w-lg max-h-90vh overflow-auto">
            <div className="flex items-center justify-between mb-24px">
              <h3 className="font-semibold text-text-primary">Add New Item</h3>
              <button onClick={() => setShowAddItem(false)} className="p-6px hover:bg-bg-hover rounded-6px">
                <X className="w-4 h-4 text-text-secondary" />
              </button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-16px">
              <div>
                <label className="block text-13px font-medium text-text-secondary mb-4px">Product Name *</label>
                <Input
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g., Organic Green Tea"
                  error={formErrors.name}
                />
              </div>
              <div className="grid grid-cols-2 gap-12px">
                <div>
                  <label className="block text-13px font-medium text-text-secondary mb-4px">SKU *</label>
                  <Input
                    value={newItem.sku}
                    onChange={(e) => setNewItem({ ...newItem, sku: e.target.value })}
                    placeholder="e.g., TEA-001"
                    error={formErrors.sku}
                  />
                </div>
                <div>
                  <label className="block text-13px font-medium text-text-secondary mb-4px">Category *</label>
                  <Input
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    placeholder="e.g., Beverages"
                    error={formErrors.category}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-12px">
                <div>
                  <label className="block text-13px font-medium text-text-secondary mb-4px">Unit Cost *</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newItem.unitCost}
                    onChange={(e) => setNewItem({ ...newItem, unitCost: e.target.value })}
                    placeholder="0.00"
                    error={formErrors.unitCost}
                  />
                </div>
                <div>
                  <label className="block text-13px font-medium text-text-secondary mb-4px">Retail Price *</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newItem.retailPrice}
                    onChange={(e) => setNewItem({ ...newItem, retailPrice: e.target.value })}
                    placeholder="0.00"
                    error={formErrors.retailPrice}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-12px">
                <div>
                  <label className="block text-13px font-medium text-text-secondary mb-4px">Stock Quantity *</label>
                  <Input
                    type="number"
                    value={newItem.stockQuantity}
                    onChange={(e) => setNewItem({ ...newItem, stockQuantity: e.target.value })}
                    placeholder="0"
                    error={formErrors.stockQuantity}
                  />
                </div>
                <div>
                  <label className="block text-13px font-medium text-text-secondary mb-4px">Reorder Point</label>
                  <Input
                    type="number"
                    value={newItem.reorderPoint}
                    onChange={(e) => setNewItem({ ...newItem, reorderPoint: e.target.value })}
                    placeholder="10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-13px font-medium text-text-secondary mb-4px">Supplier</label>
                <Input
                  value={newItem.supplier}
                  onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })}
                  placeholder="e.g., Acme Supplies"
                />
              </div>
              <div>
                <label className="block text-13px font-medium text-text-secondary mb-4px">Description</label>
                <textarea
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="Product description..."
                  className="w-full min-h-80px px-10px py-8px bg-transparent border border-border-default rounded-6px text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 resize-none"
                />
              </div>
              <div className="flex justify-end gap-12px pt-16px border-t border-border-default">
                <Button variant="ghost" onClick={() => setShowAddItem(false)} type="button">Cancel</Button>
                <Button type="submit">Add Item</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showReorderModal && reorderItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-16px">
          <div className="bg-bg-raised border border-border-default rounded-8px p-24px w-full max-w-md">
            <h3 className="font-semibold text-text-primary mb-16px">Reorder {reorderItem.name}</h3>
            <p className="text-sm text-text-secondary mb-16px">Current stock: {reorderItem.stockQuantity} units</p>
            <form onSubmit={handleReorderSubmit}>
              <label className="block text-13px font-medium text-text-secondary mb-4px">Quantity to Order</label>
              <Input
                type="number"
                value={reorderQuantity}
                onChange={(e) => setReorderQuantity(e.target.value)}
                placeholder="e.g., 50"
                className="mb-24px"
              />
              <div className="flex justify-end gap-12px">
                <Button variant="ghost" onClick={() => setShowReorderModal(false)} type="button">Cancel</Button>
                <Button type="submit" disabled={!reorderQuantity}>Place Order</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}