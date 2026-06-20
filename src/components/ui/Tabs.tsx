import React from 'react';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  className?: string;
}

export const Tabs = React.memo(<T extends string = string>({
  items,
  activeTab,
  onChange,
  className = ''
}: TabsProps<T>) => {
  return (
    <div className={`flex border-b border-dark-800 gap-6 ${className}`}>
      {items.map((item) => {
        const isActive = item.id === activeTab;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`pb-3 text-sm font-semibold flex items-center gap-2 transition-colors relative cursor-pointer ${
              isActive ? 'text-brand-500' : 'text-dark-400 hover:text-white'
            }`}
          >
            {item.icon}
            {item.label}
            {isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-t-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}) as <T extends string = string>(props: TabsProps<T>) => React.ReactElement;

export default Tabs;
