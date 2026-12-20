import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { AlertTriangle, Coffee } from "lucide-react";
import { MarqueeTicker } from "../shared/components/MarqueeTicker";
import { Footer } from "../shared/components/Footer";
import { SitePreloader } from "../shared/components/SitePreloader";
import { branchApiService } from "../modules/branches/BranchApiService";
import { BranchesSection } from "../modules/branches/components/BranchesSection";
import { Header } from "../modules/branches/components/Header";
import { HeroSection } from "../modules/branches/components/HeroSection";
import type { Branch } from "../modules/branches/types";
import { menuApiService } from "../modules/menu/MenuApiService";
import { MenuSection } from "../modules/menu/components/MenuSection";
import type { MenuCategory, MenuItem } from "../modules/menu/types";
import { bakeryApiService } from "../modules/gallery/BakeryApiService";
import { GallerySection } from "../modules/gallery/components/GallerySection";
import { cakeDraftStore } from "../modules/cake-builder/domain/CakeDraftStore";
import type {
  BuilderConfig,
  CakeDraft,
  CakePortfolioItem,
} from "../modules/cake-builder/types";
import { reviewApiService } from "../modules/reviews/ReviewApiService";
import { ReviewsSection } from "../modules/reviews/components/ReviewsSection";
import type { ReviewItem } from "../modules/reviews/types";

/**
 * Корневой компонент приложения: связывает активный филиал, живое меню,
 * галерею работ и 2.5D-конструктор тортов.
 */
export function App() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [activeBranchSlug, setActiveBranchSlug] = useState<string>("pushkina");
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [portfolio, setPortfolio] = useState<CakePortfolioItem[]>([]);
  const [builderConfig, setBuilderConfig] = useState<BuilderConfig | null>(null);
  const [draft, setDraft] = useState<CakeDraft | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [fontsReady, setFontsReady] = useState(false);
  const [minDelayDone, setMinDelayDone] = useState(false);
  const [isMenuLoading, setIsMenuLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Ждём явную загрузку локальных кириллических шрифтов (без скачков FOUT)
  useEffect(() => {
    let active = true;
    const minTimer = window.setTimeout(() => {
      if (active) setMinDelayDone(true);
    }, 260);
    const safetyTimer = window.setTimeout(() => {
      if (active) setFontsReady(true);
    }, 1500);

    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('700 48px "Cormorant Garamond"', "АриЯ"),
        document.fonts.load('600 32px "Cormorant Garamond"', "Живые десерты"),
        document.fonts.load('600 16px "Manrope"', "Пушкина Калинина"),
        document.fonts.load('700 20px "Caveat"', "250 ₽"),
        document.fonts.ready,
      ]).then(() => {
        if (active) setFontsReady(true);
      });
    } else {
      setFontsReady(true);
    }

    return () => {
      active = false;
      window.clearTimeout(minTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  const showPreloader = isInitialLoading || !fontsReady || !minDelayDone;

  // Первичная загрузка общих данных из Django API
  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      try {
        const [branchList, portfolioList, configData, reviewList] = await Promise.all([
          branchApiService.getBranches(),
          bakeryApiService.getPortfolio(),
          bakeryApiService.getBuilderConfig(),
          reviewApiService.getReviews(),
        ]);
        if (cancelled) return;
        const firstSlug = branchList[0]?.slug ?? "pushkina";
        setBranches(branchList);
        setActiveBranchSlug(firstSlug);
        setPortfolio(portfolioList);
        setBuilderConfig(configData);
        setDraft(cakeDraftStore.createInitialDraft(configData, firstSlug));
        setReviews(reviewList);
      } catch {
        if (!cancelled) {
          setLoadError("Не удалось подключиться к локальному Django API на порту 8000.");
        }
      } finally {
        if (!cancelled) setIsInitialLoading(false);
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  // Перезагрузка меню при переключении точки
  useEffect(() => {
    if (!activeBranchSlug) return;
    let cancelled = false;
    async function fetchMenu() {
      setIsMenuLoading(true);
      try {
        const catalog = await menuApiService.getCatalog(activeBranchSlug);
        if (cancelled) return;
        setCategories(catalog.categories);
        setMenuItems(catalog.items);
      } catch {
        // Ошибка первичной загрузки уже обработана выше
      } finally {
        if (!cancelled) setIsMenuLoading(false);
      }
    }
    fetchMenu();
    return () => {
      cancelled = true;
    };
  }, [activeBranchSlug]);

  // Автосохранение черновика торта в localStorage
  const handleUpdateDraft = useCallback((updater: (prev: CakeDraft) => CakeDraft) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      cakeDraftStore.save(next);
      return next;
    });
  }, []);

  const handleChooseBranchAndScroll = useCallback((slug: string) => {
    setActiveBranchSlug(slug);
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleOrderCreated = useCallback(() => {
    handleUpdateDraft((prev) => cakeDraftStore.resetContactFields(prev));
  }, [handleUpdateDraft]);

  return (
    <MotionConfig reducedMotion="user">
      <SitePreloader visible={showPreloader} ready={fontsReady} />
      <div className="app-shell">
        <Header
          branches={branches}
          activeBranchSlug={activeBranchSlug}
          onSelectBranch={setActiveBranchSlug}
        />

        <main>
          <HeroSection
            branches={branches}
            activeBranchSlug={activeBranchSlug}
          />
          <MarqueeTicker />

          {loadError ? (
            <section className="section-band">
              <div className="container">
                <div className="empty-state-box">
                  <AlertTriangle size={28} />
                  <p>{loadError}</p>
                </div>
              </div>
            </section>
          ) : isInitialLoading ? (
            <section className="section-band">
              <div className="container">
                <div className="empty-state-box">
                  <Coffee size={28} className="spin-soft" />
                  <p>Прогреваем эспрессо-машину и грузим витрину...</p>
                </div>
              </div>
            </section>
          ) : (
            <>
              <BranchesSection
                branches={branches}
                activeBranchSlug={activeBranchSlug}
                onChooseBranchForMenu={handleChooseBranchAndScroll}
              />

              <MenuSection
                branches={branches}
                activeBranchSlug={activeBranchSlug}
                onSelectBranch={setActiveBranchSlug}
                categories={categories}
                items={menuItems}
                isLoading={isMenuLoading}
              />

              <GallerySection
                items={portfolio}
                config={builderConfig}
                branches={branches}
                draft={draft}
                onUpdateDraft={handleUpdateDraft}
                onOrderCreated={handleOrderCreated}
              />

              <ReviewsSection reviews={reviews} />
            </>
          )}
        </main>

        <Footer branches={branches} />
      </div>
    </MotionConfig>
  );
}
