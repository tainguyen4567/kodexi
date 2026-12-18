import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { SideRaysBackground } from '../common/SideRaysBackground';
import { CustomerSupportWidget } from '../common/CustomerSupportWidget';
import { useTheme } from '../../context/ThemeContext';

export const MainLayout: React.FC = () => {
  const { pathname } = useLocation();
  const { theme } = useTheme();

  return (
    <div className="relative min-h-screen flex flex-col dark:obsidian-grid-bg overflow-x-clip">
      <SideRaysBackground
        rayColor1={theme === 'dark' ? '#FFC46B' : '#f59e0b'}
        rayColor2={theme === 'dark' ? '#96c8ff' : '#60a5fa'}
        blend={0.6}
        origin="top-right"
        speed={2.5}
        intensity={2}
        spread={2}
        density={5}
        sharpness={0.5}
        dust={theme === 'dark' ? 0.2 : 0.15}
        followMouse={true}
        lightMode={theme === 'light'}
        opacity={1}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 md:py-10">
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>

      <CustomerSupportWidget />
    </div>
  );
};
