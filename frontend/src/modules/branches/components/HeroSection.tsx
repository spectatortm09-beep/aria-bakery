import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, CakeSlice, Coffee, Star } from "lucide-react";
import type { Branch } from "../types";

interface HeroSectionProps {
  branches: Branch[];
  activeBranchSlug: string;
}

interface BranchHeroContent {
  ratingLabel: string;
  eyebrow: string;
  lead: string;
  leadMobile: string;
  photoUrl: string;
  photoAlt: string;
  photoCaption: string;
  miniPhotoUrl: string;
  miniTitle: string;
  miniSub: string;
  facts: { value: string; label: string }[];
}

const BRANCH_HERO_MAP: Record<string, BranchHeroContent> = {
  pushkina: {
    ratingLabel: "4.9 · Яндекс.Карты",
    eyebrow: "Пушкина, 68 · кондитерская",
    lead: "Кондитерская с ежедневной витриной свежих десертов, хорошим кофе с 08:00 и выдачей заказных тортов по всему КМВ. Без пафоса и лишней приторности.",
    leadMobile: "Свежая витрина десертов, кофе с 08:00 и торты на заказ по КМВ.",
    photoUrl: "/media/seed/hero_bakery.jpg",
    photoAlt: "Интерьер кондитерской АриЯ на Пушкина, 68: витрина с десертами, кирпичная стена и эспрессо-бар",
    photoCaption: "Интерьер · Пушкина, 68 (демо-визуал)",
    miniPhotoUrl: "/media/seed/coffee_donuts.jpg",
    miniTitle: "Свежий кофе и выпечка",
    miniSub: "печём и варим с самого утра",
    facts: [
      { value: "Кухня", label: "десерты, выпечка, кофе" },
      { value: "08:00–21:00", label: "работаем каждый день" },
      { value: "по КМВ", label: "доставка и самовывоз" },
    ],
  },
  kalinina: {
    ratingLabel: "4.2 · Яндекс.Карты",
    eyebrow: "Калинина, 105/1 · кафе и кухня",
    lead: "Уютное кафе со своей кухней: с утра готовим шакшуку и блины, днём — Том-Ям, пиццу, пасту и WOK. Можно спокойно посидеть с кофе или с ноутбуком.",
    leadMobile: "Завтраки и кухня весь день: шакшука, Том-Ям, паста, пицца и WOK.",
    photoUrl: "/media/seed/branch_kalinina.jpg",
    photoAlt: "Интерьер кафе АриЯ на Калинина, 105/1: кирпичные стены, зелёный диван и картины",
    photoCaption: "Интерьер · Калинина, 105/1 (демо-визуал)",
    miniPhotoUrl: "/media/seed/shakshuka.jpg",
    miniTitle: "Кухня от наших поваров",
    miniSub: "завтраки, обеды и десерты",
    facts: [
      { value: "Кухня", label: "завтраки, Том-Ям, WOK, пицца" },
      { value: "08:00–20:30", label: "работаем каждый день" },
      { value: "по КМВ", label: "доставка и самовывоз" },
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

          <h1 className="hero-title hero-brand-display">
            АРИЯ
            <span className="hero-brand-sub">мастерская сладостей</span>
            <span className="hero-facade-tags">
              {activeBranchSlug === "kalinina"
                ? "КАФЕ · КОФЕЙНЯ · КУХНЯ"
                : "КОНДИТЕРСКАЯ · КОФЕЙНЯ · ПЕКАРНЯ"}
            </span>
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
              <span className="hero-lead-desktop">{content.lead}</span>
              <span className="hero-lead-mobile">{content.leadMobile}</span>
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
              <ArrowDownRight size={16} className="hero-cta-arrow" />
            </a>
          </div>

          <div className="hero-facts">
            {content.facts.map((fact) => (
              <div key={fact.value}>
                <strong>{fact.value}</strong>
                <span>{fact.label}</span>
              </div>
            ))}
          </div>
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
