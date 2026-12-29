"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  Monitor,
  SlidersHorizontal,
  Gauge,
  Microscope,
  Package,
  Search,
  Eye,
  MessageSquare,
  Tag,
} from "lucide-react";
import Breadcrumbs from "@/components/shared/Breadcrumbs";
import CtaBanner from "@/components/home/CtaBanner";
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from "@/components/shared/ScrollReveal";
import { useQuoteModal } from "@/context/QuoteModalContext";
import { useWebsiteContent } from "@/context/WebsiteContentContext";

const INDUSTRIAL_PRODUCT_LINES = [
  {
    id: "information",
    title: "Information Systems",
    description:
      "Production management, asset management, supply chain management, and QHSSE software platforms for integrated plant operations and enterprise visibility.",
    icon: Monitor,
    link: "https://www.yokogawa.com/solutions/products-and-services/information/",
    items: [
      "Production Management Software",
      "Asset Management Systems",
      "Supply Chain Management",
      "QHSSE Management Platforms",
    ],
  },
  {
    id: "control",
    title: "Control Hardware & Systems",
    description:
      "Distributed control systems (DCS), safety instrumented systems (SIS), PLCs, RTUs, and SCADA hardware ensuring 99.99999% plant availability.",
    icon: SlidersHorizontal,
    link: "https://www.yokogawa.com/solutions/products-and-services/control/",
    items: [
      "CENTUM VP DCS",
      "ProSafe-RS SIS",
      "STARDOM FCN/FCJ RTU & PLC",
      "FAST/TOOLS SCADA",
    ],
  },
  {
    id: "measurement",
    title: "Field Measurement Instruments",
    description:
      "World-class field instruments for pressure, flow, level, and temperature measurement — featuring DPharp digital resonant sensor technology with zero long-term drift.",
    icon: Gauge,
    link: "https://www.yokogawa.com/solutions/products-and-services/measurement/",
    items: [
      "Pressure Transmitters (DPharp)",
      "Flow Meters (Coriolis, Magnetic, Vortex)",
      "Level Transmitters (Radar, Guided Wave)",
      "Temperature Transmitters & Process Analyzers",
    ],
  },
  {
    id: "life-science",
    title: "Life Science Instruments",
    description:
      "Specialized instruments for pharmaceutical, biotechnology, and life science laboratories — including confocal microscopy, drug discovery tools, and cell analysis.",
    icon: Microscope,
    link: "https://www.yokogawa.com/solutions/products-and-services/life-science/",
    items: [
      "Confocal Microscopy",
      "Drug Discovery Systems",
      "Cell Analysis Equipment",
      "Bio-production Monitoring",
    ],
  },
];

