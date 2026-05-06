import { useEffect, useState } from 'react';
import {
  Facebook,
  Globe,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from 'lucide-react';
import { Link } from 'react-router';
import { publicApi } from '../lib/public-api';

type HomeContent = Awaited<ReturnType<typeof publicApi.getHomeContent>>;

function isExternalLink(href: string) {
  return /^https?:\/\//i.test(href);
}

function resolveSocialIcon(iconKey?: string) {
  const key = (iconKey ?? '').toLowerCase();
  if (key === 'facebook') return Facebook;
  if (key === 'instagram') return Instagram;
  if (key === 'twitter' || key === 'x') return Twitter;
  if (key === 'youtube') return Youtube;
  return Globe;
}

export function Footer() {
  const [homeContent, setHomeContent] = useState<HomeContent | null>(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getHomeContent()
      .then((data) => {
        if (active) setHomeContent(data);
      })
      .catch(() => {
        if (active) setHomeContent(null);
      });

    return () => {
      active = false;
    };
  }, []);

  const footer = homeContent?.footer;
  const quickLinks = footer?.quickLinks ?? [];
  const socialLinks = footer?.socialLinks ?? [];

  return (
    <footer className="border-t border-gray-200 bg-white py-16 text-gray-900">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <h3 className="text-2xl font-bold text-green-600">{footer?.brandName || 'mstret'}</h3>
          <p className="mt-3 text-sm leading-7 text-gray-600">
            {footer?.description || 'منصتك المفضلة لاكتشاف أفضل العروض والمطاعم في مدينتك'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {socialLinks.map((link, index) => {
              const Icon = resolveSocialIcon(link.iconKey);
              const openInNewTab = link.openInNewTab ?? true;
              return (
                <a
                  key={`${link.name}-${index}`}
                  href={link.href}
                  target={openInNewTab ? '_blank' : undefined}
                  rel={openInNewTab ? 'noreferrer' : undefined}
                  title={link.name}
                  className="rounded-full border border-gray-200 p-2 text-gray-600 hover:border-green-300 hover:text-green-600"
                >
                  {link.imageUrl ? (
                    <img src={link.imageUrl} alt={link.name} className="h-4 w-4 rounded-full object-cover" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold">روابط سريعة</h4>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            {quickLinks.map((item, index) => (
              <li key={`${item.label}-${index}`}>
                {isExternalLink(item.href) ? (
                  <a
                    href={item.href}
                    target={item.openInNewTab ? '_blank' : undefined}
                    rel={item.openInNewTab ? 'noreferrer' : undefined}
                    className="hover:text-green-600"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link to={item.href} className="hover:text-green-600">
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-bold">تواصل معنا</h4>
          <ul className="mt-3 space-y-3 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-green-600" />
              {footer?.address || 'القاهرة، مصر'}
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-green-600" />
              <a href={`mailto:${footer?.email || 'info@mstret.com'}`}>
                {footer?.email || 'info@mstret.com'}
              </a>
            </li>
            <li className="flex items-center gap-2" dir="ltr">
              <Phone className="h-4 w-4 text-green-600" />
              <a href={`tel:${footer?.phone || '+20 123 456 7890'}`}>
                {footer?.phone || '+20 123 456 7890'}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-gray-200 px-4 pt-6 text-center text-xs text-gray-500">
        © 2026 {footer?.brandName || 'mstret'}.
      </div>
    </footer>
  );
}
