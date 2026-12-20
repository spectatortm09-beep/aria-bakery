import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, CakeSlice, Coffee, Star } from "lucide-react";
import { ChalkTag } from "../../../shared/components/ChalkTag";

/**
 * Первый экран в редакционной подаче: асимметрия, живое фото витрины с параллаксом
 * и меловые ценники вместо шаблонных пастельных градиентов.
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Лёгкий параллакс на скролле без тяжёлых обработчиков и лагов
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const badgeY = useTransform(scrollYProgress, [0, 1], [0, -34]);

  return (
    <section id="top" ref={sectionRef} className="hero-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="hero-meta-row"
          >
            <span className="eyebrow">Георгиевск · 2 точки · заказы по КМВ</span>
            <span className="hero-rating-chip">
              <Star size={14} fill="currentColor" />
              4.9 на Яндекс.Картах
            </span>
          </motion.div>

          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            Живые десерты, <em>честный кофе</em> и торты, за которые не стыдно
          </motion.h1>

          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            Не пафосная «симфония вкуса», а любимое кирпичное место своих:
            свежая витрина и кофе на Пушкина, горячие завтраки и кухня на Калинина
            плюс заказные торты на любой повод по всему КМВ.
          </motion.p>

          <motion.div
            className="hero-cta-row"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <a href="#builder" className="btn btn-primary">
              <CakeSlice size={18} />
              Собрать торт в конструкторе
            </a>
            <a href="#menu" className="btn btn-ghost">
              <Coffee size={18} />
              Меню по точкам
              <ArrowDownRight size={16} />
            </a>
          </motion.div>

          <motion.div
            className="hero-facts"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.35 }}
          >
            <div>
              <strong>2 формата</strong>
              <span>витрина и полное кафе</span>
            </div>
            <div>
              <strong>с 08:00</strong>
              <span>утренний кофе и шакшука</span>
            </div>
            <div>
              <strong>по КМВ</strong>
              <span>торты на заказ и доставка</span>
            </div>
          </motion.div>
        </div>

        <div className="hero-visual">
          <motion.div
            className="hero-main-frame"
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.img
              src="/media/seed/hero_bakery.jpg"
              alt="Витрина кондитерской АриЯ: кирпичная стена, тёплое дерево, десерты и эспрессо-бар"
              style={{ y: imageY }}
              className="hero-photo"
            />
            <div className="hero-frame-caption">
              <span className="hero-demo-note">демо-визуал под стиль зала</span>
            </div>
          </motion.div>

          {/* Плавающая карточка-вставка с кофе и пончиками */}
          <motion.div
            className="hero-floating-card"
            style={{ y: badgeY }}
            initial={{ opacity: 0, x: -24, rotate: -3 }}
            animate={{ opacity: 1, x: 0, rotate: -2 }}
            transition={{ duration: 0.78, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              src="/media/seed/coffee_donuts.jpg"
              alt="Латте и глазированные пончики"
              className="hero-mini-photo"
            />
            <div className="hero-mini-meta">
              <span className="hero-mini-title">Кофе + пончик</span>
              <span className="hero-mini-sub">каждый день на витрине</span>
            </div>
          </motion.div>

          <motion.div
            className="hero-chalk-top"
            initial={{ opacity: 0, scale: 0.8, rotate: 6 }}
            animate={{ opacity: 1, scale: 1, rotate: 3 }}
            transition={{ duration: 0.55, delay: 0.45, type: "spring", stiffness: 260 }}
          >
            <ChalkTag variant="tilt-right">Павлова · 220 ₽</ChalkTag>
          </motion.div>

          <motion.div
            className="hero-chalk-bottom"
            initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            transition={{ duration: 0.55, delay: 0.54, type: "spring", stiffness: 260 }}
          >
            <ChalkTag variant="muted">Заварное · 150 ₽</ChalkTag>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
