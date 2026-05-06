import { useEffect, useMemo, useState, type ChangeEvent, type ComponentType } from 'react';
import { Bell, Globe, Image, Info, Save, Settings2, Shield, Sparkles, Users } from 'lucide-react';
import { siteContentApi } from '@/app/lib/api';
import { useAuth } from '@/app/auth/AuthContext';
import type {
  SiteFeature,
  SiteHomeContentBundle,
  SiteHowItWorksStep,
  SitePartner,
  SiteQuickLink,
  SiteSocialLink,
} from '@/app/types';

const STORAGE_KEY = 'mestric_settings';

type SectionKey =
  | 'site'
  | 'hero'
  | 'about'
  | 'social'
  | 'footer'
  | 'features'
  | 'partners'
  | 'how';

interface DashboardSettings {
  appName: string;
  language: 'ar' | 'en';
  emailNotifications: boolean;
  requireApprovalForCampaigns: boolean;
}

const DEFAULT_SETTINGS: DashboardSettings = {
  appName: 'Mestric Dashboard',
  language: 'ar',
  emailNotifications: true,
  requireApprovalForCampaigns: true,
};

const DEFAULT_NEW_PARTNER: Omit<SitePartner, 'id'> = {
  name: '',
  imageUrl: '',
  offerText: '',
  restaurantId: null,
  sortOrder: 0,
  isActive: true,
};

const DEFAULT_NEW_STEP: Omit<SiteHowItWorksStep, 'id'> = {
  title: '',
  description: '',
  iconKey: 'Search',
  sortOrder: 0,
  isActive: true,
};

const DEFAULT_NEW_FEATURE: Omit<SiteFeature, 'id'> = {
  title: '',
  subtitle: '',
  description: '',
  imageUrl: '',
  iconKey: 'Map',
  isReverse: false,
  sortOrder: 0,
  isActive: true,
};

const DEFAULT_NEW_QUICK_LINK: SiteQuickLink = {
  label: '',
  href: '',
  openInNewTab: false,
};

const DEFAULT_NEW_SOCIAL_LINK: SiteSocialLink = {
  name: '',
  href: '',
  iconKey: '',
  imageUrl: '',
  openInNewTab: true,
};

const SETTINGS_SECTIONS: Array<{
  key: SectionKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
}> = [
  { key: 'site', label: 'إعدادات الموقع', icon: Settings2 },
  { key: 'hero', label: 'صفحة الهيرو', icon: Image },
  { key: 'about', label: 'صفحة من نحن', icon: Info },
  { key: 'social', label: 'صفحة السوشيال', icon: Globe },
  { key: 'footer', label: 'صفحة الفوتر', icon: Bell },
  { key: 'features', label: 'كل ما تحتاجه في منصة واحدة', icon: Sparkles },
  { key: 'partners', label: 'شركاؤنا المميزون', icon: Users },
  { key: 'how', label: 'كيف تعمل المنصة', icon: Shield },
];

