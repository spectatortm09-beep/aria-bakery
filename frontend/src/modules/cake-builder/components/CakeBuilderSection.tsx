import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  ImagePlus,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { DomainApiError } from "../../../core/ApiClient";
import { Formatters } from "../../../core/Formatters";
import { RevealBlock } from "../../../shared/components/RevealBlock";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import type { Branch } from "../../branches/types";
import { cakePriceCalculator } from "../domain/CakePriceCalculator";
import { orderApiService } from "../OrderApiService";
import type {
  BuilderConfig,
  CakeDraft,
  DripStyle,
  FulfillmentType,
  OrderCreatedResponse,
} from "../types";
import { CakeVisualizer25D } from "./CakeVisualizer25D";

interface CakeBuilderSectionProps {
  config: BuilderConfig | null;
  branches: Branch[];
  draft: CakeDraft | null;
  onUpdateDraft: (updater: (prev: CakeDraft) => CakeDraft) => void;
  onOrderCreated: () => void;
}

const CREAM_PALETTE = [
  { hex: "#F5EFE6", name: "Сливочный" },
  { hex: "#F2D5D3", name: "Пыльная роза" },
  { hex: "#D6E2D7", name: "Фисташка" },
  { hex: "#CFE0E3", name: "Морская волна" },
  { hex: "#A9222B", name: "Алая глазурь" },
  { hex: "#3A2820", name: "Тёмный шоколад" },
];

const DRIP_OPTIONS: { value: DripStyle; label: string }[] = [
  { value: "none", label: "Без подтёков" },
  { value: "chocolate", label: "Шоколад" },
  { value: "caramel", label: "Карамель" },
  { value: "berry", label: "Ягодные" },
  { value: "white", label: "Белый шоколад" },
];

const FULFILLMENT_OPTIONS: { value: FulfillmentType; label: string; sub: string }[] = [
  { value: "pickup", label: "Самовывоз", sub: "Пушкина или Калинина · 0 ₽" },
  { value: "delivery_georgievsk", label: "По Георгиевску", sub: "бережно курьером" },
  { value: "delivery_kmv", label: "По КМВ", sub: "Пятигорск, Минводы, Ессентуки..." },
];

/**
 * Пошаговый интерактивный конструктор торта: живой 2.5D-предпросмотр слева,
 * выбор параметров и форма заявки справа, серверная валидация и сохранение в Django Admin.
 */
