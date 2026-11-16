'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface Resource {
  id: string;
  title: string;
  category: string;
  location: string;
  capacity?: string;
  description: string;
  status: 'Available' | 'Booked' | 'Maintenance';
}

const mockResources: Resource[] = [
  {
    id: 'res-101',
    title: 'High-Performance GPU Workstation (RTX 4090)',
    category: 'Computing Lab',
    location: 'Lab 402, Block C',
    capacity: '1 User',
    description: 'Specialized deep learning and 3D rendering desktop with 64GB RAM.',
    status: 'Available',
  },
  {
    id: 'res-102',
    title: 'Conference Room Alpha',
    category: 'Meeting Rooms',
    location: 'Building 1, 2nd Floor',
    capacity: '12 People',
    description: 'Equipped with dual 4K monitors, Cisco conference mic, and glass whiteboard.',
    status: 'Available',
  },
  {
    id: 'res-103',
    title: 'Sony Alpha FX3 Cinema Camera Kit',
    category: 'Media & AV',
    location: 'Media Desk, Room 10',
    capacity: 'Includes 24-70mm lens',
    description: 'Full-frame cinema line camera with tripod, wireless audio, and 2 batteries.',
    status: 'Booked',
  },
  {
    id: 'res-104',
    title: 'Collaborative Workshop Room B',
    category: 'Meeting Rooms',
    location: 'Innovation Hub, Floor 1',
    capacity: '20 People',
    description: 'Movable desks, modular presentation screens, and ultra-wide projectors.',
    status: 'Available',
  },
  {
    id: 'res-105',
    title: '3D Printer Farm - Bambu Lab X1-Carbon',
    category: 'Hardware & Prototyping',
    location: 'Makerspace Lab 1',
    capacity: 'Dual Extruder',
    description: 'High-speed multi-color filament 3D printer for engineering prototypes.',
    status: 'Available',
  },
  {
    id: 'res-106',
    title: 'Audio Recording & Podcast Booth',
    category: 'Media & AV',
    location: 'Library Annex, Studio 3',
    capacity: '4 People',
    description: 'Sound-isolated acoustic booth with Shure SM7B microphones and Rodecaster Pro.',
    status: 'Maintenance',
  },
];

const categories = ['All', 'Computing Lab', 'Meeting Rooms', 'Media & AV', 'Hardware & Prototyping'];

export default function ResourcesPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);

  const filteredResources = mockResources.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAvailability = !availableOnly || item.status === 'Available';

    return matchesCategory && matchesSearch && matchesAvailability;
  });

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Explore Resources</h1>
        <p className="text-sm text-slate-500 mt-1">
          Search, check availability, and reserve tools, rooms, and equipment across campus.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by resource title, room, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-3.5 pr-4 py-2 border border-slate-300 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Category Pill Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Available only toggle */}
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
          />
          Available only
        </label>
      </div>

      {/* Results Count */}
      <div className="text-xs text-slate-500 font-medium">
        Showing {filteredResources.length} of {mockResources.length} resources
      </div>

      {/* Resources Grid */}
      {filteredResources.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
          <p className="text-slate-500 text-sm">No resources match your current search or filter criteria.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setAvailableOnly(false);
            }}
            className="mt-3 text-xs text-blue-600 hover:underline font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((resource) => (
            <div
              key={resource.id}
              className="bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md transition flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                    {resource.category}
                  </span>
                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${
                      resource.status === 'Available'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : resource.status === 'Booked'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {resource.status}
                  </span>
                </div>

                <h3 className="font-semibold text-slate-900 text-base leading-snug">
                  {resource.title}
                </h3>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {resource.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-500">
                  <p>📍 <span className="text-slate-700 font-medium">{resource.location}</span></p>
                  {resource.capacity && (
                    <p>👥 <span className="text-slate-700 font-medium">{resource.capacity}</span></p>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">{resource.id}</span>
                <Link
                  href={`/resources/${resource.id}`}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium shadow-sm transition"
                >
                  View & Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

