import React, { useState } from 'react';
import type { WoodColor } from '../data/woodData';
import { getFlooringOptions, getParquetryOptions, getTimberOptions } from '../data/catalogueOptions';
import { useModalBehavior } from '../hooks/useModalBehavior';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFlooringProduct: (color: WoodColor, patternId: string) => void;
  onSelectParquetry: (name: string) => void;
  onSelectTimber: (name: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectFlooringProduct,
  onSelectParquetry,
  onSelectTimber,
}) => {
  const [query, setQuery] = useState('');
  const closeSearch = () => {
    setQuery('');
    onClose();
  };
  useModalBehavior(isOpen, closeSearch);

  if (!isOpen) return null;

  const flooringProducts = getFlooringOptions().filter(({ name }) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );
  const filteredParquetry = getParquetryOptions().filter(({ name }) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );
  const filteredTimber = getTimberOptions().filter(({ name }) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/80 p-0 backdrop-blur-md animate-in fade-in sm:items-start sm:p-4 sm:pt-20"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeSearch();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        className="relative flex h-full max-h-full min-h-0 w-full max-w-4xl flex-col overflow-hidden border border-[#e5e2dd] bg-white shadow-2xl sm:h-auto sm:max-h-[85vh] sm:rounded-2xl"
      >
        {/* Search Input Bar */}
        <div className="flex shrink-0 items-center gap-2 border-b border-[#e5e2dd] p-3 sm:gap-3 sm:p-4">
          <svg className="w-5 h-5 text-[#6b7280] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            autoFocus
            aria-label="Search colours, flooring, Parquetry, and Timber Solutions"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="min-w-0 flex-1 bg-transparent text-sm text-[#171717] placeholder-[#9ca3af] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#6b7280] transition-colors hover:bg-[#f1f1ef] hover:text-[#171717]"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Results List */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-4 custom-scrollbar">
          <div className="pt-2 border-t border-[#e5e2dd]">
            <div className="text-[0.6875rem] font-mono tracking-widest text-[#D8BD8F] uppercase mb-2">
              FLOORING PRODUCTS ({flooringProducts.length})
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {flooringProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => {
                    onSelectFlooringProduct(product.color, product.patternId);
                    closeSearch();
                  }}
                  className="flex items-center gap-2 rounded-lg border border-[#e5e2dd] bg-white p-2.5 text-left transition-all hover:border-[#D8BD8F] hover:bg-[#f7f6f3]"
                >
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt=""
                      loading="lazy"
                      className="h-10 w-10 shrink-0 object-contain"
                    />
                  )}
                  <span className="min-w-0 whitespace-normal break-words text-xs font-semibold tracking-wider text-[#171717]">
                    {product.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#e5e2dd]">
            <div className="text-[0.6875rem] font-mono tracking-widest text-[#D8BD8F] uppercase mb-2">
              PARQUETRY ({filteredParquetry.length})
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredParquetry.map((product) => (
                <button
                  key={product.id}
                  onClick={() => {
                    onSelectParquetry(product.name);
                    closeSearch();
                  }}
                  className="flex items-center gap-2 rounded-lg border border-[#e5e2dd] bg-white p-2.5 text-left transition-all hover:border-[#D8BD8F] hover:bg-[#f7f6f3]"
                >
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt=""
                      loading="lazy"
                      className="h-8 w-8 shrink-0 object-contain"
                    />
                  )}
                  <span className="whitespace-normal break-words text-xs font-semibold tracking-wider text-[#171717]">
                    {product.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#e5e2dd]">
            <div className="text-[0.6875rem] font-mono tracking-widest text-[#D8BD8F] uppercase mb-2">
              TIMBER SOLUTIONS ({filteredTimber.length})
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredTimber.map((product) => (
                <button
                  key={product.id}
                  onClick={() => {
                    onSelectTimber(product.name);
                    closeSearch();
                  }}
                  className="flex min-w-0 items-center gap-2 rounded-lg border border-[#e5e2dd] bg-white p-2.5 text-left text-xs font-semibold tracking-wider text-[#171717] transition-all hover:border-[#D8BD8F] hover:bg-[#f7f6f3]"
                >
                  {product.imageUrl && <img src={product.imageUrl} alt="" loading="lazy" className="h-10 w-10 shrink-0 object-contain" />}
                  <span className="min-w-0 whitespace-normal break-words">{product.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
