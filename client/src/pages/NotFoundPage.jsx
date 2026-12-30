import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-[#145C45]/10 text-[#145C45] flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#20A477]">Error 404</p>
        <h1 className="font-display font-extrabold text-3xl text-[#17221D]">
          Page wandered off campus
        </h1>
        <p className="text-sm text-[#5A6760] leading-relaxed">
          The page you're looking for doesn't exist or may have moved. Head back to explore active student listings.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DE] bg-white px-5 py-2.5 text-sm font-semibold text-[#17221D] hover:bg-[#F3F6F3]"
          >
            <ArrowLeft className="w-4 h-4" /> Go Home
          </Link>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#145C45] hover:bg-[#0F4735] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Explore Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}
