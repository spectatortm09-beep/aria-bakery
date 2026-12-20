import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ImagePlus,
  MessageCircle,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { DomainApiError } from "../../../core/ApiClient";
import { Formatters } from "../../../core/Formatters";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import { RevealBlock } from "../../../shared/components/RevealBlock";
import type { Branch } from "../../branches/types";
import { cakePriceCalculator } from "../../cake-builder/domain/CakePriceCalculator";
import { orderApiService } from "../../cake-builder/OrderApiService";
import type {
  BuilderConfig,
  CakeDraft,
  CakePortfolioItem,
  FulfillmentType,
  OrderCreatedResponse,
} from "../../cake-builder/types";

interface GallerySectionProps {
  items: CakePortfolioItem[];
  config: BuilderConfig | null;
  branches: Branch[];
  draft: CakeDraft | null;
  onUpdateDraft: (updater: (prev: CakeDraft) => CakeDraft) => void;
  onOrderCreated: () => void;
}

const OCCASION_FILTERS = [
  { key: "all", label: "Все торты" },
  { key: "birthday", label: "День рождения" },
  { key: "jubilee", label: "Юбилеи" },
  { key: "wedding", label: "Свадьба" },
  { key: "fun", label: "С характером" },
];

const FULFILLMENT_OPTIONS: { value: FulfillmentType; label: string }[] = [
  { value: "pickup", label: "Самовывоз" },
  { value: "delivery_georgievsk", label: "Георгиевск" },
  { value: "delivery_kmv", label: "КМВ" },
];

/**
 * Единый каталог и оформление заказа тортов без дублирующих секций:
 * карточка открывает окно с фото («Целый торт ↔ В разрезе»), параметрами и формой заявки.
 */
