import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, CakeSlice, Coffee, Star } from "lucide-react";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import type { Branch } from "../types";

interface HeroSectionProps {
  branches: Branch[];
  activeBranchSlug: string;
}

interface BranchHeroContent {
  ratingLabel: string;
  eyebrow: string;
  lead: string;
  photoUrl: string;
  photoAlt: string;
  photoCaption: string;
  chalkLabel: string;
  miniPhotoUrl: string;
  miniTitle: string;
  miniSub: string;
  facts: { value: string; label: string }[];
}

const BRANCH_HERO_MAP: Record<string, BranchHeroContent> = {
  pushkina: {
    ratingLabel: "4.9 на Пушкина · Яндекс.Карты",
    eyebrow: "ул. Пушкина, 68 · мастерская сладостей",
    lead: "Флагманская кондитерская в тёплом кирпиче: живая витрина пирожных и тартов, честный кофе с 08:00 и выдача заказных тортов по всему КМВ. Без пафоса и приторности.",
    photoUrl: "/media/seed/hero_bakery.jpg",
    photoAlt: "Интерьер кондитерской АриЯ на Пушкина, 68: витрина с десертами, кирпичная стена и эспрессо-бар",
    photoCaption: "Интерьер · Пушкина, 68 (демо-визуал)",
    chalkLabel: "Павлова · 220 ₽",
    miniPhotoUrl: "/media/seed/coffee_donuts.jpg",
    miniTitle: "Витрина и кофе",
    miniSub: "Пушкина, 68 · с 08:00",
    facts: [
      { value: "Витрина", label: "свежие десерты каждый день" },
      { value: "с 08:00", label: "зерновой кофе навынос" },
      { value: "по КМВ", label: "торты на заказ и доставка" },
    ],
  },
  kalinina: {
    ratingLabel: "4.2 на Калинина · Яндекс.Карты",
    eyebrow: "ул. Калинина, 105/1 · кафе и кухня",
    lead: "Тот же тёплый кирпич, зелёный диван и десерты, но ещё и полноценная кухня: горячая шакшука и блины с утра, Том-Ям, пицца, паста, WOK и уютный зал до 20 мест.",
    photoUrl: "/media/seed/branch_kalinina.jpg",
    photoAlt: "Интерьер кафе АриЯ на Калинина, 105/1: кирпичные стены, зелёный диван и картины",
    photoCaption: "Интерьер · Калинина, 105/1 (демо-визуал)",
    chalkLabel: "Шакшука · 390 ₽",
    miniPhotoUrl: "/media/seed/shakshuka.jpg",
    miniTitle: "Завтраки и кухня",
    miniSub: "Калинина, 105/1 · до 20 мест",
    facts: [
      { value: "Кухня", label: "завтраки, Том-Ям, WOK, пицца" },
      { value: "до 20 мест", label: "уютно зайти с ноутбуком" },
      { value: "с 08:00", label: "кофе, выпечка и десерты" },
    ],
  },
};

/**
 * Первый экран: компактно помещается в ноутбучный экран без обрезки снизу
 * и синхронно меняет фото интерьера и описание при переключении Пушкина ↔ Калинина.
 */
export function HeroSection({ branches, activeBranchSlug }: HeroSectionProps) {
  const activeBranch = branches.find((b) => b.slug === activeBranchSlug);
  const content = BRANCH_HERO_MAP[activeBranchSlug] ?? BRANCH_HERO_MAP.pushkina;

  // Если в Django загружена реальная фотка точки, приоритет за ней
  const resolvedPhotoUrl =
    activeBranchSlug === "kalinina"
      ? activeBranch?.image_url || content.photoUrl
      : content.photoUrl;

  return (
    <section id="top" className="hero-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-meta-row">
            <span className="eyebrow">{content.eyebrow}</span>
            <span className="hero-rating-chip">
              <Star size={13} fill="currentColor" />
              {content.ratingLabel}
            </span>
          </div>

          <h1 className="hero-title">
            Живые десерты, <em>честный кофе</em> и торты, за которые не стыдно
          </h1>

          <AnimatePresence mode="wait">
            <motion.p
              key={`lead-${activeBranchSlug}`}
              className="hero-lead"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {content.lead}
            </motion.p>
          </AnimatePresence>

          <div className="hero-cta-row">
            <a href="#gallery" className="btn btn-primary">
              <CakeSlice size={18} />
              Смотреть торты
            </a>
            <a href="#menu" className="btn btn-ghost">
              <Coffee size={18} />
              Меню по точкам
              <ArrowDownRight size={16} />
            </a>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`facts-${activeBranchSlug}`}
              className="hero-facts"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {content.facts.map((fact) => (
                <div key={fact.label}>
                  <strong>{fact.value}</strong>
                  <span>{fact.label}</span>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="hero-visual">
          <div className="hero-main-frame">
            <AnimatePresence mode="wait">
              <motion.img
                key={`img-${activeBranchSlug}`}
                src={resolvedPhotoUrl}
                alt={content.photoAlt}
                className="hero-photo"
                initial={{ opacity: 0.35, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35, scale: 0.99 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              />
            </AnimatePresence>
            <div className="hero-frame-caption">
              <span className="hero-demo-note">{content.photoCaption}</span>
            </div>
          </div>

          <motion.div
            key={`chalk-${activeBranchSlug}`}
            className="hero-chalk-top"
            initial={{ opacity: 0, scale: 0.88, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 2.5 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <ChalkTag variant="tilt-right" compact>
              {content.chalkLabel}
            </ChalkTag>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`mini-${activeBranchSlug}`}
              className="hero-floating-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.28 }}
            >
              <img
                src={content.miniPhotoUrl}
                alt={content.miniTitle}
                className="hero-mini-photo"
              />
              <div className="hero-mini-meta">
                <span className="hero-mini-title">{content.miniTitle}</span>
                <span className="hero-mini-sub">{content.miniSub}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
