import { AnimatePresence, motion } from "framer-motion";

interface SitePreloaderProps {
  visible: boolean;
}

/**
 * Короткая заставка на старте: ждёт загрузку веб-шрифтов и первых данных API,
 * чтобы сайт открывался сразу ровно, без скачков вёрстки (FOUT).
 */
export function SitePreloader({ visible }: SitePreloaderProps) {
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
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="preloader-inner"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32 }}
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
