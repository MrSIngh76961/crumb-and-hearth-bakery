import React from "react";
import Image from "next/image";
import { MapPin, Phone, Clock, ArrowUpRight } from "lucide-react";
import { BakeryLocation } from "@/types/bakery";

interface LocationCardProps {
  location: BakeryLocation;
  showMap?: boolean;
}

export function LocationCard({ location, showMap = false }: LocationCardProps) {
  return (
    <article className="group flex flex-col border border-[#dfd2c1] bg-[#f8f3ea] transition-all duration-300 hover:border-[#c7855a] hover:bg-[#efe5d8]/85 hover:shadow-[0_14px_34px_rgba(74,48,39,0.1)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#efe5d8]">
        <Image
          src={location.image}
          alt={location.alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c7855a]">
          {location.subtitle}
        </p>
        <h3 className="mt-2 font-serif text-2xl text-[#29221f] sm:text-[1.75rem]">
          {location.name}
        </h3>

        <div className="mt-5 space-y-3 border-t border-[#dfd2c1] pt-5 text-sm text-[#6b5850]">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c7855a]" />
            <div>
              <p className="font-medium text-[#29221f]">{location.address}</p>
              <p>{location.cityStateZip}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 shrink-0 text-[#c7855a]" />
            <a
              href={`tel:${location.phone.replace(/[^+\d]/g, "")}`}
              className="transition-colors hover:text-[#4a3027]"
            >
              {location.phone}
            </a>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#c7855a]" />
            <ul className="space-y-1">
              {location.hours.map((h) => (
                <li key={h.days} className="flex gap-3">
                  <span className="w-24 font-medium text-[#29221f]">{h.days}</span>
                  <span>{h.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="mt-5 flex flex-wrap gap-2">
          {location.highlights.map((item) => (
            <li
              key={item}
              className="border border-[#dfd2c1] bg-[#efe5d8]/60 px-2.5 py-1 text-[11px] text-[#4a3027]"
            >
              {item}
            </li>
          ))}
        </ul>

        {showMap && (
          <div className="mt-6 overflow-hidden border border-[#dfd2c1] bg-[#efe5d8]">
            <iframe
              title={`Map for ${location.name}`}
              src={location.mapEmbedUrl}
              loading="lazy"
              className="h-52 w-full border-0 grayscale-[25%] contrast-[1.02]"
            />
          </div>
        )}

        <div className="mt-6 pt-2">
          <a
            href={location.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border-b border-[#4a3027] pb-1 text-xs font-medium uppercase tracking-[0.16em] text-[#4a3027] transition-colors hover:border-[#c7855a] hover:text-[#c7855a]"
          >
            Get Directions <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
