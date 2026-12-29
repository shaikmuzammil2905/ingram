import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { PRIMARY_SERVICES, COMPANY_INFO } from "@/data/company";
import { ALL_PRODUCTS, ALL_CATALOG_CATEGORIES } from "@/data/catalog";

const DATA_FILE_PATH = path.join(process.cwd(), "src", "data", "live_store.json");

interface MasterStore {
  initialized?: boolean;
  adminSecurityCode?: string;
  services: any[];
  products: any[];
  categories: any[];
  banners: any[];
  settings: any;
  enquiries: any[];
  customDropdowns: any[];
  navigationMenu: any[];
  updatedAt: string;
}

function buildDefaultServices() {
  return PRIMARY_SERVICES.map((s, idx) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    short_title: s.shortTitle,
    subtitle: s.subtitle,
    description: s.description,
    full_description: s.fullDescription,
    key_points: s.keyPoints,
    image_url: s.image,
    icon: s.icon,
    parent_id: s.id === "industrial-automation" ? null : "industrial-automation",
    display_order: idx + 1,
    is_published: true,
  }));
}

function buildDefaultProducts() {
  return ALL_PRODUCTS.map((p, idx) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    category_slug: p.categorySlug,
    category_title: p.category,
    brand: p.brand || "",
    model: p.model || "",
    price: p.price || null,
    currency: "TZS",
    short_description: p.shortDescription || "",
    description: Array.isArray(p.description) ? p.description.join("\n\n") : p.description || "",
    image_url: p.image,
    gallery_images: p.gallery && p.gallery.length > 0 ? p.gallery : [p.image],
    features: p.features || [],
    specs: p.specifications || {},
    is_featured: idx < 4,
    is_published: true,
    stock_status: p.inStock === false ? "out_of_stock" : "in_stock",
    display_order: idx + 1,
  }));
}

function buildDefaultCategories() {
  return ALL_CATALOG_CATEGORIES.map((c: any, idx) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle || "",
    description: c.description || "",
    section_type: c.section || c.mainCategory || "general",
    image_url: c.bannerImage || c.image || "",
    display_order: idx + 1,
    is_published: true,
  }));
}

function buildDefaultBanners() {
  return [
    {
      id: "banner_hero_1",
      title:
        "Empowering Tanzania with Enterprise IT Infrastructure, Electronics, Office Solutions & Industrial Automation",
      subtitle: "Turnkey plant automation, control systems & mission-critical corporate technology",
      image_url: "/images/hero-sunset-refinery.jpg",
      button_text: "Explore Services",
      link_url: "/services",
      placement: "home_hero",
      display_order: 1,
      is_active: true,
    },
    {
      id: "banner_services_1",
      title: "Precision Yokogawa Field Instrumentation & Continuous Process Control",
      subtitle: "Measurement & control solutions for pressure, flow, level and temperature",
      image_url: "/images/service-instrumentation.jpg",
      button_text: "View Instrumentation",
      link_url: "/services/instrumentation",
      placement: "services_hero",
      display_order: 2,
      is_active: true,
    },
  ];
}

function buildDefaultSettings() {
  return {
    id: "main_settings",
    company_name: COMPANY_INFO.name,
    tagline: COMPANY_INFO.tagline,
    phone: COMPANY_INFO.phone,
    whatsapp: COMPANY_INFO.whatsapp,
    email_primary: COMPANY_INFO.primaryEmail,
    email_secondary: "",
    address: COMPANY_INFO.address,
    po_box: COMPANY_INFO.poBox,
    hero_headline: COMPANY_INFO.heroHeadline,
    hero_description: COMPANY_INFO.heroDescription,
  };
}

function getInitialStore(): MasterStore {
  return {
    initialized: true,
    adminSecurityCode: process.env.ADMIN_SECURITY_CODE || "INGRAM2026",
    services: buildDefaultServices(),
    products: buildDefaultProducts(),
    categories: buildDefaultCategories(),
    banners: buildDefaultBanners(),
    settings: buildDefaultSettings(),
    enquiries: [],
    customDropdowns: [
      {
        id: "dd_product_type",
        name: "Product Type",
        field_key: "product_type",
        required: false,
        options: [
          "Industrial Automation",
          "Process Control",
          "Instrumentation",
          "Digital Transformation",
          "ICT Hardware",
          "Commercial Electronics",
        ],
      },
      {
        id: "dd_brand",
        name: "Product Brand",
        field_key: "brand",
        required: true,
        options: ["Yokogawa", "HP", "Dell", "Lenovo", "APC", "Hisense", "Samsung", "Sony", "Cisco"],
      },
      {
        id: "dd_application",
        name: "Product Application",
        field_key: "application",
        required: false,
        options: [
          "Oil & Gas",
          "Manufacturing",
          "Power Generation",
          "Water Treatment",
          "Corporate Office",
          "Data Center",
        ],
      },
    ],
    navigationMenu: [
      { id: "nav_1", label: "Home", href: "/", order: 1, is_active: true },
      { id: "nav_2", label: "Services", href: "/services", order: 2, is_active: true },
      { id: "nav_3", label: "Products", href: "/products", order: 3, is_active: true },
      { id: "nav_4", label: "About Us", href: "/about", order: 4, is_active: true },
      { id: "nav_5", label: "Contact", href: "/contact", order: 5, is_active: true },
    ],
    updatedAt: new Date().toISOString(),
  };
}

