import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  MessageCircle,
  Send,
  Trash2,
} from "lucide-react";
import { DomainApiError } from "../../../core/ApiClient";
import { Formatters } from "../../../core/Formatters";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import { RevealBlock } from "../../../shared/components/RevealBlock";
import type { Branch } from "../../branches/types";
import { cakePriceCalculator } from "../domain/CakePriceCalculator";
import { orderApiService } from "../OrderApiService";
import type {
  BuilderConfig,
  CakeDraft,
  CakePortfolioItem,
  FulfillmentType,
  OrderCreatedResponse,
} from "../types";

interface CakeOrderSectionProps {
  config: BuilderConfig | null;
  portfolio: CakePortfolioItem[];
  branches: Branch[];
  draft: CakeDraft | null;
  onUpdateDraft: (updater: (prev: CakeDraft) => CakeDraft) => void;
  onOrderCreated: () => void;
}

const FULFILLMENT_OPTIONS: { value: FulfillmentType; label: string; sub: string }[] = [
  { value: "pickup", label: "Самовывоз", sub: "Пушкина или Калинина · 0 ₽" },
  { value: "delivery_georgievsk", label: "По Георгиевску", sub: "курьером по городу" },
  { value: "delivery_kmv", label: "По КМВ", sub: "Пятигорск, Минводы, Ессентуки..." },
];

/**
 * Честный заказ торта без искусственного конструктора:
 * слева только фотографии (целый торт ↔ разрез), справа простая заявка с выбором веса,
 * начинки, даты и полем для особенной идеи или собственного фото-референса.
 */
