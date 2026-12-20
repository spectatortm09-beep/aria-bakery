import { motion } from "framer-motion";
import { ArrowUpRight, Check, Clock, MapPin, Phone, Send, Star, Users } from "lucide-react";
import { Formatters } from "../../../core/Formatters";
import { RevealBlock } from "../../../shared/components/RevealBlock";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import type { Branch } from "../types";

interface BranchesSectionProps {
  branches: Branch[];
  activeBranchSlug: string;
  onChooseBranchForMenu: (slug: string) => void;
}

/**
 * Разделение двух точек сети «АриЯ» — чтобы гости не путали витрину на Пушкина с кухней на Калинина.
 */
export function BranchesSection({
  branches,
  activeBranchSlug,
  onChooseBranchForMenu,
}: BranchesSectionProps) {
  return (
    <section id="branches" className="section-band">
      <div className="container">
        <RevealBlock>
          <span className="eyebrow">Две разные по духу точки</span>
          <h2 className="section-title">
            На Пушкина — за <em>сладким</em>, на Калинина — ещё и <em>поесть</em>
          </h2>
          <p className="section-lead">
            Специально не мешаем всё в одну кучу: у каждой точки своя роль, свой телефон
            и своё меню. Выбирай, куда заскочить сегодня.
          </p>
        </RevealBlock>

        <div className="branches-grid">
          {branches.map((branch, idx) => {
            const isSelected = branch.slug === activeBranchSlug;
            const isCafe = branch.format_type === "full_cafe";
            return (
              <RevealBlock key={branch.slug} delay={idx * 0.12}>
                <motion.article
                  className={`branch-card ${isSelected ? "is-selected" : ""}`}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="branch-media">
                    {branch.image_url && (
                      <img src={branch.image_url} alt={branch.name} className="branch-img" />
                    )}
                    <div className="branch-badge-pos">
                      <ChalkTag variant={isCafe ? "muted" : "default"} compact>
                        {branch.format_label}
                      </ChalkTag>
                    </div>
                    <div className="branch-rating-pill">
                      <Star size={13} fill="currentColor" />
                      {branch.rating}
                    </div>
                  </div>

                  <div className="branch-body">
                    <div className="branch-head">
                      <div>
                        <h3 className="branch-title">{branch.name}</h3>
                        <p className="branch-address">
                          <MapPin size={15} />
                          {branch.address}
                          {branch.landmark ? ` · ${branch.landmark}` : ""}
                        </p>
                      </div>
                      <span className="branch-check">~{branch.average_check} ₽</span>
                    </div>

                    <p className="branch-desc">{branch.description}</p>

                    <ul className="branch-features">
                      {branch.features.map((feat) => (
                        <li key={feat}>
                          <Check size={15} />
                          {feat}
                        </li>
                      ))}
                    </ul>

                    <div className="branch-meta-row">
                      <span>
                        <Clock size={14} />
                        {branch.working_hours}
                      </span>
                      {branch.seats_count > 0 && (
                        <span>
                          <Users size={14} />
                          до {branch.seats_count} мест
                        </span>
                      )}
                    </div>

                    <div className="branch-actions">
                      <button
                        type="button"
                        className={`btn ${isSelected ? "btn-primary" : "btn-brick"} btn-sm`}
                        onClick={() => onChooseBranchForMenu(branch.slug)}
                      >
                        {isSelected ? "Меню этой точки открыто" : "Открыть меню точки"}
                      </button>

                      <a href={Formatters.phoneHref(branch.phone)} className="branch-phone-link">
                        <Phone size={14} />
                        {branch.phone}
                      </a>
                    </div>

                    <div className="branch-external-links">
                      {branch.yandex_maps_url && (
                        <a href={branch.yandex_maps_url} target="_blank" rel="noreferrer">
                          Яндекс.Карты <ArrowUpRight size={13} />
                        </a>
                      )}
                      {branch.twogis_url && (
                        <a href={branch.twogis_url} target="_blank" rel="noreferrer">
                          2ГИС <ArrowUpRight size={13} />
                        </a>
                      )}
                      {branch.telegram_url && (
                        <a href={branch.telegram_url} target="_blank" rel="noreferrer">
                          <Send size={13} /> Telegram
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}
