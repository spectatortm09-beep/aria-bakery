import { AnimatePresence, motion } from "framer-motion";

interface SitePreloaderProps {
  visible: boolean;
  ready: boolean;
}

/**
 * Короткая заставка на старте: показывает логотип строго после готовности
 * локальных шрифтов, чтобы не было подмены шрифта прямо на глазах.
 */
export function SitePreloader({ visible, ready }: SitePreloaderProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="site-preloader"
          role="status"
          aria-live="polite"
          aria-label="Загрузка сайта АриЯ"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="preloader-inner"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 8 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
          >
            <span className="preloader-wordmark">АриЯ</span>
            <span className="preloader-sub">мастерская сладостей и кафе</span>
            <div className="preloader-bar" aria-hidden="true">
              <span className="preloader-bar-fill" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
