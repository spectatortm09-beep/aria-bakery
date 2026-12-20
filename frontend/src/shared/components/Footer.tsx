import { ArrowUpRight, MapPin, Phone, Send } from "lucide-react";
import { Formatters } from "../../core/Formatters";
import type { Branch } from "../../modules/branches/types";

interface FooterProps {
  branches: Branch[];
}

/**
 * Подвал в эстетике тёмного кирпично-эспрессо меню-борда.
 */
export function Footer({ branches }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <span className="footer-wordmark">АриЯ</span>
          <p>
            Мастерская сладостей, кофейня и кафе в Георгиевске. Принимаем заказы на торты
            по всему КМВ, варим нормальный кофе и не боимся иронии.
          </p>
          <a
            href="https://t.me/ms_AriyA"
            target="_blank"
            rel="noreferrer"
            className="btn btn-brick btn-sm"
          >
            <Send size={15} />
            Написать в Telegram
          </a>
        </div>

        {branches.map((branch) => (
          <div key={branch.slug} className="footer-col">
            <h4>{branch.name}</h4>
            <p className="footer-meta">
              <MapPin size={15} />
              {branch.address}
            </p>
            <a href={Formatters.phoneHref(branch.phone)} className="footer-meta footer-link">
              <Phone size={15} />
              {branch.phone}
            </a>
            <p className="footer-hours">{branch.working_hours}</p>
            <div className="footer-links-row">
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
            </div>
          </div>
        ))}
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Мастерская сладостей «АриЯ» · Демо-макет на React + TypeScript + Django</span>
        <a href="http://127.0.0.1:8000/admin/" target="_blank" rel="noreferrer">
          Админка Django <ArrowUpRight size={12} />
        </a>
      </div>
    </footer>
  );
}