async function readStore(): Promise<MasterStore> {
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf-8");
    const parsed: MasterStore = JSON.parse(raw);

    // Ensure first-time initialization populates defaults if arrays were empty
    if (!parsed.initialized) {
      const defaults = getInitialStore();
      const merged: MasterStore = {
        ...defaults,
        ...parsed,
        initialized: true,
        adminSecurityCode: parsed.adminSecurityCode || defaults.adminSecurityCode,
        services: parsed.services?.length ? parsed.services : defaults.services,
        products: parsed.products?.length ? parsed.products : defaults.products,
        categories: parsed.categories?.length ? parsed.categories : defaults.categories,
        banners: parsed.banners?.length ? parsed.banners : defaults.banners,
        settings:
          parsed.settings && parsed.settings.company_name
            ? parsed.settings
            : defaults.settings,
        customDropdowns: parsed.customDropdowns?.length
          ? parsed.customDropdowns
          : defaults.customDropdowns,
        navigationMenu: parsed.navigationMenu?.length
          ? parsed.navigationMenu
          : defaults.navigationMenu,
      };
      await writeStore(merged).catch(() => {});
      return merged;
    }

    return parsed;
  } catch {
    const initial = getInitialStore();
    await writeStore(initial).catch(() => {});
    return initial;
  }
}

async function writeStore(store: MasterStore): Promise<void> {
  store.updatedAt = new Date().toISOString();
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(store, null, 2), "utf-8");
}

// Never expose adminSecurityCode to public GET responses
function sanitizePublicStore(store: MasterStore) {
  const { adminSecurityCode: _hidden, ...publicData } = store;
  return publicData;
}

export async function GET(request: NextRequest) {
  try {
    const store = await readStore();
    const { searchParams } = new URL(request.url);
    const section = searchParams.get("section");

    if (section && section !== "adminSecurityCode" && section in store) {
      return NextResponse.json(
        { success: true, data: (store as any)[section], updatedAt: store.updatedAt },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    return NextResponse.json(
      { success: true, data: sanitizePublicStore(store) },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load store" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, section, data, id } = body;

    const store = await readStore();

    if (!section || section === "adminSecurityCode" || !(section in store)) {
      return NextResponse.json(
        { success: false, error: `Invalid section: ${section}` },
        { status: 400 }
      );
    }

    if (section === "settings") {
      store.settings = { ...store.settings, ...data, updated_at: new Date().toISOString() };
      await writeStore(store);
      return NextResponse.json({ success: true, data: store.settings, updatedAt: store.updatedAt });
    }

    const list = ((store as any)[section] as any[]) || [];

    if (action === "save" || action === "upsert") {
      const targetId = data.id || `${section.slice(0, 4)}_${Date.now()}`;
      const itemToSave = { ...data, id: targetId, updated_at: new Date().toISOString() };
      const index = list.findIndex((item) => item.id === targetId);

      if (index >= 0) {
        list[index] = { ...list[index], ...itemToSave };
      } else {
        list.push(itemToSave);
      }
      (store as any)[section] = list;
      await writeStore(store);
      return NextResponse.json({
        success: true,
        item: itemToSave,
        count: list.length,
        updatedAt: store.updatedAt,
      });
    }

    if (action === "delete") {
      if (!id) {
        return NextResponse.json({ success: false, error: "Missing id for delete" }, { status: 400 });
      }
      (store as any)[section] = list.filter((item) => item.id !== id);
      await writeStore(store);
      return NextResponse.json({ success: true, deletedId: id, updatedAt: store.updatedAt });
    }

    if (action === "bulk_update" && Array.isArray(data)) {
      (store as any)[section] = data;
      await writeStore(store);
      return NextResponse.json({ success: true, count: data.length, updatedAt: store.updatedAt });
    }

    return NextResponse.json({ success: false, error: "Unsupported action" }, { status: 400 });
  } catch (error: any) {
    console.error("Store POST error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update store" },
      { status: 500 }
    );
  }
}
