import React, { useRef } from 'react';
import {
  useAdaptiveGlassTone,
  useGlassSpecularPointer,
} from '../hooks/useAdaptiveGlass';

export type NavTabId = 'home' | 'studio' | 'quote' | 'inbox';

export interface BottomNavItem {
  id: NavTabId;
  href: string;
  label: string;
  badgeCount?: number;
}

interface BottomNavBarProps {
  activeTab: NavTabId;
  theme: 'light' | 'dark';
  inboxUnreadCount: number;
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

    case 'inbox':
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
            d="M5.478 3.605A2.25 2.25 0 0 1 7.66 2h8.68a2.25 2.25 0 0 1 2.182 1.605l2.332 8.163c.097.34.146.692.146 1.045V18.75A2.25 2.25 0 0 1 18.75 21H5.25A2.25 2.25 0 0 1 3 18.75v-5.937c0-.353.049-.705.146-1.045l2.332-8.163ZM4.826 12.75h3.799a1.5 1.5 0 0 1 1.342.83l.526 1.052a1.5 1.5 0 0 0 1.341.829h.332a1.5 1.5 0 0 0 1.341-.83l.526-1.051a1.5 1.5 0 0 1 1.342-.83h3.799l-1.998-6.993a.75.75 0 0 0-.727-.507H7.551a.75.75 0 0 0-.727.507l-1.998 6.993Z"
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
          <path d="M3.75 13h4.5l1.5 2.5h4.5l1.5-2.5h4.5" />
          <path d="M5.45 5.11 3.75 13v5.25A1.75 1.75 0 0 0 5.5 20h13a1.75 1.75 0 0 0 1.75-1.75V13l-1.7-7.89A1.75 1.75 0 0 0 16.84 3.75H7.16a1.75 1.75 0 0 0-1.71 1.36Z" />
        </svg>
      );
  }
}

export default function BottomNavBar({
  activeTab,
  theme,
  inboxUnreadCount,
  onSelectTab,
}: BottomNavBarProps) {
  const dockRef = useRef<HTMLDivElement | null>(null);
  const glassTone = useAdaptiveGlassTone(dockRef, theme, activeTab);
  useGlassSpecularPointer(dockRef);

  const items: BottomNavItem[] = [
    { id: 'home', href: '#home', label: 'Trang chủ' },
    { id: 'studio', href: '#studio', label: 'Kỹ thuật' },
    { id: 'quote', href: '#quote', label: 'Báo giá' },
    {
      id: 'inbox',
      href: '#inbox',
      label: 'Inbox',
      badgeCount: inboxUnreadCount,
    },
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
            const badge = item.badgeCount ?? 0;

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
                  {badge > 0 && (
                    <span
                      className="bottom-nav-badge tabular-nums"
                      aria-label={`${badge} tin chưa đọc`}
                    >
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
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