export function CakeBuilderSection({
  config,
  branches,
  draft,
  onUpdateDraft,
  onOrderCreated,
}: CakeBuilderSectionProps) {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [showSlicePreview, setShowSlicePreview] = useState(false);
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderCreatedResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedShape = config?.shapes.find((s) => s.slug === draft?.shapeSlug);
  const selectedFilling = config?.fillings.find((f) => f.slug === draft?.fillingSlug);

  const estimate = useMemo(() => {
    if (!config || !draft) return null;
    return cakePriceCalculator.calculate(config, draft);
  }, [config, draft]);

  if (!config || !draft || !estimate) {
    return null;
  }

  const activeDecors = config.decor_options.filter((d) =>
    draft.decorSlugs.includes(d.slug),
  );

  const handleShapeSelect = (slug: string) => {
    const nextShape = config.shapes.find((s) => s.slug === slug);
    if (!nextShape) return;
    setShowSlicePreview(false);
    onUpdateDraft((prev) => ({
      ...prev,
      shapeSlug: slug,
      weightKg: nextShape.default_weight_kg,
      guestsCount: Math.round(nextShape.default_weight_kg * nextShape.servings_per_kg),
    }));
  };

  const handleGuestsChange = (guests: number) => {
    if (!selectedShape) return;
    const recommended = cakePriceCalculator.recommendWeightForGuests(selectedShape, guests);
    onUpdateDraft((prev) => ({
      ...prev,
      guestsCount: guests,
      weightKg: recommended,
    }));
  };

  const handleDecorToggle = (slug: string) => {
    onUpdateDraft((prev) => {
      const exists = prev.decorSlugs.includes(slug);
      return {
        ...prev,
        decorSlugs: exists
          ? prev.decorSlugs.filter((item) => item !== slug)
          : [...prev.decorSlugs, slug],
      };
    });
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
    <section id="builder" className="section-band section-tinted builder-section">
      <div className="container">
        <RevealBlock>
          <span className="eyebrow">Конструктор заказа</span>
          <h2 className="section-title">
            Собери <em>свой торт</em> за минуту — без «здрасте, а сколько стоит»
          </h2>
          <p className="section-lead">
            Покрути параметры, глянь разрез и сразу увидишь вилку по цене. Заявка ложится
            карточкой в админку кондитера (и в демо — красивым логом в консоль сервера).
          </p>
        </RevealBlock>

        {draft.referenceCakeName && (
          <div className="reference-banner">
            <Sparkles size={16} />
            <span>
              За основу взят референс: <strong>«{draft.referenceCakeName}»</strong>
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateDraft((prev) => ({
                  ...prev,
                  referenceCakeSlug: null,
                  referenceCakeName: null,
                }))
              }
              aria-label="Сбросить референс"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div className="builder-layout">
          {/* Левая липкая колонка — живой 2.5D-визуализатор и смета */}
          <div className="builder-preview-col">
            <CakeVisualizer25D
              shape={selectedShape}
              filling={selectedFilling}
              creamColor={draft.creamColor}
              dripStyle={draft.dripStyle}
              activeDecors={activeDecors}
              inscriptionText={draft.inscriptionText}
              weightKg={draft.weightKg}
              servingsLabel={`${estimate.servingsMin}–${estimate.servingsMax} шт`}
              showSlicePreview={showSlicePreview}
              onToggleSlicePreview={() => setShowSlicePreview((prev) => !prev)}
            />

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
                <span>Основа ({selectedFilling?.name}) — {Formatters.price(estimate.basePrice)}</span>
                {estimate.decorPrice > 0 && (
                  <span>Декор ({activeDecors.length}) — {Formatters.price(estimate.decorPrice)}</span>
                )}
                {estimate.deliveryFee > 0 && (
                  <span>Доставка — {Formatters.price(estimate.deliveryFee)}</span>
                )}
              </div>
              <p className="estimate-note">
                Финальную сумму уточняет кондитер после просмотра референса и сложных фигурок.
              </p>
            </div>
          </div>

          {/* Правая колонка — 3 компактных шага */}
          <form className="builder-controls-col" onSubmit={handleSubmit}>
            <div className="step-tabs" role="tablist" aria-label="Шаги конструктора">
              {[
                { id: 1 as const, label: "1. Форма и вкус" },
                { id: 2 as const, label: "2. Вид и декор" },
                { id: 3 as const, label: "3. Дата и заявка" },
              ].map((step) => (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={activeStep === step.id}
                  className={`step-tab-btn ${activeStep === step.id ? "is-active" : ""}`}
                  onClick={() => setActiveStep(step.id)}
                >
                  {activeStep === step.id && (
                    <motion.span
                      layoutId="builder-step-pill"
                      className="step-tab-bg"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="step-tab-text">{step.label}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeStep === 1 && (
                <motion.div
                  key="step-1"
                  className="step-panel"
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="control-group">
                    <label className="control-label">Формат торта</label>
                    <div className="choice-grid-2">
                      {config.shapes.map((shape) => {
                        const selected = shape.slug === draft.shapeSlug;
                        return (
                          <button
                            key={shape.slug}
                            type="button"
                            className={`option-card ${selected ? "is-selected" : ""}`}
                            onClick={() => handleShapeSelect(shape.slug)}
                          >
                            <strong>{shape.name}</strong>
                            <span>{shape.subtitle}</span>
                            <small>
                              {Formatters.weight(shape.min_weight_kg)}–{Formatters.weight(shape.max_weight_kg)}
                            </small>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedShape && (
                    <div className="control-group sliders-grid">
                      <div>
                        <label className="control-label">
                          Количество гостей: <strong>{draft.guestsCount}</strong>
                        </label>
                        <input
                          type="range"
                          className="craft-slider"
                          min={2}
                          max={45}
                          step={1}
                          value={draft.guestsCount}
                          onChange={(e) => handleGuestsChange(Number(e.target.value))}
                        />
                        <small className="control-hint">Подберём оптимальный вес автоматически</small>
                      </div>

                      <div>
                        <label className="control-label">
                          Вес торта: <strong>{Formatters.weight(draft.weightKg)}</strong>
                        </label>
                        <input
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
                    </div>
                  )}

                  <div className="control-group">
                    <label className="control-label">Начинка (нажми, чтобы увидеть разрез)</label>
                    <div className="filling-grid">
                      {config.fillings.map((filling) => {
                        const selected = filling.slug === draft.fillingSlug;
                        return (
                          <button
                            key={filling.slug}
                            type="button"
                            className={`filling-card ${selected ? "is-selected" : ""}`}
                            onClick={() => {
                              onUpdateDraft((prev) => ({ ...prev, fillingSlug: filling.slug }));
                              setShowSlicePreview(true);
                            }}
                          >
                            <div className="filling-swatches" aria-hidden="true">
                              <span style={{ background: filling.sponge_color }} />
                              <span style={{ background: filling.cream_color }} />
                              <span style={{ background: filling.accent_color }} />
                            </div>
                            <div className="filling-text">
                              <strong>{filling.name}</strong>
                              <small>{filling.flavor_profile}</small>
                            </div>
                            <span className="filling-price">{filling.price_per_kg} ₽/кг</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="step-nav-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setShowSlicePreview(false);
                        setActiveStep(2);
                      }}
                    >
                      Дальше: цвет и декор
                    </button>
                  </div>
                </motion.div>
              )}

              {activeStep === 2 && (
                <motion.div
                  key="step-2"
                  className="step-panel"
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="control-group">
                    <label className="control-label">Цвет покрытия / крема</label>
                    <div className="color-swatches-row">
                      {CREAM_PALETTE.map((swatch) => {
                        const active = draft.creamColor.toLowerCase() === swatch.hex.toLowerCase();
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            className={`color-swatch ${active ? "is-selected" : ""}`}
                            onClick={() => {
                              setShowSlicePreview(false);
                              onUpdateDraft((prev) => ({ ...prev, creamColor: swatch.hex }));
                            }}
                          >
                            <span
                              className="swatch-dot"
                              style={{ background: swatch.hex }}
                            />
                            <small>{swatch.name}</small>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="control-group">
                    <label className="control-label">Подтёки глазури</label>
                    <div className="pill-options-row">
                      {DRIP_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          className={`cat-pill ${draft.dripStyle === opt.value ? "is-active" : ""}`}
                          onClick={() => {
                            setShowSlicePreview(false);
                            onUpdateDraft((prev) => ({ ...prev, dripStyle: opt.value }));
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <label className="control-label">Декор</label>
                    <div className="decor-grid">
                      {config.decor_options.map((decor) => {
                        const checked = draft.decorSlugs.includes(decor.slug);
                        return (
                          <button
                            key={decor.slug}
                            type="button"
                            className={`decor-card ${checked ? "is-selected" : ""}`}
                            onClick={() => {
                              setShowSlicePreview(false);
                              handleDecorToggle(decor.slug);
                            }}
                          >
                            <div className="decor-check">
                              {checked && <Check size={14} />}
                            </div>
                            <div className="decor-body">
                              <strong>{decor.name}</strong>
                              <small>{decor.description}</small>
                            </div>
                            <span className="decor-price">
                              {decor.price === 0 ? "0 ₽" : `+${decor.price} ₽`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="control-group">
                    <label className="control-label" htmlFor="inscription-input">
                      Надпись на торте (видна сразу на макете)
                    </label>
                    <input
                      id="inscription-input"
                      type="text"
                      maxLength={36}
                      className="craft-input"
                      placeholder="Например: 21 900 дней или Тренеру!"
                      value={draft.inscriptionText}
                      onChange={(e) => {
                        setShowSlicePreview(false);
                        onUpdateDraft((prev) => ({ ...prev, inscriptionText: e.target.value }));
                      }}
                    />
                  </div>

                  <div className="step-nav-row">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setActiveStep(1)}
                    >
                      Назад
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveStep(3)}
                    >
                      Дальше: дата и контакты
                    </button>
                  </div>
                </motion.div>
              )}

              {activeStep === 3 && (
                <motion.div
                  key="step-3"
                  className="step-panel"
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.25 }}
                >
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
                    <label className="control-label">Свой референс или эскиз (если есть)</label>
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
                        {referenceFile ? referenceFile.name : "Прикрепить фото торта"}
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
                      Пожелания к вкусу или оформлению
                    </label>
                    <textarea
                      id="order-comment"
                      rows={3}
                      className="craft-input"
                      placeholder="Например: без орехов, поменьше сахара, нужен мем с боксёрскими перчатками"
                      value={draft.comment}
                      onChange={(e) =>
                        onUpdateDraft((prev) => ({ ...prev, comment: e.target.value }))
                      }
                    />
                  </div>

                  {errorMessage && <div className="form-error-box">{errorMessage}</div>}

                  <div className="step-nav-row">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setActiveStep(2)}
                    >
                      Назад
                    </button>
                    <button
                      type="submit"
                      className="btn btn-brick"
                      disabled={isSubmitting}
                    >
                      <Send size={17} />
                      {isSubmitting ? "Отправляем..." : "Отправить заявку"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </div>

      {/* Модальное окно успешного оформления заявки */}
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
                {createdOrder.customer_name}, карточка торта уже в Django-админке и
                залогирована в консоли сервера (а в проде сразу улетает в Telegram кондитеру).
              </p>
              <div className="success-summary">
                <div>
                  <small>Торт</small>
                  <strong>
                    {createdOrder.shape_name}, {createdOrder.filling_name},{" "}
                    {Formatters.weight(createdOrder.weight_kg)}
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