export function GallerySection({
  items,
  config,
  branches,
  draft,
  onUpdateDraft,
  onOrderCreated,
}: GallerySectionProps) {
  const [occasion, setOccasion] = useState("all");
  const [activeCake, setActiveCake] = useState<CakePortfolioItem | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"whole" | "slice">("whole");
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderCreatedResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () => (occasion === "all" ? items : items.filter((item) => item.occasion === occasion)),
    [items, occasion],
  );

  const modalOpen = activeCake !== null || isCustomModalOpen;

  const selectedShape = config?.shapes.find((s) => s.slug === draft?.shapeSlug);
  const selectedFilling = config?.fillings.find((f) => f.slug === draft?.fillingSlug);

  const estimate = useMemo(() => {
    if (!config || !draft) return null;
    return cakePriceCalculator.calculate(config, draft);
  }, [config, draft]);

  const openCakeModal = (item: CakePortfolioItem) => {
    setErrorMessage(null);
    setCreatedOrder(null);
    setModalMode("whole");
    setIsCustomModalOpen(false);
    setActiveCake(item);
    if (config) {
      const targetShape = config.shapes.find((s) => s.slug === item.shape_slug);
      const clampedWeight = targetShape
        ? Math.min(targetShape.max_weight_kg, Math.max(targetShape.min_weight_kg, item.weight_kg))
        : item.weight_kg;
      onUpdateDraft((prev) => ({
        ...prev,
        referenceCakeSlug: item.slug,
        referenceCakeName: item.name,
        shapeSlug: item.shape_slug || prev.shapeSlug,
        fillingSlug: item.filling_slug || prev.fillingSlug,
        weightKg: clampedWeight,
      }));
    }
  };

  const openCustomOrderModal = () => {
    setErrorMessage(null);
    setCreatedOrder(null);
    setActiveCake(null);
    setIsCustomModalOpen(true);
    setModalMode("whole");
    onUpdateDraft((prev) => ({
      ...prev,
      referenceCakeSlug: null,
      referenceCakeName: null,
    }));
  };

  const closeModal = () => {
    setActiveCake(null);
    setIsCustomModalOpen(false);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setErrorMessage(null);

    if (!draft.customerName.trim() || !draft.customerPhone.trim()) {
      setErrorMessage("Укажи имя и телефон, чтобы кондитер смог с тобой связаться.");
      return;
    }
    if (draft.fulfillmentType !== "pickup" && !draft.deliveryAddress.trim()) {
      setErrorMessage("Напиши адрес или город КМВ для доставки.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await orderApiService.submitOrder(draft, referenceFile);
      setCreatedOrder(result);
      setReferenceFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onOrderCreated();
    } catch (err) {
      if (err instanceof DomainApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Не удалось отправить заявку. Проверь, запущен ли локальный backend.");
      }
    } finally {
      setIsSubmitting(false);
    }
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
              Нажми на любой торт, чтобы глянуть фото снаружи и в разрезе, выбрать вес и сразу
              оставить заявку — без лишних копий того же каталога ниже по странице.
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
                  onClick={() => openCakeModal(item)}
                  onKeyDown={(e) => e.key === "Enter" && openCakeModal(item)}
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
                    onClick={() => openCakeModal(item)}
                  >
                    <Sparkles size={15} />
                    Смотреть и заказать
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Компактный CTA для нестандартной идеи вместо дублирующего блока */}
        <RevealBlock delay={0.1}>
          <div className="custom-cake-banner">
            <div>
              <span className="eyebrow">Особенный заказ</span>
              <h3>Нужен свой дизайн, мем или торт по вашему эскизу?</h3>
              <p>
                Прикрепи фотку и опиши идею — кондитер лично свяжется, назовёт точную цену и
                скажет, успеем ли к дате.
              </p>
            </div>
            <div className="custom-cake-actions">
              <button type="button" className="btn btn-brick" onClick={openCustomOrderModal}>
                <ImagePlus size={17} />
                Отправить свою идею
              </button>
              <a
                href="https://t.me/ms_AriyA"
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                <MessageCircle size={17} />
                Написать в Telegram
              </a>
            </div>
          </div>
        </RevealBlock>
      </div>

      {/* Единое окно просмотра торта (целый ↔ разрез) и оформления заявки */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className={`lightbox-card ${activeCake ? "is-cake-order" : "is-custom-order"}`}
              role="dialog"
              aria-modal="true"
              aria-label={activeCake ? activeCake.name : "Индивидуальный заказ торта"}
              initial={{ opacity: 0, scale: 0.93, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Закрыть окно"
                onClick={closeModal}
              >
                <X size={20} />
              </button>

              {activeCake && (
                <div className="lightbox-photo-col">
                  <div className="lightbox-mode-toggle">
                    <button
                      type="button"
                      className={`photo-mode-btn ${modalMode === "whole" ? "is-active" : ""}`}
                      onClick={() => setModalMode("whole")}
                    >
                      Целый торт
                    </button>
                    <button
                      type="button"
                      className={`photo-mode-btn ${modalMode === "slice" ? "is-active" : ""}`}
                      onClick={() => setModalMode("slice")}
                    >
                      В разрезе
                    </button>
                  </div>

                  {modalMode === "whole" ? (
                    activeCake.image_url && (
                      <img
                        src={activeCake.image_url}
                        alt={activeCake.name}
                        className="lightbox-img"
                      />
                    )
                  ) : activeCake.cutaway_image_url ? (
                    <img
                      src={activeCake.cutaway_image_url}
                      alt={`Разрез торта ${activeCake.name}`}
                      className="lightbox-img"
                    />
                  ) : (
                    <div className="photo-missing-box">
                      <Camera size={28} />
                      <strong>Разрез этого торта ещё не снят</strong>
                      <span>
                        Сгенерируем парный разрез строго под внешний вид «{activeCake.name}»
                        (или добавим реальный снимок при запуске), чтобы он не расходился с
                        тортом снаружи.
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="lightbox-info modal-order-col">
                {createdOrder ? (
                  <div className="modal-success-state">
                    <CheckCircle2 size={44} className="success-icon" />
                    <span className="eyebrow">Заявка сохранена</span>
                    <h3>Номер {createdOrder.order_number}</h3>
                    <p>
                      {createdOrder.customer_name}, карточка уже в Django-админке и в логе
                      сервера. Кондитер свяжется и подтвердит детали.
                    </p>
                    <div className="success-summary">
                      <div>
                        <small>Торт</small>
                        <strong>
                          {activeCake ? `${activeCake.name} · ` : ""}
                          {createdOrder.filling_name}, {Formatters.weight(createdOrder.weight_kg)}
                        </strong>
                      </div>
                      <div>
                        <small>Дата</small>
                        <strong>{Formatters.humanDate(createdOrder.event_date)}</strong>
                      </div>
                      <div>
                        <small>Оценка</small>
                        <strong>
                          {Formatters.priceRange(
                            createdOrder.estimated_min,
                            createdOrder.estimated_max,
                          )}
                        </strong>
                      </div>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={closeModal}>
                      Готово
                    </button>
                  </div>
                ) : (
                  draft &&
                  estimate && (
                    <form className="modal-order-form" onSubmit={handleSubmit}>
                      <div>
                        <span className="eyebrow">
                          {activeCake ? activeCake.occasion_label : "Своя идея"}
                        </span>
                        <h3>{activeCake ? activeCake.name : "Индивидуальный торт"}</h3>
                        <p className="modal-order-desc">
                          {activeCake
                            ? activeCake.description
                            : "Прикрепи фото или эскиз, напиши пожелания — обсудим всё лично."}
                        </p>
                      </div>

                      <div className="modal-price-banner">
                        <div>
                          <small>Ориентир цены</small>
                          <strong>
                            {Formatters.priceRange(estimate.totalMin, estimate.totalMax)}
                          </strong>
                        </div>
                        <span className="modal-servings-pill">
                          {Formatters.weight(draft.weightKg)} · {estimate.servingsMin}–
                          {estimate.servingsMax} порц.
                        </span>
                      </div>

                      {selectedShape && (
                        <div className="control-group compact">
                          <label className="control-label" htmlFor="modal-weight-slider">
                            Вес торта: <strong>{Formatters.weight(draft.weightKg)}</strong>
                          </label>
                          <input
                            id="modal-weight-slider"
                            type="range"
                            className="craft-slider"
                            min={selectedShape.min_weight_kg}
                            max={selectedShape.max_weight_kg}
                            step={selectedShape.weight_step_kg}
                            value={draft.weightKg}
                            onChange={(e) =>
                              onUpdateDraft((prev) => ({
                                ...prev,
                                weightKg: Number(e.target.value),
                              }))
                            }
                          />
                        </div>
                      )}

                      {config && (
                        <div className="control-group compact">
                          <label className="control-label" htmlFor="modal-filling-select">
                            Начинка
                          </label>
                          <select
                            id="modal-filling-select"
                            className="craft-input"
                            value={draft.fillingSlug}
                            onChange={(e) =>
                              onUpdateDraft((prev) => ({
                                ...prev,
                                fillingSlug: e.target.value,
                              }))
                            }
                          >
                            {config.fillings.map((f) => (
                              <option key={f.slug} value={f.slug}>
                                {f.name} ({f.price_per_kg} ₽/кг)
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="modal-fulfillment-row">
                        {FULFILLMENT_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            className={`cat-pill ${draft.fulfillmentType === opt.value ? "is-active" : ""}`}
                            onClick={() =>
                              onUpdateDraft((prev) => ({ ...prev, fulfillmentType: opt.value }))
                            }
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {draft.fulfillmentType === "pickup" ? (
                        <select
                          aria-label="Точка самовывоза"
                          className="craft-input"
                          value={draft.pickupBranchSlug}
                          onChange={(e) =>
                            onUpdateDraft((prev) => ({
                              ...prev,
                              pickupBranchSlug: e.target.value,
                            }))
                          }
                        >
                          {branches.map((b) => (
                            <option key={b.slug} value={b.slug}>
                              Самовывоз: {b.short_label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          className="craft-input"
                          placeholder="Город / адрес доставки"
                          value={draft.deliveryAddress}
                          onChange={(e) =>
                            onUpdateDraft((prev) => ({
                              ...prev,
                              deliveryAddress: e.target.value,
                            }))
                          }
                        />
                      )}

                      <div className="form-grid-2">
                        <input
                          type="date"
                          aria-label="Дата праздника"
                          min={Formatters.minEventDateIso(1)}
                          className="craft-input"
                          value={draft.eventDate}
                          onChange={(e) =>
                            onUpdateDraft((prev) => ({ ...prev, eventDate: e.target.value }))
                          }
                          required
                        />
                        <input
                          type="text"
                          aria-label="Твоё имя"
                          className="craft-input"
                          placeholder="Твоё имя *"
                          value={draft.customerName}
                          onChange={(e) =>
                            onUpdateDraft((prev) => ({ ...prev, customerName: e.target.value }))
                          }
                          required
                        />
                        <input
                          type="tel"
                          aria-label="Телефон"
                          className="craft-input"
                          placeholder="Телефон *"
                          value={draft.customerPhone}
                          onChange={(e) =>
                            onUpdateDraft((prev) => ({ ...prev, customerPhone: e.target.value }))
                          }
                          required
                        />
                        <input
                          type="text"
                          aria-label="Telegram"
                          className="craft-input"
                          placeholder="Telegram (@user)"
                          value={draft.customerTelegram}
                          onChange={(e) =>
                            onUpdateDraft((prev) => ({
                              ...prev,
                              customerTelegram: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="file-upload-row">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          id="modal-ref-upload"
                          className="hidden-file-input"
                          onChange={(e) => setReferenceFile(e.target.files?.[0] ?? null)}
                        />
                        <label htmlFor="modal-ref-upload" className="file-upload-label">
                          <ImagePlus size={16} />
                          {referenceFile ? referenceFile.name : "Прикрепить фото-референс"}
                        </label>
                        {referenceFile && (
                          <button
                            type="button"
                            className="file-clear-btn"
                            onClick={() => {
                              setReferenceFile(null);
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            aria-label="Удалить файл"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>

                      <textarea
                        rows={2}
                        className="craft-input"
                        placeholder={
                          selectedFilling
                            ? `Пожелания, надпись или детали (начинка: ${selectedFilling.name})`
                            : "Пожелания к торту"
                        }
                        value={draft.comment}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({ ...prev, comment: e.target.value }))
                        }
                      />

                      {errorMessage && <div className="form-error-box">{errorMessage}</div>}

                      <div className="modal-submit-row">
                        <button
                          type="submit"
                          className="btn btn-brick"
                          disabled={isSubmitting}
                        >
                          <Send size={16} />
                          {isSubmitting ? "Отправляем..." : "Оставить заявку"}
                        </button>
                        <a
                          href="https://t.me/ms_AriyA"
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-ghost btn-sm"
                        >
                          <MessageCircle size={15} />
                          Telegram
                        </a>
                      </div>
                    </form>
                  )
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