export default function ProductsPage() {
  const { openQuoteModal } = useQuoteModal();
  const { products, categories } = useWebsiteContent();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const publishedProducts = products.filter((p) => p.is_published !== false);
  const categorySlugs = Array.from(new Set(publishedProducts.map((p) => p.category_slug))).filter(Boolean);

  const filteredProducts = publishedProducts.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.model && p.model.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.short_description && p.short_description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCategory === "all" || p.category_slug === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const getCategoryLabel = (slug: string) => {
    const found = categories.find((c) => c.slug === slug);
    return found ? found.title : slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <div>
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-purple via-[#351E6B] to-brand-navy text-white py-14 md:py-20 border-b border-brand-purple-light/40 relative overflow-hidden">
        <div className="absolute right-[-2%] top-1/2 -translate-y-1/2 w-80 h-80 pointer-events-none opacity-20 z-0">
          <svg viewBox="0 0 200 200" className="w-full h-full text-white">
            <polygon points="100,10 170,50 170,140 100,190 30,140 30,50" fill="none" stroke="currentColor" strokeWidth="2" />
            <polygon points="100,30 150,60 150,130 100,170 50,130 50,60" fill="currentColor" fillOpacity="0.15" />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Products" }]} theme="dark" />
          <div className="max-w-3xl mt-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-brand-purple-tint text-xs font-bold uppercase tracking-wider mb-3 shadow-sm">
              <Package className="w-3.5 h-3.5" />
              <span>Enterprise &amp; Industrial Product Catalog</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
              Products Catalog
            </h1>
            <p className="text-base sm:text-lg text-purple-100 mt-3 leading-relaxed font-normal">
              Browse our live catalog of enterprise ICT hardware, commercial electronics, office equipment, and industrial automation instruments — supplied and supported across East Africa.
            </p>
          </div>
        </div>
      </div>

      {/* Live Dynamic Products Catalog */}
      <section className="py-14 md:py-20 bg-gray-50/70 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                Available Products ({filteredProducts.length})
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Verified models, commercial equipment, and hardware ready for quotation or immediate dispatch.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand-purple"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-gray-700 focus:outline-none focus:border-brand-purple"
              >
                <option value="all">All Categories ({publishedProducts.length})</option>
                {categorySlugs.map((slug) => (
                  <option key={slug} value={slug}>
                    {getCategoryLabel(slug)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-brand-hover hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-56 w-full bg-gray-100 overflow-hidden">
                      <Image
                        src={p.image_url || "/images/electronics/tv-4k.jpg"}
                        alt={p.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {p.brand && (
                          <span className="bg-brand-navy/90 backdrop-blur-xs text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-md shadow">
                            {p.brand}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md shadow ${
                            p.stock_status === "out_of_stock"
                              ? "bg-red-600 text-white"
                              : "bg-emerald-600 text-white"
                          }`}
                        >
                          {p.stock_status === "out_of_stock"
                            ? "Out of Stock"
                            : p.stock_status === "available_on_order"
                            ? "On Order"
                            : "In Stock"}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-brand-purple">
                        {p.category_title || getCategoryLabel(p.category_slug)}
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-brand-purple transition-colors line-clamp-2">
                        {p.name}
                      </h3>
                      {p.model && (
                        <div className="text-xs font-mono text-gray-500">Model: {p.model}</div>
                      )}
                      <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">
                        {p.short_description || p.description}
                      </p>

                      {p.specs && Object.keys(p.specs).length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {Object.entries(p.specs)
                            .slice(0, 3)
                            .map(([key, val]) => (
                              <span
                                key={key}
                                className="inline-flex items-center gap-1 text-[10.5px] bg-purple-50 text-brand-purple border border-purple-100 px-2 py-0.5 rounded-md font-medium"
                              >
                                <Tag className="w-2.5 h-2.5" />
                                <span>{String(val)}</span>
                              </span>
                            ))}
                        </div>
                      )}

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-sm font-extrabold text-brand-navy">
                          {p.price ? `${p.currency || "TZS"} ${p.price}` : "Request Quotation"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 pt-0 flex items-center gap-2">
                    <button
                      onClick={() => openQuoteModal(p.name)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-purple hover:bg-brand-purple-hover text-white text-xs font-semibold py-2.5 px-4 rounded-xl shadow-sm transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Request Quote</span>
                    </button>
                    <Link
                      href={`/electronics/products/${p.slug}`}
                      className="p-2.5 bg-gray-100 hover:bg-brand-purple-tint text-gray-700 hover:text-brand-purple rounded-xl transition-colors"
                      title="View Product Details"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center space-y-3">
              <Package className="w-12 h-12 text-brand-purple mx-auto opacity-40" />
              <h3 className="text-lg font-bold text-gray-900">No Matching Products Found</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Try clearing your search filter or request a custom hardware/equipment quotation from our procurement team.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Industrial Product Lines Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" distance={20} className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
              Industrial Automation Product Lines
            </h2>
            <div className="w-16 h-1 bg-brand-purple mx-auto mt-2.5 rounded-full" />
            <p className="text-gray-600 mt-4 text-base leading-relaxed">
              From precision field instruments to enterprise control hardware, Yokogawa delivers integrated industrial products across East Africa through Ingram Enterprises.
            </p>
          </ScrollReveal>

          <ScrollStagger staggerDelay={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {INDUSTRIAL_PRODUCT_LINES.map((cat) => {
              const IconComponent = cat.icon;
              return (
                <ScrollStaggerItem key={cat.id} direction="up" distance={25} className="flex">
                  <div className="w-full bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-brand-hover hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group">
                    <div className="p-6 space-y-4">
                      <div className="w-11 h-11 rounded-xl bg-brand-purple-tint text-brand-purple flex items-center justify-center group-hover:bg-brand-purple group-hover:text-white transition-colors duration-300">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-gray-900 group-hover:text-brand-purple transition-colors">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {cat.description}
                      </p>

                      <div className="space-y-1.5 pt-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          Key Products:
                        </div>
                        {cat.items.map((item, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-gray-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-brand-purple shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-6 pt-0 flex gap-2">
                      <a
                        href={cat.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#F0F6FF] hover:bg-brand-purple hover:text-white text-brand-navy text-xs font-semibold py-2.5 rounded-lg border border-blue-200 hover:border-brand-purple transition-all"
                      >
                        <span>Specs</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        onClick={() => openQuoteModal(cat.title)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#F0F6FF] hover:bg-brand-purple hover:text-white text-brand-navy text-xs font-semibold py-2.5 rounded-lg border border-blue-200 hover:border-brand-purple transition-all"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStagger>

          {/* Yokogawa Global Link */}
          <ScrollReveal direction="up" distance={15} className="mt-16">
            <div className="bg-gradient-to-br from-[#F5F8FE] to-white rounded-2xl p-8 sm:p-10 border border-blue-100 shadow-md text-center">
              <div className="relative h-10 w-52 mx-auto mb-4">
                <Image
                  src="/images/yokogawa-clean.svg"
                  alt="Yokogawa Logo"
                  width={210}
                  height={40}
                  className="object-contain mx-auto"
                />
              </div>
              <p className="text-gray-600 text-sm max-w-xl mx-auto mb-6">
                For the complete global product catalog, technical documentation, and specifications, visit Yokogawa&apos;s official product portal.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <a
                  href="https://www.yokogawa.com/solutions/products-and-services/#Overview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-brand-purple hover:bg-brand-purple-hover text-white text-sm font-semibold px-6 py-3 rounded-lg shadow-sm transition-colors"
                >
                  <span>Explore Full Catalog</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  onClick={() => openQuoteModal("Yokogawa Products")}
                  className="inline-flex items-center gap-2 bg-white border border-gray-300 hover:border-brand-purple text-gray-800 text-sm font-semibold px-5 py-3 rounded-lg transition-colors shadow-sm"
                >
                  <span>Request Product Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
