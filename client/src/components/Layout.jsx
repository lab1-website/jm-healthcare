import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import MobileActionBar from './MobileActionBar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <SiteHeader />
      <main id="main-content" className="flex-1 pb-16 sm:pb-0">
        {children}
      </main>
      <SiteFooter />
      <MobileActionBar />
    </div>
  );
}
