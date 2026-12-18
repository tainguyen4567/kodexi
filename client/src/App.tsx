import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { PageRouteFallback } from './components/common/Skeleton';
import { HomePage } from './pages/HomePage';

const StorePage = lazy(() => import('./pages/StorePage').then((m) => ({ default: m.StorePage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const GamesPage = lazy(() => import('./pages/GamesPage').then((m) => ({ default: m.GamesPage })));
const GameDetailPage = lazy(() =>
  import('./pages/GameDetailPage').then((m) => ({ default: m.GameDetailPage }))
);
const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const BlogPage = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const PostDetailPage = lazy(() =>
  import('./pages/PostDetailPage').then((m) => ({ default: m.PostDetailPage }))
);
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const DealsPage = lazy(() => import('./pages/DealsPage').then((m) => ({ default: m.DealsPage })));
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const PublicProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.PublicProfilePage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminGamesPage = lazy(() =>
  import('./pages/admin/AdminGamesPage').then((m) => ({ default: m.AdminGamesPage }))
);
const AdminPostsPage = lazy(() =>
  import('./pages/admin/AdminPostsPage').then((m) => ({ default: m.AdminPostsPage }))
);
const AdminAffiliatesPage = lazy(() =>
  import('./pages/admin/AdminAffiliatesPage').then((m) => ({ default: m.AdminAffiliatesPage }))
);

export function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <HelmetProvider>
        <ThemeProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<PageRouteFallback />}>
                <Routes>
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/store" element={<StorePage />} />
                    <Route path="/store/:slug" element={<ProductDetailPage />} />
                    <Route path="/games" element={<GamesPage />} />
                    <Route path="/games/:slug" element={<GameDetailPage />} />
                    <Route path="/tools" element={<ToolsPage />} />
                    <Route path="/tools/:slug" element={<ToolsPage />} />
                    <Route path="/blog" element={<BlogPage />} />
                    <Route path="/blog/:slug" element={<PostDetailPage />} />
                    <Route path="/deals" element={<DealsPage />} />
                    <Route path="/privacy" element={<PrivacyPage />} />
                    <Route path="/contact" element={<ContactPage />} />

                    <Route path="/login" element={<AdminLoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/u/:identifier" element={<PublicProfilePage />} />
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute>
                          <AdminDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/products"
                      element={
                        <ProtectedRoute>
                          <AdminProductsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/games"
                      element={
                        <ProtectedRoute>
                          <AdminGamesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/posts"
                      element={
                        <ProtectedRoute>
                          <AdminPostsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/affiliates"
                      element={
                        <ProtectedRoute>
                          <AdminAffiliatesPage />
                        </ProtectedRoute>
                      }
                    />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </ThemeProvider>
      </HelmetProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
