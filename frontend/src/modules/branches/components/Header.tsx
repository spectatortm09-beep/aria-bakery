import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Menu, X } from "lucide-react";
import type { Branch } from "../types";

interface HeaderProps {
  branches: Branch[];
  activeBranchSlug: string;
  onSelectBranch: (slug: string) => void;
}

const NAV_LINKS = [
  { href: "#branches", label: "Точки" },
  { href: "#menu", label: "Меню" },
  { href: "#gallery", label: "Торты" },
  { href: "#builder", label: "Конструктор" },
  { href: "#reviews", label: "Отзывы" },
];

/**
 * Липкая шапка сайта с живым переключателем филиала и быстрым переходом к конструктору.
 */
export function Header({ branches, activeBranchSlug, onSelectBranch }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container header-inner">
        <a href="#top" className="brand-mark" aria-label="АриЯ — на главную">
          <span className="brand-word">АриЯ</span>
          <span className="brand-sub">мастерская сладостей · георгиевск</span>
        </a>

        <nav className="desktop-nav" aria-label="Основная навигация">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          {branches.length > 0 && (
            <div className="header-branch-toggle" role="tablist" aria-label="Выбор точки">
              {branches.map((branch) => {
                const active = branch.slug === activeBranchSlug;
                return (
                  <button
                    key={branch.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`header-branch-btn ${active ? "is-active" : ""}`}
                    onClick={() => onSelectBranch(branch.slug)}
                  >
                    {active && (
                      <motion.span
                        layoutId="header-branch-pill"
                        className="header-branch-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="header-branch-text">
                      <MapPin size={12} />
                      {branch.slug === "pushkina" ? "Пушкина" : "Калинина"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <a href="#builder" className="btn btn-brick btn-sm header-cta">
            Собрать торт
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Открыть меню навигации"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <motion.div
          className="mobile-drawer"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
        >
          <div className="container mobile-drawer-inner">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="mobile-nav-link"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#builder"
              className="btn btn-brick"
              onClick={() => setMobileOpen(false)}
            >
              Собрать торт на заказ
            </a>
          </div>
        </motion.div>
      )}
    </header>
  );
}
