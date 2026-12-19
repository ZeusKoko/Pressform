import React, { useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { MOCKUP_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/templates';
import type { MockupTemplate, TemplateCategory } from '../types/mockup';
import { TemplateThumbnail } from './TemplateThumbnail';

interface TemplateSidebarProps {
  selectedTemplateId: string;
  activeCategory: TemplateCategory;
  searchQuery: string;
  onSelectTemplate: (template: MockupTemplate) => void;
  onCategoryChange: (category: TemplateCategory) => void;
  onSearchChange: (query: string) => void;
}

export const TemplateSidebar: React.FC<TemplateSidebarProps> = ({
  selectedTemplateId,
  activeCategory,
  searchQuery,
  onSelectTemplate,
  onCategoryChange,
  onSearchChange,
}) => {
  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCKUP_TEMPLATES.filter((t) => {
      const matchesCategory = activeCategory === 'all' || t.category === activeCategory;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  return (
    <aside
      aria-label="Mockup template library"
      className="flex h-full flex-col border-r border-[#AA87AF]/25 bg-[#463A5D]"
    >
      {/* Search + Category header */}
      <div className="space-y-3 border-b border-[#AA87AF]/20 p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-sm font-semibold tracking-tight text-[#FBF6E9]">
            Templates
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#D7C4DA]">
            {filteredTemplates.length} of {MOCKUP_TEMPLATES.length}
          </span>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#D7C4DA]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search cards, bags, boxes..."
            aria-label="Search mockup templates"
            className="w-full rounded-lg border border-[#AA87AF]/30 bg-[#3B3050] py-2 pl-8 pr-8 text-xs text-[#FBF6E9] placeholder-[#D7C4DA]/65 transition-colors focus:border-[#F5E2AB] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear template search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#D7C4DA] hover:text-[#F5E2AB]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter Buttons */}
        <div
          role="group"
          aria-label="Filter templates by category"
          className="flex flex-wrap gap-1.5"
        >
          {TEMPLATE_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                aria-pressed={isActive}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F5E2AB] ${
                  isActive
                    ? 'bg-[#F5E2AB] text-[#463A5D]'
                    : 'bg-[#55466C] text-[#FBF6E9]/85 hover:bg-[#66547C] hover:text-[#FBF6E9]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Template Grid */}
      <div className="studio-scroll flex-1 overflow-y-auto p-4">
        {filteredTemplates.length === 0 ? (
          <div className="rounded-lg border border-[#AA87AF]/25 bg-[#3B3050] p-6 text-center">
            <p className="text-sm font-medium text-[#FBF6E9]">No matching templates</p>
            <p className="mt-1 text-xs text-[#D7C4DA]">
              Try a different keyword or reset the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCategoryChange('all');
              }}
              className="mt-4 rounded-md bg-[#F5E2AB] px-3 py-1.5 text-xs font-semibold text-[#463A5D] hover:bg-[#f7e9be]"
            >
              Show all templates
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filteredTemplates.map((template) => {
              const isSelected = template.id === selectedTemplateId;
              const surfaceSummary = template.surfaces
                .map((s) => s.id.charAt(0).toUpperCase() + s.id.slice(1))
                .join(' · ');

              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => onSelectTemplate(template)}
                  aria-pressed={isSelected}
                  className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E2AB] ${
                    isSelected
                      ? 'border-[#F5E2AB] bg-[#66547C]'
                      : 'border-[#AA87AF]/25 bg-[#53446A] hover:border-[#AA87AF]/65 hover:bg-[#5E4D75]'
                  }`}
                >
                  <div className="aspect-[10/7] w-full bg-[#362B4A] p-2">
                    <TemplateThumbnail templateId={template.id} active={isSelected} />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-2.5">
                    <span
                      className={`line-clamp-2 text-xs font-semibold leading-snug ${
                        isSelected ? 'text-[#F5E2AB]' : 'text-[#FBF6E9]'
                      }`}
                    >
                      {template.name}
                    </span>
                    <span className="mt-1.5 truncate text-[11px] text-[#D7C4DA]">
                      {surfaceSummary}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
