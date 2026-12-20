import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Sparkles, X } from "lucide-react";
import { Formatters } from "../../../core/Formatters";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import { RevealBlock } from "../../../shared/components/RevealBlock";
import type { CakePortfolioItem } from "../../cake-builder/types";

interface GallerySectionProps {
  items: CakePortfolioItem[];
  onUseAsReference: (item: CakePortfolioItem) => void;
}

const OCCASION_FILTERS = [
  { key: "all", label: "Все работы" },
  { key: "birthday", label: "День рождения" },
  { key: "jubilee", label: "Юбилеи" },
  { key: "wedding", label: "Свадьба" },
  { key: "fun", label: "С характером" },
];

/**
 * Галерея тортов на заказ с фильтрацией по поводу, лайтбоксом и кнопкой «Хочу похожий».
 */
export function GallerySection({ items, onUseAsReference }: GallerySectionProps) {
  const [occasion, setOccasion] = useState("all");
  const [lightboxItem, setLightboxItem] = useState<CakePortfolioItem | null>(null);

  const filtered = useMemo(
    () => (occasion === "all" ? items : items.filter((item) => item.occasion === occasion)),
    [items, occasion],
  );

  return (
    <section id="gallery" className="section-band">
      <div className="container">
        <div className="gallery-header">
          <RevealBlock>
            <span className="eyebrow">Мастерская сладостей · заказы по КМВ</span>
            <h2 className="section-title">
              Торты под <em>любой повод</em> — от бенто до свадьбы
            </h2>
            <p className="section-lead">
              Нажми «Хочу похожий» на любой работе — мы сразу перенесём формат,
              начинку, палитру и декор прямо в конструктор ниже.
            </p>
          </RevealBlock>

          <div className="category-pills">
            {OCCASION_FILTERS.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className={`cat-pill ${occasion === filter.key ? "is-active" : ""}`}
                onClick={() => setOccasion(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="gallery-grid">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <motion.article
                key={item.slug}
                layout
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="gallery-card"
              >
                <div
                  className="gallery-media"
                  role="button"
                  tabIndex={0}
                  onClick={() => setLightboxItem(item)}
                  onKeyDown={(e) => e.key === "Enter" && setLightboxItem(item)}
                >
                  {item.image_url && (
                    <img src={item.image_url} alt={item.name} className="gallery-img" />
                  )}
                  <div className="gallery-price-tag">
                    <ChalkTag compact>~{Formatters.price(item.approximate_price)}</ChalkTag>
                  </div>
                  <span className="gallery-occasion">{item.occasion_label}</span>
                </div>

                <div className="gallery-body">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>

                  <div className="gallery-meta">
                    <span>{Formatters.weight(item.weight_kg)}</span>
                    {item.filling_name && <span>{item.filling_name}</span>}
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm gallery-btn"
                    onClick={() => onUseAsReference(item)}
                  >
                    <Sparkles size={15} />
                    Хочу похожий
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Лайтбокс для крупного просмотра работы */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              className="lightbox-card"
              role="dialog"
              aria-modal="true"
              aria-label={lightboxItem.name}
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Закрыть просмотр"
                onClick={() => setLightboxItem(null)}
              >
                <X size={20} />
              </button>

              {lightboxItem.image_url && (
                <img
                  src={lightboxItem.image_url}
                  alt={lightboxItem.name}
                  className="lightbox-img"
                />
              )}
              <div className="lightbox-info">
                <span className="eyebrow">{lightboxItem.occasion_label}</span>
                <h3>{lightboxItem.name}</h3>
                <p>{lightboxItem.description}</p>
                <div className="lightbox-specs">
                  <div>
                    <small>Вес</small>
                    <strong>{Formatters.weight(lightboxItem.weight_kg)}</strong>
                  </div>
                  <div>
                    <small>Начинка</small>
                    <strong>{lightboxItem.filling_name || "На выбор"}</strong>
                  </div>
                  <div>
                    <small>Ориентир</small>
                    <strong>~{Formatters.price(lightboxItem.approximate_price)}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-brick"
                  onClick={() => {
                    onUseAsReference(lightboxItem);
                    setLightboxItem(null);
                  }}
                >
                  <Sparkles size={17} />
                  Открыть в конструкторе
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
