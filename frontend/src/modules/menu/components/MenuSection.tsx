import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, MapPin, Search, Sparkles, UtensilsCrossed } from "lucide-react";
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
 * Интерактивное меню с живым переключением точки, категорий, поиска и меловыми ценниками.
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

  // Визуальный акцент: до 3 хитов с фотографиями вверху меню
  const featuredPhotos = useMemo(
    () =>
      items
        .filter((item) => item.is_featured && item.image_url)
        .filter((item, idx, arr) => arr.findIndex((other) => other.image_url === item.image_url) === idx)
        .slice(0, 3),
    [items],
  );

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
              {activeBranch?.tagline ?? "Переключи точку, чтобы увидеть актуальный состав витрины и кухни."}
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

        {/* Подборка ключевых хитов с фото для выбранной точки */}
        <AnimatePresence mode="wait">
          {!isLoading && featuredPhotos.length > 0 && (
            <motion.div
              key={activeBranchSlug}
              className="menu-spotlight-grid"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {featuredPhotos.map((item) => (
                <div key={item.id} className="spotlight-card">
                  <img src={item.image_url!} alt={item.name} className="spotlight-img" />
                  <div className="spotlight-overlay">
                    <span className="spotlight-cat">{item.category_name}</span>
                    <div className="spotlight-bottom">
                      <h3>{item.name}</h3>
                      <ChalkTag compact>{Formatters.price(item.display_price)}</ChalkTag>
                    </div>
                  </div>
                </div>
              ))}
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

        {/* Сетка позиций меню в эстетике крафтового листа + меловые ценники */}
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
                  className={`menu-item-card ${!item.is_available_here ? "is-stopped" : ""}`}
                >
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

                    <div className="menu-price-col">
                      <ChalkTag compact variant={item.is_available_here ? "default" : "muted"}>
                        {item.is_available_here ? Formatters.price(item.display_price) : "Стоп"}
                      </ChalkTag>
                      {item.weight_or_volume && (
                        <span className="menu-weight">{item.weight_or_volume}</span>
                      )}
                    </div>
                  </div>

                  <p className="menu-item-desc">{item.description}</p>

                  <div className="menu-item-foot">
                    <div className="menu-tag-row">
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
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        <p className="menu-footnote">
          В реальной версии бариста и администратор обновляют цены, стоп-листы и наличие
          прямо с телефона через Django-админку.
        </p>
      </div>
    </section>
  );
}
