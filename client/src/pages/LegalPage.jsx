import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function LegalPage({ type = 'guidelines' }) {
  const content = {
    guidelines: {
      title: 'Community Guidelines',
      intro: 'CampusCycle works because students treat one another with respect, honesty, and care.',
      points: [
        'Meet in well-lit, populated campus spots such as the Central Library Plaza, Student Union, or hostel receptions.',
        'Describe item conditions accurately and post clear, real photos.',
        'Honor agreed prices, rental durations, and deposit returns.',
        'Never share sensitive personal details publicly. Keep coordination inside CampusCycle Messages.',
        'Report suspicious listings, prohibited items, or disrespectful behavior immediately.',
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      intro: 'We collect only the information needed to operate a safe student-only campus marketplace.',
      points: [
        'Your email address, password hash, and student ID are never displayed publicly on listing cards.',
        'Public profiles show only your first/full name, department, year of study, verification badge, and ratings.',
        'Uploaded images are stored locally in development or via Cloudinary when configured.',
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      intro: 'By using CampusCycle you agree to exchange items responsibly within your campus community.',
      points: [
        'CampusCycle connects students directly and does not hold payments or guarantee item condition.',
        'Prohibited items, academic dishonesty materials, and fraudulent listings are subject to removal.',
        'Administrators may suspend accounts that violate safety or community standards.',
      ],
    },
  }[type];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <div className="cc-card rounded-3xl p-8 sm:p-12 space-y-6">
        <div className="w-12 h-12 rounded-2xl bg-[#145C45]/10 text-[#145C45] flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="font-display font-extrabold text-3xl text-[#17221D]">{content.title}</h1>
        <p className="text-base text-[#5A6760] leading-relaxed">{content.intro}</p>
        <ul className="space-y-3 pt-2">
          {content.points.map((p, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-[#17221D]">
              <span className="w-6 h-6 rounded-full bg-[#C8EF87]/60 text-[#145C45] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span className="leading-relaxed">{p}</span>
            </li>
          ))}
        </ul>
        <div className="pt-6 border-t border-[#E6ECE7]">
          <Link to="/marketplace" className="text-sm font-semibold text-[#145C45] hover:underline">
            ← Return to Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}
