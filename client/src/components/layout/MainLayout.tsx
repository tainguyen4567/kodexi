import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { SideRaysBackground } from '../common/SideRaysBackground';
import { useTheme } from '../../context/ThemeContext';

export const MainLayout: React.FC = () => {
  const { pathname } = useLocation();
  const { theme } = useTheme();

  return (
    <div className="relative min-h-screen flex flex-col dark:obsidian-grid-bg overflow-x-clip">
      <SideRaysBackground
        rayColor1={theme === 'dark' ? '#FFC46B' : '#D4AF37'}
        rayColor2={theme === 'dark' ? '#96C8FF' : '#94A3B8'}
        blend={0.55}
        origin="top-right"
        speed={1.8}
        intensity={theme === 'dark' ? 1.45 : 0.45}
        spread={2.0}
        density={5.2}
        sharpness={0.48}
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
    </div>
  );
};
