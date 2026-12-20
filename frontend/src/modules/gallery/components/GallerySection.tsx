import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Camera, Sparkles, X } from "lucide-react";
import { Formatters } from "../../../core/Formatters";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import { RevealBlock } from "../../../shared/components/RevealBlock";
import type { CakeFilling, CakePortfolioItem } from "../../cake-builder/types";

interface GallerySectionProps {
  items: CakePortfolioItem[];
  fillings: CakeFilling[];
  onOrderCake: (item: CakePortfolioItem) => void;
}

const OCCASION_FILTERS = [
  { key: "all", label: "Все торты" },
  { key: "birthday", label: "День рождения" },
  { key: "jubilee", label: "Юбилеи" },
  { key: "wedding", label: "Свадьба" },
  { key: "fun", label: "С характером" },
];

/**
 * Каталог тортов с фильтрацией по поводу и честным фото-просмотром:
 * переключение «Целый торт» / «В разрезе» без искусственных 2D-рисунков.
 */
export function GallerySection({ items, fillings, onOrderCake }: GallerySectionProps) {
  const [occasion, setOccasion] = useState("all");
  const [lightboxItem, setLightboxItem] = useState<CakePortfolioItem | null>(null);
  const [lightboxMode, setLightboxMode] = useState<"whole" | "slice">("whole");

  const filtered = useMemo(
    () => (occasion === "all" ? items : items.filter((item) => item.occasion === occasion)),
    [items, occasion],
  );

  const lightboxFilling = useMemo(() => {
    if (!lightboxItem) return undefined;
    return fillings.find((f) => f.slug === lightboxItem.filling_slug);
  }, [lightboxItem, fillings]);

  const openLightbox = (item: CakePortfolioItem) => {
    setLightboxItem(item);
    setLightboxMode("whole");
  };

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
              Выбирай готовый вариант из нашего каталога — открой карточку, чтобы глянуть
              целый торт и разрез. Если нужен особенный дизайн, просто прикрепи фото в заявке
              или напиши в Telegram.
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
                  onClick={() => openLightbox(item)}
                  onKeyDown={(e) => e.key === "Enter" && openLightbox(item)}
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
                    onClick={() => onOrderCake(item)}
                  >
                    <Sparkles size={15} />
                    Заказать такой
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Лайтбокс: только реальные фото — переключение «Целый торт» / «В разрезе» */}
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

              <div className="lightbox-photo-col">
                <div className="lightbox-mode-toggle">
                  <button
                    type="button"
                    className={`photo-mode-btn ${lightboxMode === "whole" ? "is-active" : ""}`}
                    onClick={() => setLightboxMode("whole")}
                  >
                    Целый торт
                  </button>
                  <button
                    type="button"
                    className={`photo-mode-btn ${lightboxMode === "slice" ? "is-active" : ""}`}
                    onClick={() => setLightboxMode("slice")}
                  >
                    В разрезе
                  </button>
                </div>

                {lightboxMode === "whole" ? (
                  lightboxItem.image_url && (
                    <img
                      src={lightboxItem.image_url}
                      alt={lightboxItem.name}
                      className="lightbox-img"
                    />
                  )
                ) : lightboxFilling?.image_url ? (
                  <img
                    src={lightboxFilling.image_url}
                    alt={`Разрез начинки ${lightboxFilling.name}`}
                    className="lightbox-img"
                  />
                ) : (
                  <div className="photo-missing-box">
                    <Camera size={28} />
                    <strong>Фото разреза скоро добавим</strong>
                    <span>
                      Для начинки «{lightboxFilling?.name ?? lightboxItem.filling_name}» пока
                      нет отдельного снимка разреза. Можно уточнить детали у кондитера в Telegram.
                    </span>
                  </div>
                )}
              </div>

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
                    onOrderCake(lightboxItem);
                    setLightboxItem(null);
                  }}
                >
                  <Sparkles size={17} />
                  Перейти к заказу
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
