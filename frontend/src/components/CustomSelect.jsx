import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomSelect({ options, value, onChange, icon: Icon, label, widthClass = "w-full" }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    onChange(option);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${widthClass}`} ref={dropdownRef}>
      
      {/* Trigger Pill Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-[#F0F3F9] hover:bg-[#E4E9F2] border border-[#E4E9F2] text-[#1A1D36] font-bold rounded-2xl px-4 py-2.5 text-xs flex items-center justify-between transition-all cursor-pointer shadow-sm"
      >
        <div className="flex items-center gap-2 truncate">
          {Icon && <Icon className="w-3.5 h-3.5 text-[#4348BE] shrink-0" />}
          <span className="truncate">{value}</span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-[#7E84A3] transition-transform duration-200 shrink-0 ml-1 ${isOpen ? 'rotate-180 text-[#4348BE]' : ''}`} />
      </button>

      {/* Floating Options Menu Popover */}
      {isOpen && (
        <div className="absolute top-12 left-0 right-0 bg-white border border-[#E4E9F2] rounded-2xl shadow-2xl z-50 max-h-60 overflow-y-auto p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
          {options.map((option) => {
            const isSelected = option === value;
            return (
              <div
                key={option}
                onClick={() => handleSelect(option)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#4348BE] text-white font-bold'
                    : 'text-[#1A1D36] hover:bg-[#F0F3F9] hover:text-[#4348BE]'
                }`}
              >
                <span className="truncate">{option}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0 ml-2" />}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