export function CakeOrderSection({
  config,
  portfolio,
  branches,
  draft,
  onUpdateDraft,
  onOrderCreated,
}: CakeOrderSectionProps) {
  const [photoMode, setPhotoMode] = useState<"whole" | "slice">("whole");
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderCreatedResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedCake = useMemo(
    () => portfolio.find((c) => c.slug === draft?.referenceCakeSlug) ?? null,
    [portfolio, draft?.referenceCakeSlug],
  );

  // Если конкретный торт не выбран, показываем фото первого доступного торта в каталоге
  const previewCake = selectedCake ?? portfolio[0] ?? null;

  const selectedShape = config?.shapes.find((s) => s.slug === draft?.shapeSlug);
  const selectedFilling = config?.fillings.find((f) => f.slug === draft?.fillingSlug);

  const estimate = useMemo(() => {
    if (!config || !draft) return null;
    return cakePriceCalculator.calculate(config, draft);
  }, [config, draft]);

  if (!config || !draft || !estimate) {
    return null;
  }

  const handleSelectPortfolioCake = (item: CakePortfolioItem | null) => {
    setPhotoMode("whole");
    if (!item) {
      onUpdateDraft((prev) => ({
        ...prev,
        referenceCakeSlug: null,
        referenceCakeName: null,
      }));
      return;
    }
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
  };

  const handleFillingChange = (slug: string) => {
    const nextFilling = config.fillings.find((f) => f.slug === slug);
    onUpdateDraft((prev) => ({ ...prev, fillingSlug: slug }));
    if (nextFilling?.image_url) {
      setPhotoMode("slice");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    <section id="order" className="section-band section-tinted builder-section">
      <div className="container">
        <RevealBlock>
          <span className="eyebrow">Заказ торта</span>
          <h2 className="section-title">
            Выбери готовый торт или <em>обсуди свою идею</em> лично
          </h2>
          <p className="section-lead">
            Никакого лишнего конструктора — «АриЯ» готовит проверенные торты из каталога.
            Нужен особенный декор или своя задумка? Прикрепи фото ниже или напиши ребятам
            напрямую в Telegram.
          </p>
        </RevealBlock>

        <div className="builder-layout">
          {/* Левая колонка: ТОЛЬКО фото (целый торт ↔ разрез) и честный расчёт цены */}
          <div className="builder-preview-col">
            <div className="photo-viewer-card">
              <div className="photo-viewer-topbar">
                <div className="lightbox-mode-toggle inline">
                  <button
                    type="button"
                    className={`photo-mode-btn ${photoMode === "whole" ? "is-active" : ""}`}
                    onClick={() => setPhotoMode("whole")}
                  >
                    Целый торт
                  </button>
                  <button
                    type="button"
                    className={`photo-mode-btn ${photoMode === "slice" ? "is-active" : ""}`}
                    onClick={() => setPhotoMode("slice")}
                  >
                    В разрезе
                  </button>
                </div>

                {selectedCake && (
                  <ChalkTag compact>~{Formatters.price(selectedCake.approximate_price)}</ChalkTag>
                )}
              </div>

              <div className="photo-viewer-frame">
                <AnimatePresence mode="wait">
                  {photoMode === "whole" ? (
                    <motion.div
                      key={`whole-${previewCake?.slug ?? "empty"}`}
                      className="photo-viewer-inner"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                    >
                      {previewCake?.image_url && (
                        <img
                          src={previewCake.image_url}
                          alt={previewCake.name}
                          className="photo-viewer-img"
                        />
                      )}
                      <span className="photo-viewer-badge">
                        {selectedCake ? selectedCake.name : "Пример из каталога"}
                      </span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`slice-${selectedFilling?.slug ?? "empty"}`}
                      className="photo-viewer-inner"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                    >
                      {selectedFilling?.image_url ? (
                        <>
                          <img
                            src={selectedFilling.image_url}
                            alt={`Разрез ${selectedFilling.name}`}
                            className="photo-viewer-img"
                          />
                          <span className="photo-viewer-badge">
                            Разрез: {selectedFilling.name}
                          </span>
                        </>
                      ) : (
                        <div className="photo-missing-box">
                          <Camera size={28} />
                          <strong>Фото разреза скоро добавим</strong>
                          <span>
                            Для начинки «{selectedFilling?.name}» пока нет отдельного снимка.
                            Сфоткаем живой разрез при съёмке или отправим в Telegram.
                          </span>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="visualizer-footer">
                <div>
                  <small>Торт</small>
                  <strong>{selectedCake ? selectedCake.name : "Индивидуальный заказ"}</strong>
                </div>
                <div>
                  <small>Вес</small>
                  <strong>{Formatters.weight(draft.weightKg)}</strong>
                </div>
                <div>
                  <small>Порции</small>
                  <strong>{estimate.servingsMin}–{estimate.servingsMax} шт</strong>
                </div>
                <div>
                  <small>Начинка</small>
                  <strong>{selectedFilling?.name ?? "—"}</strong>
                </div>
              </div>
            </div>

            <div className="estimate-card">
              <div className="estimate-head">
                <div>
                  <small>Ориентир стоимости</small>
                  <div className="estimate-total">
                    {Formatters.priceRange(estimate.totalMin, estimate.totalMax)}
                  </div>
                </div>
                <ChalkTag compact variant="muted">
                  {Formatters.weight(draft.weightKg)}
                </ChalkTag>
              </div>
              <div className="estimate-breakdown">
                <span>
                  {selectedFilling?.name} · {selectedFilling?.price_per_kg} ₽/кг
                </span>
                {estimate.deliveryFee > 0 && (
                  <span>Доставка — {Formatters.price(estimate.deliveryFee)}</span>
                )}
              </div>
              <a
                href="https://t.me/ms_AriyA"
                target="_blank"
                rel="noreferrer"
                className="telegram-custom-link"
              >
                <MessageCircle size={15} />
                Нужен особенный торт? Написать в Telegram
              </a>
            </div>
          </div>

          {/* Правая колонка: простая честная форма заявки */}
          <form className="builder-controls-col order-simple-form" onSubmit={handleSubmit}>
            <div className="control-group">
              <label className="control-label">Какой торт заказываешь</label>
              <div className="cake-pick-grid">
                {portfolio.map((cake) => {
                  const active = draft.referenceCakeSlug === cake.slug;
                  return (
                    <button
                      key={cake.slug}
                      type="button"
                      className={`cake-pick-btn ${active ? "is-selected" : ""}`}
                      onClick={() => handleSelectPortfolioCake(cake)}
                    >
                      {cake.image_url && (
                        <img src={cake.image_url} alt={cake.name} className="cake-pick-thumb" />
                      )}
                      <span>{cake.name}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  className={`cake-pick-btn custom ${!draft.referenceCakeSlug ? "is-selected" : ""}`}
                  onClick={() => handleSelectPortfolioCake(null)}
                >
                  <MessageCircle size={20} />
                  <span>Своя идея / особенный торт</span>
                </button>
              </div>
            </div>

            {selectedShape && (
              <div className="control-group single-slider-box">
                <label className="control-label" htmlFor="cake-weight-range">
                  Вес торта: <strong>{Formatters.weight(draft.weightKg)}</strong>
                </label>
                <input
                  id="cake-weight-range"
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
                <small className="control-hint">
                  Хватит примерно на {estimate.servingsMin}–{estimate.servingsMax} порций
                </small>
              </div>
            )}

            <div className="control-group">
              <label className="control-label">Начинка</label>
              <div className="filling-grid">
                {config.fillings.map((filling) => {
                  const selected = filling.slug === draft.fillingSlug;
                  return (
                    <button
                      key={filling.slug}
                      type="button"
                      className={`filling-card ${selected ? "is-selected" : ""}`}
                      onClick={() => handleFillingChange(filling.slug)}
                    >
                      <div className="filling-thumb-wrap">
                        {filling.image_url ? (
                          <img
                            src={filling.image_url}
                            alt={filling.name}
                            className="filling-thumb-img"
                          />
                        ) : (
                          <div className="filling-swatches" aria-hidden="true">
                            <span style={{ background: filling.sponge_color }} />
                            <span style={{ background: filling.cream_color }} />
                            <span style={{ background: filling.accent_color }} />
                          </div>
                        )}
                      </div>
                      <div className="filling-text">
                        <strong>{filling.name}</strong>
                        <small>
                          {filling.flavor_profile}
                          {filling.image_url ? " · есть фото разреза" : ""}
                        </small>
                      </div>
                      <span className="filling-price">{filling.price_per_kg} ₽/кг</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="control-group">
              <label className="control-label">Как заберёшь торт</label>
              <div className="choice-grid-3">
                {FULFILLMENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`option-card ${draft.fulfillmentType === opt.value ? "is-selected" : ""}`}
                    onClick={() =>
                      onUpdateDraft((prev) => ({ ...prev, fulfillmentType: opt.value }))
                    }
                  >
                    <strong>{opt.label}</strong>
                    <span>{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {draft.fulfillmentType === "pickup" ? (
              <div className="control-group">
                <label className="control-label">Точка самовывоза</label>
                <div className="choice-grid-2">
                  {branches.map((branch) => (
                    <button
                      key={branch.slug}
                      type="button"
                      className={`option-card ${draft.pickupBranchSlug === branch.slug ? "is-selected" : ""}`}
                      onClick={() =>
                        onUpdateDraft((prev) => ({ ...prev, pickupBranchSlug: branch.slug }))
                      }
                    >
                      <strong>{branch.short_label}</strong>
                      <span>{branch.format_label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="control-group">
                <label className="control-label" htmlFor="delivery-address">
                  Город / адрес доставки
                </label>
                <input
                  id="delivery-address"
                  type="text"
                  className="craft-input"
                  placeholder="Например: Пятигорск, ул. Кирова, 12"
                  value={draft.deliveryAddress}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, deliveryAddress: e.target.value }))
                  }
                />
              </div>
            )}

            <div className="form-grid-2">
              <div className="control-group">
                <label className="control-label" htmlFor="event-date">
                  Дата праздника *
                </label>
                <input
                  id="event-date"
                  type="date"
                  min={Formatters.minEventDateIso(1)}
                  className="craft-input"
                  value={draft.eventDate}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, eventDate: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="control-group">
                <label className="control-label" htmlFor="customer-name">
                  Твоё имя *
                </label>
                <input
                  id="customer-name"
                  type="text"
                  className="craft-input"
                  placeholder="Как обращаться"
                  value={draft.customerName}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="control-group">
                <label className="control-label" htmlFor="customer-phone">
                  Телефон *
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  className="craft-input"
                  placeholder="+7 (928) 000-00-00"
                  value={draft.customerPhone}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, customerPhone: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="control-group">
                <label className="control-label" htmlFor="customer-tg">
                  Telegram (по желанию)
                </label>
                <input
                  id="customer-tg"
                  type="text"
                  className="craft-input"
                  placeholder="@username"
                  value={draft.customerTelegram}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, customerTelegram: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="control-group">
              <label className="control-label">Свой референс или эскиз (если нужен особый торт)</label>
              <div className="file-upload-row">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  id="reference-upload"
                  className="hidden-file-input"
                  onChange={(e) => setReferenceFile(e.target.files?.[0] ?? null)}
                />
                <label htmlFor="reference-upload" className="file-upload-label">
                  <ImagePlus size={18} />
                  {referenceFile ? referenceFile.name : "Прикрепить фото"}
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
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="control-group">
              <label className="control-label" htmlFor="order-comment">
                Пожелания к торту (надпись, аллергены, особая идея)
              </label>
              <textarea
                id="order-comment"
                rows={3}
                className="craft-input"
                placeholder="Если хочешь что-то нестандартное — опиши своими словами, кондитер свяжется и уточнит детали."
                value={draft.comment}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({ ...prev, comment: e.target.value }))
                }
              />
            </div>

            {errorMessage && <div className="form-error-box">{errorMessage}</div>}

            <div className="order-submit-row">
              <button type="submit" className="btn btn-brick" disabled={isSubmitting}>
                <Send size={17} />
                {isSubmitting ? "Отправляем..." : "Отправить заявку"}
              </button>
              <a
                href="https://t.me/ms_AriyA"
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                <MessageCircle size={17} />
                Спросить в Telegram
              </a>
            </div>
          </form>
        </div>
      </div>

      <AnimatePresence>
        {createdOrder && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCreatedOrder(null)}
          >
            <motion.div
              className="success-modal"
              role="dialog"
              aria-modal="true"
              aria-label={`Заказ ${createdOrder.order_number}`}
              initial={{ opacity: 0, scale: 0.9, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
            >
              <CheckCircle2 size={46} className="success-icon" />
              <span className="eyebrow">Заявка сохранена</span>
              <h3>Номер заказа {createdOrder.order_number}</h3>
              <p>
                {createdOrder.customer_name}, карточка заказа уже в Django-админке и
                в логе сервера. Детали и особый декор кондитер уточнит лично.
              </p>
              <div className="success-summary">
                <div>
                  <small>Торт</small>
                  <strong>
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
              <div className="success-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setCreatedOrder(null)}
                >
                  Супер, вернуться на сайт
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
