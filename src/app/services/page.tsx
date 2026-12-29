"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cog,
  SlidersHorizontal,
  Gauge,
  Network,
  Cpu,
  ShieldCheck,
  Zap,
  Sparkles,
  Layers,
} from "lucide-react";
import Breadcrumbs from "@/components/shared/Breadcrumbs";
import CtaBanner from "@/components/home/CtaBanner";
import ServiceEnquiryForm from "@/components/shared/ServiceEnquiryForm";
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from "@/components/shared/ScrollReveal";
import { PRIMARY_SERVICES } from "@/data/company";
import { useQuoteModal } from "@/context/QuoteModalContext";
import { useWebsiteContent } from "@/context/WebsiteContentContext";

export default function ServicesPage() {
  const { openQuoteModal } = useQuoteModal();
  const { services: liveServices } = useWebsiteContent();

  const rawServices = liveServices && liveServices.length > 0 ? liveServices : PRIMARY_SERVICES.map((s, idx) => ({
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

  const services = rawServices.filter((s) => s.is_published !== false);

  const getServiceIcon = (id: string) => {
    switch (id) {
      case "industrial-automation":
        return <Cpu className="w-7 h-7 text-brand-purple" />;
      case "process-control":
        return <SlidersHorizontal className="w-7 h-7 text-brand-purple" />;
      case "instrumentation":
        return <Gauge className="w-7 h-7 text-brand-purple" />;
      case "digital-transformation":
        return <Network className="w-7 h-7 text-brand-purple" />;
      default:
        return <Cog className="w-7 h-7 text-brand-purple" />;
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-purple via-[#351E6B] to-brand-navy text-white py-16 md:py-24 border-b border-brand-purple-light/40 relative overflow-hidden">
        {/* Geometric Motif */}
        <div className="absolute right-[-2%] top-1/2 -translate-y-1/2 w-80 h-80 pointer-events-none opacity-20 z-0">
          <svg viewBox="0 0 200 200" className="w-full h-full text-white">
            <polygon points="100,10 170,50 170,140 100,190 30,140 30,50" fill="none" stroke="currentColor" strokeWidth="2" />
            <polygon points="100,30 150,60 150,130 100,170 50,130 50,60" fill="currentColor" fillOpacity="0.15" />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Services" }]} theme="dark" />
          <div className="max-w-3xl mt-4 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-brand-purple-tint text-xs font-bold uppercase tracking-wider shadow-sm">
              <Sparkles className="w-4 h-4 text-brand-purple-tint" />
              <span>Engineering Services Portfolio</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
              All Engineering Services Overview
            </h1>
            <p className="text-base sm:text-lg text-purple-100 leading-relaxed font-normal">
              Turnkey industrial automation, continuous process control, Yokogawa precision instrumentation, and enterprise digital transformation engineered for mission-critical reliability in Tanzania.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={() => openQuoteModal("Engineering Services")}
                className="bg-white hover:bg-brand-purple-tint text-brand-purple text-sm font-bold px-6 py-3 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg flex items-center gap-2"
              >
                <span>Request Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#enquiry-form"
                className="bg-white/10 hover:bg-white/20 text-white border border-white/30 text-sm font-semibold px-6 py-3 rounded-lg transition-all duration-200 backdrop-blur-sm"
              >
                Submit Project Specs
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Flagship Highlight: Industrial Automation & Its 3 Subcategories */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Main Showcase Grid */}
          {services.map((service: any, index: number) => {
            const isReversed = index % 2 !== 0;
            const isFlagship = service.id === "industrial-automation";
            const imageUrl = service.image_url || service.image || "/images/service-automation.jpg";
            const desc0 = (service.full_description && service.full_description[0]) || (service.fullDescription && service.fullDescription[0]) || service.description;
            const desc1 = (service.full_description && service.full_description[1]) || (service.fullDescription && service.fullDescription[1]) || service.subtitle;
            const points = service.key_points || service.keyPoints || [];
            const href = service.href || `/services/${service.slug}`;

            return (
              <ScrollReveal key={service.id} direction="up" distance={30}>
                <div
                  id={service.id}
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-10 items-center p-8 sm:p-10 rounded-2xl border transition-all duration-300 ${
                    isFlagship
                      ? "border-brand-purple/40 bg-gradient-to-br from-brand-purple-tint/30 via-white to-white shadow-brand"
                      : "border-gray-200 bg-gradient-to-br from-[#FAFCFF] to-white shadow-sm hover:shadow-brand"
                  }`}
                >
                  {/* Image (5 cols) */}
                  <div
                    className={`lg:col-span-5 relative h-72 sm:h-80 rounded-xl overflow-hidden shadow-md bg-gray-100 ${
                      isReversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <Image
                      src={imageUrl}
                      alt={service.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                    {isFlagship && (
                      <div className="absolute top-3 left-3 bg-brand-purple text-white text-xs font-bold px-3 py-1 rounded-md shadow-md">
                        Flagship Engineering Service
                      </div>
                    )}
                  </div>

                  {/* Details (7 cols) */}
                  <div
                    className={`lg:col-span-7 space-y-5 ${
                      isReversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-brand-purple-tint flex items-center justify-center shrink-0">
                        {getServiceIcon(service.id)}
                      </div>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-brand-purple">
                          {isFlagship ? "Primary Category" : "Specialized Discipline"}
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">
                          {service.title}
                        </h2>
                      </div>
                    </div>

                    {desc0 && (
                      <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                        {desc0}
                      </p>
                    )}
                    {desc1 && (
                      <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                        {desc1}
                      </p>
                    )}

                    {/* Key Capabilities Pills */}
                    {points.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <div className="text-xs font-bold uppercase tracking-wider text-gray-500">
                          Key Capabilities:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {points.map((pt: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                              <CheckCircle2 className="w-4 h-4 text-brand-purple shrink-0" />
                              <span>{pt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="pt-3 flex flex-wrap items-center gap-4">
                      <Link
                        href={href}
                        className="inline-flex items-center gap-2 bg-brand-purple hover:bg-brand-purple-hover text-white text-sm font-semibold px-6 py-2.5 rounded-lg shadow-sm transition-colors group"
                      >
                        <span>{service.ctaText || "Explore Service"}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                      <button
                        onClick={() => openQuoteModal(service.title)}
                        className="inline-flex items-center gap-2 bg-white hover:bg-brand-purple-tint text-gray-800 hover:text-brand-purple border border-gray-200 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
                      >
                        <span>Request WhatsApp Quote</span>
                      </button>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Direct Contact / Quotation Form */}
      <section id="enquiry-form" className="py-16 md:py-20 bg-gray-50 border-t border-b border-gray-200 scroll-mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" distance={25}>
            <ServiceEnquiryForm
              defaultService="Industrial Automation"
              title="Request an Industrial Services Proposal"
              subtitle="Submit your plant specifications, control system requirements, or instrumentation inquiries directly to our engineering team."
            />
          </ScrollReveal>
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
