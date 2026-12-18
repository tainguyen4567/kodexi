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
        rayColor1={theme === 'dark' ? '#FFC46B' : '#9A6B12'}
        rayColor2={theme === 'dark' ? '#96c8ff' : '#3B5BDB'}
        blend={0.6}
        origin="top-right"
        speed={2.5}
        intensity={theme === 'dark' ? 2 : 0.75}
        spread={2}
        density={5}
        sharpness={theme === 'dark' ? 0.5 : 0.65}
        dust={theme === 'dark' ? 0.2 : 0}
        followMouse={true}
        lightMode={theme === 'light'}
        opacity={theme === 'dark' ? 0.92 : 0.22}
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
