import React, { useRef } from 'react';
import {
  useAdaptiveGlassTone,
  useGlassSpecularPointer,
} from '../hooks/useAdaptiveGlass';

export type NavTabId = 'home' | 'studio' | 'quote' | 'contact';

export interface BottomNavItem {
  id: NavTabId;
  href: string;
  label: string;
}

interface BottomNavBarProps {
  activeTab: NavTabId;
  theme: 'light' | 'dark';
  onSelectTab: (tab: NavTabId) => void;
}

function TabIcon({ id, active }: { id: NavTabId; active: boolean }) {
  switch (id) {
    case 'home':
      return active ? (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M11.47 3.84a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.06l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 0 0 1.061 1.06l8.69-8.69Z" />
          <path d="M12 5.432 20.159 13.59a.75.75 0 0 1 .22.53v6.13a2.25 2.25 0 0 1-2.25 2.25h-3.379a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-2.5a.75.75 0 0 0-.75.75v4.5a.75.75 0 0 1-.75.75H5.871a2.25 2.25 0 0 1-2.25-2.25v-6.13a.75.75 0 0 1 .22-.53L12 5.432Z" />
        </svg>
      ) : (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.25 9.75V19.5A1.5 1.5 0 0 0 6.75 21H9.75v-5.25a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21h3a1.5 1.5 0 0 0 1.5-1.5V9.75" />
        </svg>
      );

    case 'studio':
      return active ? (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M11.644 1.59a.75.75 0 0 1 .712 0l9.75 5.25a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.712 0l-9.75-5.25a.75.75 0 0 1 0-1.32l9.75-5.25Z" />
          <path d="m3.265 10.602 7.668 4.129a2.25 2.25 0 0 0 2.134 0l7.668-4.13 1.37.739a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.71 0l-9.75-5.25a.75.75 0 0 1 0-1.32l1.37-.738Z" />
          <path d="m10.933 19.231-7.668-4.13-1.37.739a.75.75 0 0 0 0 1.32l9.75 5.25c.221.12.489.12.71 0l9.75-5.25a.75.75 0 0 0 0-1.32l-1.37-.738-7.668 4.13a2.25 2.25 0 0 1-2.134-.001Z" />
        </svg>
      ) : (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m12 3 9 4.75-9 4.75-9-4.75L12 3Z" />
          <path d="m3 12.25 9 4.75 9-4.75" />
          <path d="m3 16.75 9 4.75 9-4.75" />
        </svg>
      );

    case 'quote':
      return active ? (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.625 2.25A2.625 2.625 0 0 0 3 4.875v14.25A2.625 2.625 0 0 0 5.625 21.75h12.75A2.625 2.625 0 0 0 21 19.125V4.875A2.625 2.625 0 0 0 18.375 2.25H5.625Zm1.875 4.5a.75.75 0 0 0 0 1.5h9a.75.75 0 0 0 0-1.5h-9Zm0 4.5a.75.75 0 0 0 0 1.5h4.5a.75.75 0 0 0 0-1.5h-4.5Zm0 4.5a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5h-6Z"
          />
        </svg>
      ) : (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="3" width="16" height="18" rx="2.25" />
          <path d="M8 7.75h8" />
          <path d="M8 12h4.5" />
          <path d="M8 16.25h6" />
        </svg>
      );

    case 'contact':
      return active ? (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 0 0 6.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z"
          />
        </svg>
      ) : (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
        </svg>
      );
  }
}

export default function BottomNavBar({
  activeTab,
  theme,
  onSelectTab,
}: BottomNavBarProps) {
  const dockRef = useRef<HTMLDivElement | null>(null);
  const glassTone = useAdaptiveGlassTone(dockRef, theme, activeTab);
  useGlassSpecularPointer(dockRef);

  const items: BottomNavItem[] = [
    { id: 'home', href: '#home', label: 'Trang chủ' },
    { id: 'studio', href: '#studio', label: 'Kỹ thuật' },
    { id: 'quote', href: '#quote', label: 'Báo giá' },
    { id: 'contact', href: '#contact', label: 'Liên hệ' },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    tab: NavTabId
  ) => {
    e.preventDefault();
    onSelectTab(tab);
  };

  return (
    <nav className="bottom-nav" aria-label="Điều hướng ứng dụng">
      <div
        ref={dockRef}
        className="bottom-nav-dock liquid-glass"
        data-glass-tone={glassTone}
      >
        <div className="bottom-nav-inner">
          {items.map((item) => {
            const isActive = activeTab === item.id;

            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`bottom-nav-item${isActive ? ' is-active' : ''}`}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                <span className="bottom-nav-icon-wrap">
                  <TabIcon id={item.id} active={isActive} />
                </span>
                <span className="bottom-nav-label">{item.label}</span>
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