export function SettingsPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const [activeSection, setActiveSection] = useState<SectionKey>('site');
  const [settings, setSettings] = useState<DashboardSettings>(DEFAULT_SETTINGS);
  const [bundle, setBundle] = useState<SiteHomeContentBundle | null>(null);

  const [loadingContent, setLoadingContent] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [newPartner, setNewPartner] = useState(DEFAULT_NEW_PARTNER);
  const [newStep, setNewStep] = useState(DEFAULT_NEW_STEP);
  const [newFeature, setNewFeature] = useState(DEFAULT_NEW_FEATURE);
  const [newQuickLink, setNewQuickLink] = useState(DEFAULT_NEW_QUICK_LINK);
  const [newSocialLink, setNewSocialLink] = useState(DEFAULT_NEW_SOCIAL_LINK);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<DashboardSettings>;
      setSettings((prev) => ({ ...prev, ...parsed }));
    } catch {
      setSettings(DEFAULT_SETTINGS);
    }
  }, []);

  useEffect(() => {
    if (!isSuperAdmin) return;
    setLoadingContent(true);
    siteContentApi
      .home()
      .then((data) => {
        setBundle({
          ...data,
          content: {
            ...data.content,
            footerQuickLinks: data.content.footerQuickLinks ?? [],
            socialLinks: data.content.socialLinks ?? [],
          },
        });
        setError('');
      })
      .catch(() => {
        setError('تعذر تحميل بيانات محتوى الموقع.');
      })
      .finally(() => setLoadingContent(false));
  }, [isSuperAdmin]);

  function showSuccess(message: string) {
    setSuccess(message);
    setTimeout(() => setSuccess(''), 1800);
  }

  function saveDashboardSettings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    showSuccess('تم حفظ إعدادات الموقع.');
  }

  async function saveContentPatch(patch: Partial<SiteHomeContentBundle['content']>, message: string) {
    if (!bundle) return;
    try {
      await siteContentApi.updateHome(patch);
      showSuccess(message);
      setError('');
    } catch {
      setError('تعذر حفظ التعديلات.');
    }
  }

  function setContentField<K extends keyof SiteHomeContentBundle['content']>(
    key: K,
    value: SiteHomeContentBundle['content'][K],
  ) {
    setBundle((prev) =>
      prev ? { ...prev, content: { ...prev.content, [key]: value } } : prev,
    );
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return null;
    try {
      const uploaded = await siteContentApi.uploadImage(file);
      setError('');
      return uploaded.url;
    } catch {
      setError('تعذر رفع الصورة. حاول مرة أخرى.');
      return null;
    } finally {
      event.target.value = '';
    }
  }

  async function uploadIntoContent(
    event: ChangeEvent<HTMLInputElement>,
    field: 'heroImageUrl' | 'heroCardImageUrl' | 'aboutHeroImageUrl',
  ) {
    const url = await uploadImage(event);
    if (!url) return;
    setContentField(field, url);
  }

  function updateQuickLink(index: number, patch: Partial<SiteQuickLink>) {
    setBundle((prev) =>
      prev
        ? {
            ...prev,
            content: {
              ...prev.content,
              footerQuickLinks: prev.content.footerQuickLinks.map((item, itemIndex) =>
                itemIndex === index ? { ...item, ...patch } : item,
              ),
            },
          }
        : prev,
    );
  }

  function removeQuickLink(index: number) {
    setBundle((prev) =>
      prev
        ? {
            ...prev,
            content: {
              ...prev.content,
              footerQuickLinks: prev.content.footerQuickLinks.filter(
                (_item, itemIndex) => itemIndex !== index,
              ),
            },
          }
        : prev,
    );
  }

  function addQuickLink() {
    if (!newQuickLink.label.trim() || !newQuickLink.href.trim()) return;
    setBundle((prev) =>
      prev
        ? {
            ...prev,
            content: {
              ...prev.content,
              footerQuickLinks: [
                ...(prev.content.footerQuickLinks ?? []),
                {
                  label: newQuickLink.label.trim(),
                  href: newQuickLink.href.trim(),
                  openInNewTab: Boolean(newQuickLink.openInNewTab),
                },
              ],
            },
          }
        : prev,
    );
    setNewQuickLink(DEFAULT_NEW_QUICK_LINK);
  }

  function updateSocialLink(index: number, patch: Partial<SiteSocialLink>) {
    setBundle((prev) =>
      prev
        ? {
            ...prev,
            content: {
              ...prev.content,
              socialLinks: prev.content.socialLinks.map((item, itemIndex) =>
                itemIndex === index ? { ...item, ...patch } : item,
              ),
            },
          }
        : prev,
    );
  }

  function removeSocialLink(index: number) {
    setBundle((prev) =>
      prev
        ? {
            ...prev,
            content: {
              ...prev.content,
              socialLinks: prev.content.socialLinks.filter(
                (_item, itemIndex) => itemIndex !== index,
              ),
            },
          }
        : prev,
    );
  }

  function addSocialLink() {
    if (!newSocialLink.name.trim() || !newSocialLink.href.trim()) return;
    setBundle((prev) =>
      prev
        ? {
            ...prev,
            content: {
              ...prev.content,
              socialLinks: [
                ...(prev.content.socialLinks ?? []),
                {
                  name: newSocialLink.name.trim(),
                  href: newSocialLink.href.trim(),
                  iconKey: newSocialLink.iconKey?.trim() || undefined,
                  imageUrl: newSocialLink.imageUrl?.trim() || undefined,
                  openInNewTab: Boolean(newSocialLink.openInNewTab),
                },
              ],
            },
          }
        : prev,
    );
    setNewSocialLink(DEFAULT_NEW_SOCIAL_LINK);
  }

  async function createPartner() {
    if (!newPartner.name || !newPartner.imageUrl || !newPartner.offerText) return;
    try {
      const created = await siteContentApi.createPartner({
        ...newPartner,
        restaurantId: newPartner.restaurantId ?? undefined,
      });
      setBundle((prev) =>
        prev
          ? {
              ...prev,
              partners: [...prev.partners, created].sort((a, b) => a.sortOrder - b.sortOrder),
            }
          : prev,
      );
      setNewPartner(DEFAULT_NEW_PARTNER);
      showSuccess('تم إضافة شريك جديد.');
    } catch {
      setError('تعذر إضافة الشريك.');
    }
  }

  async function updatePartner(id: number, payload: Partial<SitePartner>) {
    try {
      const updated = await siteContentApi.updatePartner(id, payload);
      setBundle((prev) =>
        prev
          ? {
              ...prev,
              partners: prev.partners
                .map((item) => (item.id === id ? updated : item))
                .sort((a, b) => a.sortOrder - b.sortOrder),
            }
          : prev,
      );
      showSuccess('تم حفظ تعديل الشريك.');
    } catch {
      setError('تعذر حفظ تعديل الشريك.');
    }
  }

  async function deletePartner(id: number) {
    try {
      await siteContentApi.deletePartner(id);
      setBundle((prev) =>
        prev ? { ...prev, partners: prev.partners.filter((item) => item.id !== id) } : prev,
      );
      showSuccess('تم حذف الشريك.');
    } catch {
      setError('تعذر حذف الشريك.');
    }
  }

  async function createStep() {
    if (!newStep.title || !newStep.description) return;
    try {
      const created = await siteContentApi.createHowItWorksStep(newStep);
      setBundle((prev) =>
        prev
          ? {
              ...prev,
              howItWorksSteps: [...prev.howItWorksSteps, created].sort(
                (a, b) => a.sortOrder - b.sortOrder,
              ),
            }
          : prev,
      );
      setNewStep(DEFAULT_NEW_STEP);
      showSuccess('تم إضافة خطوة جديدة.');
    } catch {
      setError('تعذر إضافة الخطوة.');
    }
  }

  async function updateStep(id: number, payload: Partial<SiteHowItWorksStep>) {
    try {
      const updated = await siteContentApi.updateHowItWorksStep(id, payload);
      setBundle((prev) =>
        prev
          ? {
              ...prev,
              howItWorksSteps: prev.howItWorksSteps
                .map((item) => (item.id === id ? updated : item))
                .sort((a, b) => a.sortOrder - b.sortOrder),
            }
          : prev,
      );
      showSuccess('تم حفظ تعديل الخطوة.');
    } catch {
      setError('تعذر حفظ تعديل الخطوة.');
    }
  }

  async function deleteStep(id: number) {
    try {
      await siteContentApi.deleteHowItWorksStep(id);
      setBundle((prev) =>
        prev
          ? { ...prev, howItWorksSteps: prev.howItWorksSteps.filter((item) => item.id !== id) }
          : prev,
      );
      showSuccess('تم حذف الخطوة.');
    } catch {
      setError('تعذر حذف الخطوة.');
    }
  }

  async function createFeature() {
    if (!newFeature.title || !newFeature.subtitle || !newFeature.description || !newFeature.imageUrl)
      return;
    try {
      const created = await siteContentApi.createFeature(newFeature);
      setBundle((prev) =>
        prev
          ? {
              ...prev,
              features: [...prev.features, created].sort((a, b) => a.sortOrder - b.sortOrder),
            }
          : prev,
      );
      setNewFeature(DEFAULT_NEW_FEATURE);
      showSuccess('تم إضافة عنصر جديد.');
    } catch {
      setError('تعذر إضافة عنصر جديد.');
    }
  }

  async function updateFeature(id: number, payload: Partial<SiteFeature>) {
    try {
      const updated = await siteContentApi.updateFeature(id, payload);
      setBundle((prev) =>
        prev
          ? {
              ...prev,
              features: prev.features
                .map((item) => (item.id === id ? updated : item))
                .sort((a, b) => a.sortOrder - b.sortOrder),
            }
          : prev,
      );
      showSuccess('تم حفظ تعديل العنصر.');
    } catch {
      setError('تعذر حفظ تعديل العنصر.');
    }
  }

  async function deleteFeature(id: number) {
    try {
      await siteContentApi.deleteFeature(id);
      setBundle((prev) =>
        prev ? { ...prev, features: prev.features.filter((item) => item.id !== id) } : prev,
      );
      showSuccess('تم حذف العنصر.');
    } catch {
      setError('تعذر حذف العنصر.');
    }
  }

  const content = useMemo(() => bundle?.content, [bundle]);

  if (!isSuperAdmin) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الإعدادات</h1>
          <p className="mt-1 text-sm text-gray-500">إعدادات عامة للوحة التحكم.</p>
        </div>

        <div className="space-y-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <label className="block text-sm text-gray-700">
            اسم المنصة
            <input
              value={settings.appName}
              onChange={(e) => setSettings((prev) => ({ ...prev, appName: e.target.value }))}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, emailNotifications: e.target.checked }))
              }
            />
            تفعيل إشعارات البريد الإلكتروني
          </label>
          <button
            onClick={saveDashboardSettings}
            className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Save className="h-4 w-4" />
            حفظ الإعدادات
          </button>
          {success ? <p className="text-sm text-green-700">{success}</p> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">إعدادات الموقع</h1>
        <p className="mt-1 text-sm text-gray-500">تحكم كامل في صفحات ومحتوى واجهة المستخدم من مكان واحد.</p>
      </div>

      {loadingContent ? <p className="text-sm text-gray-500">جاري التحميل...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {success ? <p className="text-sm text-green-700">{success}</p> : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
          <div className="space-y-1">
            {SETTINGS_SECTIONS.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.key;
              return (
                <button
                  key={section.key}
                  onClick={() => setActiveSection(section.key)}
                  className={`w-full rounded-lg px-3 py-2.5 text-right text-sm transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {section.label}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          {!content ? (
            <p className="text-sm text-gray-500">لا توجد بيانات للعرض حالياً.</p>
          ) : null}

          {content && activeSection === 'site' ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">إعدادات الموقع</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="text-sm text-gray-700">
                  اسم المنصة (لوحة التحكم)
                  <input
                    value={settings.appName}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, appName: e.target.value }))
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  اللغة
                  <select
                    value={settings.language}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        language: e.target.value as 'ar' | 'en',
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="ar">العربية</option>
                    <option value="en">English</option>
                  </select>
                </label>
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, emailNotifications: e.target.checked }))
                  }
                />
                تفعيل إشعارات البريد الإلكتروني
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={settings.requireApprovalForCampaigns}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      requireApprovalForCampaigns: e.target.checked,
                    }))
                  }
                />
                الإبقاء على اعتماد الحملات التسويقية قبل النشر
              </label>
              <button
                onClick={saveDashboardSettings}
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                حفظ إعدادات الموقع
              </button>
            </div>
          ) : null}

          {content && activeSection === 'hero' ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">صفحة الهيرو</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="عنوان الهيرو"
                  value={content.heroTitle}
                  onChange={(e) => setContentField('heroTitle', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="النص المميز"
                  value={content.heroHighlight}
                  onChange={(e) => setContentField('heroHighlight', e.target.value)}
                />
                <textarea
                  className="rounded border border-gray-300 px-3 py-2 text-sm md:col-span-2"
                  rows={4}
                  placeholder="وصف الهيرو"
                  value={content.heroDescription}
                  onChange={(e) => setContentField('heroDescription', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm md:col-span-2"
                  placeholder="رابط صورة الهيرو"
                  value={content.heroImageUrl}
                  onChange={(e) => setContentField('heroImageUrl', e.target.value)}
                />
                <input
                  type="file"
                  accept="image/*"
                  className="rounded border border-gray-300 px-3 py-2 text-xs md:col-span-2"
                  onChange={(e) => void uploadIntoContent(e, 'heroImageUrl')}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm md:col-span-2"
                  placeholder="رابط صورة الكارت"
                  value={content.heroCardImageUrl}
                  onChange={(e) => setContentField('heroCardImageUrl', e.target.value)}
                />
                <input
                  type="file"
                  accept="image/*"
                  className="rounded border border-gray-300 px-3 py-2 text-xs md:col-span-2"
                  onChange={(e) => void uploadIntoContent(e, 'heroCardImageUrl')}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="نص زر رئيسي"
                  value={content.heroPrimaryCtaText}
                  onChange={(e) => setContentField('heroPrimaryCtaText', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="نص زر ثانوي"
                  value={content.heroSecondaryCtaText}
                  onChange={(e) => setContentField('heroSecondaryCtaText', e.target.value)}
                />
              </div>
              <div className="hidden rounded-lg border border-gray-200 p-3 space-y-3">
                <h3 className="text-sm font-semibold text-gray-900">الروابط السريعة</h3>
                {(content.footerQuickLinks ?? []).map((link, index) => (
                  <div key={`${link.label}-${index}`} className="grid grid-cols-1 gap-2 md:grid-cols-5">
                    <input
                      className="rounded border border-gray-300 px-2 py-1 text-sm"
                      placeholder="النص"
                      value={link.label}
                      onChange={(e) => updateQuickLink(index, { label: e.target.value })}
                    />
                    <input
                      className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-2"
                      placeholder="الرابط"
                      value={link.href}
                      onChange={(e) => updateQuickLink(index, { href: e.target.value })}
                    />
                    <label className="inline-flex items-center gap-2 rounded border border-gray-300 px-2 py-1 text-xs text-gray-700">
                      <input
                        type="checkbox"
                        checked={Boolean(link.openInNewTab)}
                        onChange={(e) => updateQuickLink(index, { openInNewTab: e.target.checked })}
                      />
                      تبويب جديد
                    </label>
                    <button
                      className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                      onClick={() => removeQuickLink(index)}
                    >
                      حذف
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="النص"
                    value={newQuickLink.label}
                    onChange={(e) => setNewQuickLink((prev) => ({ ...prev, label: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-2"
                    placeholder="الرابط"
                    value={newQuickLink.href}
                    onChange={(e) => setNewQuickLink((prev) => ({ ...prev, href: e.target.value }))}
                  />
                  <label className="inline-flex items-center gap-2 rounded border border-gray-300 px-2 py-1 text-xs text-gray-700">
                    <input
                      type="checkbox"
                      checked={Boolean(newQuickLink.openInNewTab)}
                      onChange={(e) =>
                        setNewQuickLink((prev) => ({ ...prev, openInNewTab: e.target.checked }))
                      }
                    />
                    تبويب جديد
                  </label>
                  <button
                    className="rounded bg-green-600 px-3 py-1 text-sm font-semibold text-white hover:bg-green-700"
                    onClick={addQuickLink}
                  >
                    إضافة
                  </button>
                </div>
              </div>
              <button
                onClick={() =>
                  void saveContentPatch(
                    {
                      heroTitle: content.heroTitle,
                      heroHighlight: content.heroHighlight,
                      heroDescription: content.heroDescription,
                      heroImageUrl: content.heroImageUrl,
                      heroCardImageUrl: content.heroCardImageUrl,
                      heroPrimaryCtaText: content.heroPrimaryCtaText,
                      heroSecondaryCtaText: content.heroSecondaryCtaText,
                    },
                    'تم حفظ صفحة الهيرو.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                حفظ صفحة الهيرو
              </button>
            </div>
          ) : null}

          {content && activeSection === 'about' ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">صفحة من نحن</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="عنوان الصفحة"
                  value={content.aboutTitle}
                  onChange={(e) => setContentField('aboutTitle', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="عنوان القصة"
                  value={content.aboutStoryTitle}
                  onChange={(e) => setContentField('aboutStoryTitle', e.target.value)}
                />
                <textarea
                  className="rounded border border-gray-300 px-3 py-2 text-sm md:col-span-2"
                  rows={4}
                  placeholder="الوصف المختصر"
                  value={content.aboutSubtitle}
                  onChange={(e) => setContentField('aboutSubtitle', e.target.value)}
                />
                <textarea
                  className="rounded border border-gray-300 px-3 py-2 text-sm md:col-span-2"
                  rows={6}
                  placeholder="نص القصة"
                  value={content.aboutStoryBody}
                  onChange={(e) => setContentField('aboutStoryBody', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="نص زر الدعوة"
                  value={content.aboutCtaText}
                  onChange={(e) => setContentField('aboutCtaText', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="رابط الصورة"
                  value={content.aboutHeroImageUrl}
                  onChange={(e) => setContentField('aboutHeroImageUrl', e.target.value)}
                />
                <input
                  type="file"
                  accept="image/*"
                  className="rounded border border-gray-300 px-3 py-2 text-xs md:col-span-2"
                  onChange={(e) => void uploadIntoContent(e, 'aboutHeroImageUrl')}
                />
              </div>
              <button
                onClick={() =>
                  void saveContentPatch(
                    {
                      aboutTitle: content.aboutTitle,
                      aboutSubtitle: content.aboutSubtitle,
                      aboutStoryTitle: content.aboutStoryTitle,
                      aboutStoryBody: content.aboutStoryBody,
                      aboutCtaText: content.aboutCtaText,
                      aboutHeroImageUrl: content.aboutHeroImageUrl,
                    },
                    'تم حفظ صفحة من نحن.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                حفظ صفحة من نحن
              </button>
            </div>
          ) : null}

          {content && activeSection === 'social' ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">صفحة السوشيال</h2>
              <div className="space-y-3">
                {content.socialLinks.map((link, index) => (
                  <div key={`${link.name}-${index}`} className="rounded-lg border border-gray-200 p-3">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-6">
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        placeholder="الاسم"
                        value={link.name}
                        onChange={(e) => updateSocialLink(index, { name: e.target.value })}
                      />
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-2"
                        placeholder="الرابط"
                        value={link.href}
                        onChange={(e) => updateSocialLink(index, { href: e.target.value })}
                      />
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        placeholder="icon key"
                        value={link.iconKey ?? ''}
                        onChange={(e) => updateSocialLink(index, { iconKey: e.target.value })}
                      />
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        placeholder="رابط اللوجو"
                        value={link.imageUrl ?? ''}
                        onChange={(e) => updateSocialLink(index, { imageUrl: e.target.value })}
                      />
                      <label className="inline-flex items-center gap-2 rounded border border-gray-300 px-2 py-1 text-xs text-gray-700">
                        <input
                          type="checkbox"
                          checked={Boolean(link.openInNewTab)}
                          onChange={(e) => updateSocialLink(index, { openInNewTab: e.target.checked })}
                        />
                        تبويب جديد
                      </label>
                      <div className="md:col-span-6 flex items-center gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          className="rounded border border-gray-300 px-2 py-1 text-xs"
                          onChange={(e) =>
                            void (async () => {
                              const url = await uploadImage(e);
                              if (!url) return;
                              updateSocialLink(index, { imageUrl: url });
                            })()
                          }
                        />
                        <button
                          className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          onClick={() => removeSocialLink(index)}
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-dashed border-gray-300 p-3">
                <p className="mb-3 text-sm font-semibold text-gray-900">إضافة وسيلة تواصل</p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-6">
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="الاسم"
                    value={newSocialLink.name}
                    onChange={(e) => setNewSocialLink((prev) => ({ ...prev, name: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-2"
                    placeholder="الرابط"
                    value={newSocialLink.href}
                    onChange={(e) => setNewSocialLink((prev) => ({ ...prev, href: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="icon key"
                    value={newSocialLink.iconKey ?? ''}
                    onChange={(e) => setNewSocialLink((prev) => ({ ...prev, iconKey: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="رابط اللوجو"
                    value={newSocialLink.imageUrl ?? ''}
                    onChange={(e) => setNewSocialLink((prev) => ({ ...prev, imageUrl: e.target.value }))}
                  />
                  <label className="inline-flex items-center gap-2 rounded border border-gray-300 px-2 py-1 text-xs text-gray-700">
                    <input
                      type="checkbox"
                      checked={Boolean(newSocialLink.openInNewTab)}
                      onChange={(e) =>
                        setNewSocialLink((prev) => ({ ...prev, openInNewTab: e.target.checked }))
                      }
                    />
                    تبويب جديد
                  </label>
                  <div className="md:col-span-6 flex items-center gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      className="rounded border border-gray-300 px-2 py-1 text-xs"
                      onChange={(e) =>
                        void (async () => {
                          const url = await uploadImage(e);
                          if (!url) return;
                          setNewSocialLink((prev) => ({ ...prev, imageUrl: url }));
                        })()
                      }
                    />
                    <button
                      className="rounded bg-green-600 px-3 py-1 text-sm font-semibold text-white hover:bg-green-700"
                      onClick={addSocialLink}
                    >
                      إضافة
                    </button>
                  </div>
                </div>
              </div>
              <button
                onClick={() =>
                  void saveContentPatch(
                    {
                      socialLinks: content.socialLinks,
                    },
                    'تم حفظ روابط السوشيال.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                حفظ السوشيال
              </button>
            </div>
          ) : null}

          {content && activeSection === 'footer' ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">صفحة الفوتر</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="اسم العلامة"
                  value={content.footerBrandName}
                  onChange={(e) => setContentField('footerBrandName', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="الإيميل"
                  value={content.footerEmail}
                  onChange={(e) => setContentField('footerEmail', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="الهاتف"
                  value={content.footerPhone}
                  onChange={(e) => setContentField('footerPhone', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="العنوان"
                  value={content.footerAddress}
                  onChange={(e) => setContentField('footerAddress', e.target.value)}
                />
                <textarea
                  className="rounded border border-gray-300 px-3 py-2 text-sm md:col-span-2"
                  rows={4}
                  placeholder="وصف الفوتر"
                  value={content.footerDescription}
                  onChange={(e) => setContentField('footerDescription', e.target.value)}
                />
              </div>
              <div className="rounded-lg border border-gray-200 p-3 space-y-3">
                <h3 className="text-sm font-semibold text-gray-900">الروابط السريعة</h3>
                {(content.footerQuickLinks ?? []).map((link, index) => (
                  <div key={`${link.label}-${index}`} className="grid grid-cols-1 gap-2 md:grid-cols-5">
                    <input
                      className="rounded border border-gray-300 px-2 py-1 text-sm"
                      placeholder="النص"
                      value={link.label}
                      onChange={(e) => updateQuickLink(index, { label: e.target.value })}
                    />
                    <input
                      className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-2"
                      placeholder="الرابط"
                      value={link.href}
                      onChange={(e) => updateQuickLink(index, { href: e.target.value })}
                    />
                    <label className="inline-flex items-center gap-2 rounded border border-gray-300 px-2 py-1 text-xs text-gray-700">
                      <input
                        type="checkbox"
                        checked={Boolean(link.openInNewTab)}
                        onChange={(e) => updateQuickLink(index, { openInNewTab: e.target.checked })}
                      />
                      تبويب جديد
                    </label>
                    <button
                      className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                      onClick={() => removeQuickLink(index)}
                    >
                      حذف
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="النص"
                    value={newQuickLink.label}
                    onChange={(e) => setNewQuickLink((prev) => ({ ...prev, label: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-2"
                    placeholder="الرابط"
                    value={newQuickLink.href}
                    onChange={(e) => setNewQuickLink((prev) => ({ ...prev, href: e.target.value }))}
                  />
                  <label className="inline-flex items-center gap-2 rounded border border-gray-300 px-2 py-1 text-xs text-gray-700">
                    <input
                      type="checkbox"
                      checked={Boolean(newQuickLink.openInNewTab)}
                      onChange={(e) =>
                        setNewQuickLink((prev) => ({ ...prev, openInNewTab: e.target.checked }))
                      }
                    />
                    تبويب جديد
                  </label>
                  <button
                    className="rounded bg-green-600 px-3 py-1 text-sm font-semibold text-white hover:bg-green-700"
                    onClick={addQuickLink}
                  >
                    إضافة
                  </button>
                </div>
              </div>
              <button
                onClick={() =>
                  void saveContentPatch(
                    {
                      footerBrandName: content.footerBrandName,
                      footerDescription: content.footerDescription,
                      footerAddress: content.footerAddress,
                      footerEmail: content.footerEmail,
                      footerPhone: content.footerPhone,
                      footerQuickLinks: content.footerQuickLinks,
                    },
                    'تم حفظ الفوتر.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                حفظ الفوتر
              </button>
            </div>
          ) : null}

          {content && activeSection === 'features' ? (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900">كل ما تحتاجه في منصة واحدة</h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="العنوان"
                  value={content.featuresTitle}
                  onChange={(e) => setContentField('featuresTitle', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="النص المميز"
                  value={content.featuresHighlight}
                  onChange={(e) => setContentField('featuresHighlight', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="الوصف"
                  value={content.featuresSubtitle}
                  onChange={(e) => setContentField('featuresSubtitle', e.target.value)}
                />
              </div>
              <button
                onClick={() =>
                  void saveContentPatch(
                    {
                      featuresTitle: content.featuresTitle,
                      featuresHighlight: content.featuresHighlight,
                      featuresSubtitle: content.featuresSubtitle,
                    },
                    'تم حفظ عنوان قسم كل ما تحتاجه.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                حفظ عنوان القسم
              </button>

              <div className="space-y-3">
                {bundle?.features.map((feature) => (
                  <div key={feature.id} className="rounded-lg border border-gray-200 p-3">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={feature.subtitle}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  features: prev.features.map((item) =>
                                    item.id === feature.id
                                      ? { ...item, subtitle: e.target.value }
                                      : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={feature.title}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  features: prev.features.map((item) =>
                                    item.id === feature.id
                                      ? { ...item, title: e.target.value }
                                      : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={feature.imageUrl}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  features: prev.features.map((item) =>
                                    item.id === feature.id
                                      ? { ...item, imageUrl: e.target.value }
                                      : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                      <select
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={feature.iconKey}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  features: prev.features.map((item) =>
                                    item.id === feature.id
                                      ? { ...item, iconKey: e.target.value as SiteFeature['iconKey'] }
                                      : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      >
                        <option value="Map">Map</option>
                        <option value="Search">Search</option>
                        <option value="Tag">Tag</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          className="rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                          onClick={() => void updateFeature(feature.id, feature)}
                        >
                          حفظ
                        </button>
                        <button
                          className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          onClick={() => void deleteFeature(feature.id)}
                        >
                          حذف
                        </button>
                      </div>
                      <textarea
                        className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-5"
                        rows={3}
                        value={feature.description}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  features: prev.features.map((item) =>
                                    item.id === feature.id
                                      ? { ...item, description: e.target.value }
                                      : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-dashed border-gray-300 p-3">
                <p className="mb-3 text-sm font-semibold text-gray-900">إضافة عنصر جديد</p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="العنوان الصغير"
                    value={newFeature.subtitle}
                    onChange={(e) => setNewFeature((prev) => ({ ...prev, subtitle: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="العنوان"
                    value={newFeature.title}
                    onChange={(e) => setNewFeature((prev) => ({ ...prev, title: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="رابط الصورة"
                    value={newFeature.imageUrl}
                    onChange={(e) => setNewFeature((prev) => ({ ...prev, imageUrl: e.target.value }))}
                  />
                  <input
                    type="file"
                    accept="image/*"
                    className="rounded border border-gray-300 px-2 py-1 text-xs"
                    onChange={(e) =>
                      void (async () => {
                        const url = await uploadImage(e);
                        if (!url) return;
                        setNewFeature((prev) => ({ ...prev, imageUrl: url }));
                      })()
                    }
                  />
                  <select
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    value={newFeature.iconKey}
                    onChange={(e) =>
                      setNewFeature((prev) => ({ ...prev, iconKey: e.target.value as SiteFeature['iconKey'] }))
                    }
                  >
                    <option value="Map">Map</option>
                    <option value="Search">Search</option>
                    <option value="Tag">Tag</option>
                  </select>
                  <textarea
                    className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-5"
                    rows={3}
                    placeholder="الوصف"
                    value={newFeature.description}
                    onChange={(e) => setNewFeature((prev) => ({ ...prev, description: e.target.value }))}
                  />
                  <button
                    className="rounded bg-green-600 px-3 py-1 text-sm font-semibold text-white hover:bg-green-700"
                    onClick={() => void createFeature()}
                  >
                    إضافة عنصر
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {content && activeSection === 'partners' ? (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900">شركاؤنا المميزون</h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="عنوان القسم"
                  value={content.partnersTitle}
                  onChange={(e) => setContentField('partnersTitle', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="الوصف"
                  value={content.partnersSubtitle}
                  onChange={(e) => setContentField('partnersSubtitle', e.target.value)}
                />
              </div>
              <button
                onClick={() =>
                  void saveContentPatch(
                    {
                      partnersTitle: content.partnersTitle,
                      partnersSubtitle: content.partnersSubtitle,
                    },
                    'تم حفظ عنوان قسم الشركاء.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                حفظ عنوان القسم
              </button>

              <div className="space-y-3">
                {bundle?.partners.map((partner) => (
                  <div key={partner.id} className="rounded-lg border border-gray-200 p-3">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={partner.name}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  partners: prev.partners.map((item) =>
                                    item.id === partner.id ? { ...item, name: e.target.value } : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={partner.imageUrl}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  partners: prev.partners.map((item) =>
                                    item.id === partner.id ? { ...item, imageUrl: e.target.value } : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                      <input
                        type="file"
                        accept="image/*"
                        className="rounded border border-gray-300 px-2 py-1 text-xs"
                        onChange={(e) =>
                          void (async () => {
                            const url = await uploadImage(e);
                            if (!url) return;
                            setBundle((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    partners: prev.partners.map((item) =>
                                      item.id === partner.id ? { ...item, imageUrl: url } : item,
                                    ),
                                  }
                                : prev,
                            );
                          })()
                        }
                      />
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={partner.offerText}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  partners: prev.partners.map((item) =>
                                    item.id === partner.id ? { ...item, offerText: e.target.value } : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                      <div className="flex gap-2">
                        <button
                          className="rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                          onClick={() => void updatePartner(partner.id, partner)}
                        >
                          حفظ
                        </button>
                        <button
                          className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          onClick={() => void deletePartner(partner.id)}
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-dashed border-gray-300 p-3">
                <p className="mb-3 text-sm font-semibold text-gray-900">إضافة شريك جديد</p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="اسم الشريك"
                    value={newPartner.name}
                    onChange={(e) => setNewPartner((prev) => ({ ...prev, name: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="رابط الصورة"
                    value={newPartner.imageUrl}
                    onChange={(e) => setNewPartner((prev) => ({ ...prev, imageUrl: e.target.value }))}
                  />
                  <input
                    type="file"
                    accept="image/*"
                    className="rounded border border-gray-300 px-2 py-1 text-xs"
                    onChange={(e) =>
                      void (async () => {
                        const url = await uploadImage(e);
                        if (!url) return;
                        setNewPartner((prev) => ({ ...prev, imageUrl: url }));
                      })()
                    }
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="نص العرض"
                    value={newPartner.offerText}
                    onChange={(e) => setNewPartner((prev) => ({ ...prev, offerText: e.target.value }))}
                  />
                  <button
                    className="rounded bg-green-600 px-3 py-1 text-sm font-semibold text-white hover:bg-green-700"
                    onClick={() => void createPartner()}
                  >
                    إضافة شريك
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {content && activeSection === 'how' ? (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900">كيف تعمل المنصة</h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="عنوان القسم"
                  value={content.howItWorksTitle}
                  onChange={(e) => setContentField('howItWorksTitle', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="الوصف"
                  value={content.howItWorksSubtitle}
                  onChange={(e) => setContentField('howItWorksSubtitle', e.target.value)}
                />
                <input
                  className="rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="نص الزر"
                  value={content.howItWorksCtaText}
                  onChange={(e) => setContentField('howItWorksCtaText', e.target.value)}
                />
              </div>
              <button
                onClick={() =>
                  void saveContentPatch(
                    {
                      howItWorksTitle: content.howItWorksTitle,
                      howItWorksSubtitle: content.howItWorksSubtitle,
                      howItWorksCtaText: content.howItWorksCtaText,
                    },
                    'تم حفظ عنوان قسم كيف تعمل المنصة.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Save className="h-4 w-4" />
                حفظ عنوان القسم
              </button>

              <div className="space-y-3">
                {bundle?.howItWorksSteps.map((step) => (
                  <div key={step.id} className="rounded-lg border border-gray-200 p-3">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={step.title}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  howItWorksSteps: prev.howItWorksSteps.map((item) =>
                                    item.id === step.id ? { ...item, title: e.target.value } : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                      <input
                        className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-2"
                        value={step.description}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  howItWorksSteps: prev.howItWorksSteps.map((item) =>
                                    item.id === step.id ? { ...item, description: e.target.value } : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      />
                      <select
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                        value={step.iconKey}
                        onChange={(e) =>
                          setBundle((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  howItWorksSteps: prev.howItWorksSteps.map((item) =>
                                    item.id === step.id
                                      ? { ...item, iconKey: e.target.value as SiteHowItWorksStep['iconKey'] }
                                      : item,
                                  ),
                                }
                              : prev,
                          )
                        }
                      >
                        <option value="Search">Search</option>
                        <option value="MapPin">MapPin</option>
                        <option value="Gift">Gift</option>
                        <option value="Smile">Smile</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          className="rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                          onClick={() => void updateStep(step.id, step)}
                        >
                          حفظ
                        </button>
                        <button
                          className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          onClick={() => void deleteStep(step.id)}
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-dashed border-gray-300 p-3">
                <p className="mb-3 text-sm font-semibold text-gray-900">إضافة خطوة جديدة</p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    placeholder="عنوان الخطوة"
                    value={newStep.title}
                    onChange={(e) => setNewStep((prev) => ({ ...prev, title: e.target.value }))}
                  />
                  <input
                    className="rounded border border-gray-300 px-2 py-1 text-sm md:col-span-2"
                    placeholder="الوصف"
                    value={newStep.description}
                    onChange={(e) => setNewStep((prev) => ({ ...prev, description: e.target.value }))}
                  />
                  <select
                    className="rounded border border-gray-300 px-2 py-1 text-sm"
                    value={newStep.iconKey}
                    onChange={(e) =>
                      setNewStep((prev) => ({ ...prev, iconKey: e.target.value as SiteHowItWorksStep['iconKey'] }))
                    }
                  >
                    <option value="Search">Search</option>
                    <option value="MapPin">MapPin</option>
                    <option value="Gift">Gift</option>
                    <option value="Smile">Smile</option>
                  </select>
                  <button
                    className="rounded bg-green-600 px-3 py-1 text-sm font-semibold text-white hover:bg-green-700"
                    onClick={() => void createStep()}
                  >
                    إضافة خطوة
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
