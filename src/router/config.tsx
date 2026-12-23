import { lazy, Suspense, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import ProjectDetail from "../pages/project/page";
import AboutPage from "../pages/about/page";
import FiberglassPage from "../pages/fiberglass/page";
import FaqsPage from "../pages/faqs/page";
import InspirationPage from "../pages/inspiration/page";
import ContactPage from "../pages/contact/page";
import BookPresentationPage from "../pages/book-presentation/page";
import BlogPage from "../pages/blog/page";
import BlogDetailPage from "../pages/blog/[slug]/page";
import ComingSoonPage from "../pages/coming-soon/page";
import { AdminGate } from "../pages/admin/auth";
import Icon from '../components/Icon';

// The website admin (hulmacebu.com/admin) loads on demand, so visitors never download it.
const AdminLogin = lazy(() => import("../pages/admin/login/page"));
const ProjectsAdmin = lazy(() => import("../pages/admin/projects/page"));
const ProjectEditor = lazy(() => import("../pages/admin/projects/edit"));
const EnquiriesAdmin = lazy(() => import("../pages/admin/enquiries/page"));
const SettingsAdmin = lazy(() => import("../pages/admin/settings/page"));
const QuotesAdmin = lazy(() => import("../pages/admin/quotes/page"));
const QuoteEditor = lazy(() => import("../pages/admin/quotes/edit"));
const QuotePrint = lazy(() => import("../pages/admin/quotes/print"));
const MaterialsAdmin = lazy(() => import("../pages/admin/costing/materials"));
const SuppliersAdmin = lazy(() => import("../pages/admin/costing/suppliers"));
const ProfilesAdmin = lazy(() => import("../pages/admin/costing/profiles"));
const QuoteSettingsAdmin = lazy(() => import("../pages/admin/costing/settings"));
const ActualsAdmin = lazy(() => import("../pages/admin/costing/actuals"));
const ActualEdit = lazy(() => import("../pages/admin/costing/actual-edit"));

const adminLoading = (
  <div className="flex h-screen items-center justify-center bg-white">
    <Icon name="loader" className="animate-spin text-2xl text-gray-300" />
  </div>
);
const page = (el: ReactNode) => <Suspense fallback={adminLoading}>{el}</Suspense>;
const admin = (el: ReactNode) => page(<AdminGate>{el}</AdminGate>);

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/coming-soon",
    element: <ComingSoonPage />,
  },
  {
    path: "/products/:type/:slug",
    element: <ComingSoonPage />,
  },
  {
    path: "/products/:type",
    element: <ComingSoonPage />,
  },
  {
    path: "/category",
    element: <ComingSoonPage />,
  },
  {
    path: "/project/:slug",
    element: <ProjectDetail />,
  },
  {
    path: "/about",
    element: <AboutPage />,
  },
  {
    path: "/fiberglass",
    element: <FiberglassPage />,
  },
  {
    path: "/faqs",
    element: <FaqsPage />,
  },
  {
    path: "/projects",
    element: <InspirationPage />,
  },
  {
    path: "/blog",
    element: <BlogPage />,
  },
  {
    path: "/blog/:slug",
    element: <BlogDetailPage />,
  },
  {
    path: "/contact",
    element: <ContactPage />,
  },
  {
    path: "/book-presentation",
    element: <BookPresentationPage />,
  },
  {
    // The samples page was removed; old links land on Contact.
    path: "/request-samples",
    element: <Navigate to="/contact" replace />,
  },
  { path: "/admin/login", element: page(<AdminLogin />) },
  { path: "/admin", element: admin(<Navigate to="/admin/projects" replace />) },
  { path: "/admin/projects", element: admin(<ProjectsAdmin />) },
  { path: "/admin/projects/:id", element: admin(<ProjectEditor />) },
  { path: "/admin/enquiries", element: admin(<EnquiriesAdmin />) },
  { path: "/admin/settings", element: admin(<SettingsAdmin />) },
  { path: "/admin/quotes", element: admin(<QuotesAdmin />) },
  { path: "/admin/quotes/:id", element: admin(<QuoteEditor />) },
  { path: "/admin/quotes/:id/print", element: admin(<QuotePrint />) },
  { path: "/admin/costing/materials", element: admin(<MaterialsAdmin />) },
  { path: "/admin/costing/suppliers", element: admin(<SuppliersAdmin />) },
  { path: "/admin/costing/profiles", element: admin(<ProfilesAdmin />) },
  { path: "/admin/costing/settings", element: admin(<QuoteSettingsAdmin />) },
  { path: "/admin/costing/actuals", element: admin(<ActualsAdmin />) },
  { path: "/admin/costing/actuals/:id", element: admin(<ActualEdit />) },
  // Quotes demo: no login, no database. Sample data kept in the visitor's browser (see admin/quotes/db.ts).
  { path: "/quotes-demo", element: <Navigate to="/quotes-demo/quotes" replace /> },
  { path: "/quotes-demo/quotes", element: page(<QuotesAdmin />) },
  { path: "/quotes-demo/quotes/:id", element: page(<QuoteEditor />) },
  { path: "/quotes-demo/quotes/:id/print", element: page(<QuotePrint />) },
  { path: "/quotes-demo/costing/materials", element: page(<MaterialsAdmin />) },
  { path: "/quotes-demo/costing/suppliers", element: page(<SuppliersAdmin />) },
  { path: "/quotes-demo/costing/profiles", element: page(<ProfilesAdmin />) },
  { path: "/quotes-demo/costing/settings", element: page(<QuoteSettingsAdmin />) },
  { path: "/quotes-demo/costing/actuals", element: page(<ActualsAdmin />) },
  { path: "/quotes-demo/costing/actuals/:id", element: page(<ActualEdit />) },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;
