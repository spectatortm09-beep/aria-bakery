import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Flame, MapPin, Phone, Search, Sparkles, UtensilsCrossed } from "lucide-react";
import { Formatters } from "../../../core/Formatters";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import { RevealBlock } from "../../../shared/components/RevealBlock";
import type { Branch } from "../../branches/types";
import { menuFilterService } from "../MenuFilterService";
import type { MenuCategory, MenuItem } from "../types";

interface MenuSectionProps {
  branches: Branch[];
  activeBranchSlug: string;
  onSelectBranch: (slug: string) => void;
  categories: MenuCategory[];
  items: MenuItem[];
  isLoading: boolean;
}

/**
 * Интерактивное меню с живой сменой фотографий интерьера выбранной точки,
 * фильтрами категорий, поиском и фото-карточками позиций.
 */
export function MenuSection({
  branches,
  activeBranchSlug,
  onSelectBranch,
  categories,
  items,
  isLoading,
}: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyHits, setOnlyHits] = useState(false);

  const activeBranch = branches.find((b) => b.slug === activeBranchSlug);

  // Сбрасываем выбранную категорию, если в новой точке её нет (например, кухня только на Калинина)
  const effectiveCategory =
    activeCategory === "all" || categories.some((c) => c.slug === activeCategory)
      ? activeCategory
      : "all";

  const filteredItems = useMemo(
    () => menuFilterService.filter(items, effectiveCategory, searchQuery, onlyHits),
    [items, effectiveCategory, searchQuery, onlyHits],
  );

  // Снимки интерьера конкретной точки — меняются сразу при переключении Пушкина ↔ Калинина
  const interiorPhotos = useMemo(() => {
    if (!activeBranch) return [];
    const list: { url: string; caption: string }[] = [];
    if (activeBranch.image_url) {
      list.push({
        url: activeBranch.image_url,
        caption:
          activeBranch.format_type === "full_cafe"
            ? "Зал кафе на Калинина, 105/1"
            : "Витрина и стойка на Пушкина, 68",
      });
    }
    if (activeBranch.secondary_image_url) {
      list.push({
        url: activeBranch.secondary_image_url,
        caption:
          activeBranch.format_type === "full_cafe"
            ? "Кухня и завтраки на Калинина"
            : "Кофе-бар и зал на Пушкина",
      });
    }
    return list;
  }, [activeBranch]);

  return (
    <section id="menu" className="section-band section-tinted">
      <div className="container">
        <div className="menu-header-row">
          <RevealBlock>
            <span className="eyebrow">Живое меню и витрина</span>
            <h2 className="section-title">
              Что есть <em>сегодня</em> — без сюрпризов у стойки
            </h2>
            <p className="section-lead">
              {activeBranch?.tagline ?? "Переключи точку, чтобы увидеть интерьер и актуальное меню."}
            </p>
          </RevealBlock>

          {/* Крупный переключатель филиала с плавным общим индикатором */}
          <div className="branch-switcher" role="tablist" aria-label="Точка меню">
            {branches.map((branch) => {
              const active = branch.slug === activeBranchSlug;
              return (
                <button
                  key={branch.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`branch-switch-btn ${active ? "is-active" : ""}`}
                  onClick={() => onSelectBranch(branch.slug)}
                >
                  {active && (
                    <motion.span
                      layoutId="menu-branch-indicator"
                      className="branch-switch-bg"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="branch-switch-label">
                    <MapPin size={15} />
                    <strong>{branch.short_label}</strong>
                    <small>{branch.format_type === "full_cafe" ? "Кафе + кухня" : "Витрина + кофе"}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Визуальная витрина интерьера выбранной точки */}
        <AnimatePresence mode="wait">
          {activeBranch && interiorPhotos.length > 0 && (
            <motion.div
              key={activeBranch.slug}
              className="branch-interior-showcase"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="interior-photos-grid">
                {interiorPhotos.map((photo, idx) => (
                  <div
                    key={photo.url}
                    className={`interior-photo-card ${idx === 0 ? "is-main" : ""}`}
                  >
                    <img src={photo.url} alt={photo.caption} className="interior-photo-img" />
                    <div className="interior-photo-overlay">
                      <span className="interior-caption-pill">{photo.caption}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="interior-meta-strip">
                <div>
                  <strong>{activeBranch.name}</strong>
                  <span>{activeBranch.address}</span>
                </div>
                <div className="interior-meta-right">
                  <span>
                    <Clock size={14} /> {activeBranch.working_hours}
                  </span>
                  <a href={Formatters.phoneHref(activeBranch.phone)}>
                    <Phone size={14} /> {activeBranch.phone}
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Панель фильтров: категории, поиск и хиты */}
        <div className="menu-toolbar">
          <div className="category-pills" role="tablist" aria-label="Категории меню">
            <button
              type="button"
              className={`cat-pill ${effectiveCategory === "all" ? "is-active" : ""}`}
              onClick={() => setActiveCategory("all")}
            >
              Всё сразу ({items.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                className={`cat-pill ${effectiveCategory === cat.slug ? "is-active" : ""}`}
                onClick={() => setActiveCategory(cat.slug)}
              >
                {cat.name}
                {cat.badge_text === "Только Калинина" && (
                  <span className="cat-mini-tag">кухня</span>
                )}
              </button>
            ))}
          </div>

          <div className="menu-search-controls">
            <label className="search-box">
              <Search size={16} />
              <input
                type="search"
                placeholder="Найти Павлову, шакшуку..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>

            <button
              type="button"
              className={`hit-toggle ${onlyHits ? "is-active" : ""}`}
              onClick={() => setOnlyHits((prev) => !prev)}
            >
              <Flame size={15} />
              Хиты
            </button>
          </div>
        </div>

        {/* Карточки позиций меню с фотографиями */}
        {isLoading ? (
          <div className="menu-skeleton-grid">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="menu-skeleton-card" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="empty-state-box">
            <UtensilsCrossed size={28} />
            <p>По этому фильтру ничего не нашлось — попробуй сбросить поиск.</p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setActiveCategory("all");
                setSearchQuery("");
                setOnlyHits(false);
              }}
            >
              Показать всё меню
            </button>
          </div>
        ) : (
          <motion.div layout className="menu-items-grid">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.article
                  key={`${activeBranchSlug}-${item.id}`}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className={`menu-item-card has-photo-layout ${!item.is_available_here ? "is-stopped" : ""}`}
                >
                  {item.image_url && (
                    <div className="menu-card-media">
                      <img src={item.image_url} alt={item.name} className="menu-card-img" />
                      <div className="menu-card-price-float">
                        <ChalkTag compact variant={item.is_available_here ? "default" : "muted"}>
                          {item.is_available_here ? Formatters.price(item.display_price) : "Стоп"}
                        </ChalkTag>
                      </div>
                    </div>
                  )}

                  <div className="menu-card-content">
                    <div className="menu-item-top">
                      <div>
                        <div className="menu-item-badges">
                          <span className="menu-avail-label">{item.availability_label}</span>
                          {item.is_featured && (
                            <span className="menu-hit-badge">
                              <Sparkles size={11} /> хит
                            </span>
                          )}
                        </div>
                        <h3 className="menu-item-title">{item.name}</h3>
                      </div>

                      {!item.image_url && (
                        <div className="menu-price-col">
                          <ChalkTag compact variant={item.is_available_here ? "default" : "muted"}>
                            {item.is_available_here ? Formatters.price(item.display_price) : "Стоп"}
                          </ChalkTag>
                          {item.weight_or_volume && (
                            <span className="menu-weight">{item.weight_or_volume}</span>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="menu-item-desc">{item.description}</p>

                    <div className="menu-item-foot">
                      <div className="menu-tag-row">
                        {item.image_url && item.weight_or_volume && (
                          <span className="paper-tag">{item.weight_or_volume}</span>
                        )}
                        {item.tags.map((tag) => (
                          <span key={tag} className="paper-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                      {item.branch_note && (
                        <span className="menu-branch-note">{item.branch_note}</span>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        <p className="menu-footnote">
          Администратор меняет фото, цены и стоп-листы прямо в Django-админке — без правок кода.
        </p>
      </div>
    </section>
  );
}
