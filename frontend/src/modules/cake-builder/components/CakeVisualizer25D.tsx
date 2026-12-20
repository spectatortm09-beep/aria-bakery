import { useMemo, useRef } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Layers, Sparkles } from "lucide-react";
import type { CakeDecorOption, CakeFilling, CakeShape, DripStyle } from "../types";

interface CakeVisualizer25DProps {
  shape: CakeShape | undefined;
  filling: CakeFilling | undefined;
  creamColor: string;
  dripStyle: DripStyle;
  activeDecors: CakeDecorOption[];
  inscriptionText: string;
  weightKg: number;
  servingsLabel: string;
  showSlicePreview: boolean;
  onToggleSlicePreview: () => void;
}

const DRIP_COLORS: Record<Exclude<DripStyle, "none">, { fill: string; highlight: string }> = {
  chocolate: { fill: "#3B2219", highlight: "#6C4332" },
  caramel: { fill: "#B86E24", highlight: "#E2A65C" },
  berry: { fill: "#8E1F36", highlight: "#C84B66" },
  white: { fill: "#F9F4EA", highlight: "#FFFFFF" },
};

/** Сдвигает яркость HEX-цвета для создания объёмной светотени 2.5D-торта. */
function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Возвращает контрастный цвет надписи в зависимости от яркости крема. */
function contrastInk(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#2C1D16";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52 ? "#FBF4EA" : "#352118";
}

/**
 * Интерактивный 2.5D-визуализатор торта с объёмной светотенью, подтёками,
 * живым декором, надписью, наклоном при движении мыши и предпросмотром разреза.
 */
export function CakeVisualizer25D({
  shape,
  filling,
  creamColor,
  dripStyle,
  activeDecors,
  inscriptionText,
  weightKg,
  servingsLabel,
  showSlicePreview,
  onToggleSlicePreview,
}: CakeVisualizer25DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), {
    stiffness: 180,
    damping: 20,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const shapeKey = shape?.shape_key ?? "round";
  const hasDecor = (key: string) => activeDecors.some((d) => d.decor_key === key);

  const palette = useMemo(
    () => ({
      top: shadeHex(creamColor, 14),
      front: creamColor,
      shadow: shadeHex(creamColor, -28),
      deepShadow: shadeHex(creamColor, -48),
      ink: contrastInk(creamColor),
    }),
    [creamColor],
  );

  // Координаты верхней поверхности зависят от геометрии выбранного формата
  const topSurfaceY =
    shapeKey === "tiered" ? 124 : shapeKey === "bento" ? 210 : shapeKey === "rectangular" ? 190 : 162;
  const topWidth = shapeKey === "tiered" ? 140 : shapeKey === "bento" ? 186 : 220;

  return (
    <div
      ref={stageRef}
      className="visualizer-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="visualizer-top-bar">
        <span className="visualizer-live-chip">
          <Sparkles size={13} />
          Живой 2.5D-превью
        </span>

        <button
          type="button"
          className={`slice-toggle-btn ${showSlicePreview ? "is-active" : ""}`}
          onClick={onToggleSlicePreview}
        >
          <Layers size={14} />
          {showSlicePreview ? "Показать торт" : "Разрез начинки"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {showSlicePreview && filling ? (
          <motion.div
            key={`slice-${filling.slug}`}
            className="slice-stage-view"
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {filling.image_url ? (
              <div className="slice-photo-frame">
                <img src={filling.image_url} alt={filling.name} className="slice-photo-img" />
                <span className="slice-photo-note">демо-фото разреза</span>
              </div>
            ) : (
              <svg viewBox="0 0 360 270" className="slice-svg" aria-label={`Схема разреза ${filling.name}`}>
                <ellipse cx="182" cy="232" rx="134" ry="18" fill="rgba(34,25,20,0.14)" />
                {/* Тарелка */}
                <ellipse cx="180" cy="222" rx="146" ry="20" fill="#FBF7F0" stroke="#D7C8B3" strokeWidth="2" />
                {/* Изометрический кусок торта */}
                <path d="M84 196 L278 196 L278 96 L84 96 Z" fill={filling.sponge_color} />
                {/* Верхняя корка крема */}
                <path d="M84 96 L278 96 L236 62 L116 62 Z" fill={creamColor} stroke={palette.shadow} strokeWidth="1.5" />
                {/* Слои крема и начинки */}
                <rect x="84" y="118" width="194" height="14" fill={filling.cream_color} />
                <rect x="84" y="132" width="194" height="10" fill={filling.accent_color} />
                <rect x="84" y="160" width="194" height="14" fill={filling.cream_color} />
                <rect x="84" y="174" width="194" height="9" fill={filling.accent_color} />
                {/* Правый торец в тени */}
                <path d="M278 96 L310 78 L310 176 L278 196 Z" fill={shadeHex(filling.sponge_color, -32)} />
                {/* Боковая обмазка кремом */}
                <path d="M74 92 L86 92 L86 198 L74 198 Z" fill={creamColor} />
                <circle cx="195" cy="76" r="10" fill={filling.accent_color} />
                <circle cx="212" cy="80" r="8" fill={filling.accent_color} opacity="0.88" />
              </svg>
            )}
            <div className="slice-caption">
              <strong>{filling.name}</strong>
              <span>{filling.flavor_profile}</span>
              <p>{filling.description}</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`cake-${shapeKey}`}
            className="cake-stage-tilt"
            style={{ rotateX, rotateY, transformPerspective: 900 }}
            initial={{ opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -10 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <svg viewBox="0 0 420 355" className="cake-svg" role="img" aria-label="Предпросмотр торта">
              <defs>
                <linearGradient id="creamSideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={palette.shadow} />
                  <stop offset="30%" stopColor={palette.top} />
                  <stop offset="68%" stopColor={palette.front} />
                  <stop offset="100%" stopColor={palette.deepShadow} />
                </linearGradient>
                <linearGradient id="standGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FDF9F2" />
                  <stop offset="100%" stopColor="#DFD2BE" />
                </linearGradient>
                <radialGradient id="topGlow" cx="38%" cy="32%" r="70%">
                  <stop offset="0%" stopColor={shadeHex(creamColor, 26)} />
                  <stop offset="100%" stopColor={palette.front} />
                </radialGradient>
              </defs>

              {/* Тень и керамическая подставка */}
              <ellipse cx="210" cy="322" rx="146" ry="20" fill="rgba(34, 25, 20, 0.14)" />
              <path d="M180 282 L240 282 L252 316 Q210 326 168 316 Z" fill="#E3D7C5" />
              <ellipse cx="210" cy="282" rx="150" ry="24" fill="url(#standGrad)" stroke="#CBBBA3" strokeWidth="2" />
              <ellipse cx="210" cy="280" rx="136" ry="18" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.5" />

              {/* ГЕОМЕТРИЯ ФОРМАТА */}
              {shapeKey === "rectangular" ? (
                <g>
                  {/* Передняя грань прямоугольного юбилейного торта */}
                  <path d="M78 190 L282 190 L282 276 L78 276 Z" fill="url(#creamSideGrad)" />
                  {/* Правая боковая грань */}
                  <path d="M282 190 L344 156 L344 244 L282 276 Z" fill={palette.deepShadow} />
                  {/* Верхняя грань */}
                  <path d="M78 190 L142 156 L344 156 L282 190 Z" fill="url(#topGlow)" stroke={palette.shadow} strokeWidth="1.2" />
                  {/* Сусальное золото / мазки по низу */}
                  {hasDecor("gold_leaf") && (
                    <g opacity="0.9">
                      <path d="M78 256 Q130 242 178 260 T282 252 L282 276 L78 276 Z" fill="#285348" opacity="0.65" />
                      <path d="M110 250 L122 246 L126 258 L112 260 Z" fill="#D5A64E" />
                      <path d="M196 258 L208 253 L210 264 L198 266 Z" fill="#D5A64E" />
                      <path d="M244 246 L256 244 L258 254 L248 255 Z" fill="#D5A64E" />
                    </g>
                  )}
                  {/* Подтёки */}
                  {dripStyle !== "none" && (
                    <path
                      d="M78 190 L282 190 L282 210 Q270 226 262 206 Q252 198 242 224 Q230 236 222 208 Q208 198 198 232 Q186 244 176 208 Q162 200 152 222 Q140 234 130 206 Q116 198 104 226 Q92 232 78 210 Z"
                      fill={DRIP_COLORS[dripStyle].fill}
                    />
                  )}
                </g>
              ) : shapeKey === "tiered" ? (
                <g>
                  {/* Нижний ярус */}
                  <path
                    d="M94 186 L94 274 A116 20 0 0 0 326 274 L326 186 Z"
                    fill="url(#creamSideGrad)"
                  />
                  <ellipse cx="210" cy="186" rx="116" ry="20" fill="url(#topGlow)" stroke={palette.shadow} strokeWidth="1" />
                  {/* Мягкая тень от верхнего яруса */}
                  <ellipse cx="210" cy="191" rx="82" ry="13" fill="rgba(34, 25, 20, 0.14)" />
                  {/* Верхний ярус */}
                  <path
                    d="M134 114 L134 188 A76 14 0 0 0 286 188 L286 114 Z"
                    fill="url(#creamSideGrad)"
                  />
                  <ellipse cx="210" cy="114" rx="76" ry="14" fill="url(#topGlow)" stroke={palette.shadow} strokeWidth="1" />

                  {hasDecor("gold_leaf") && (
                    <g opacity="0.88">
                      <path d="M94 252 Q152 268 210 250 T326 254 L326 274 A116 20 0 0 1 94 274 Z" fill="#C99B48" opacity="0.28" />
                      <circle cx="145" cy="252" r="5" fill="#D4A650" />
                      <circle cx="268" cy="248" r="6" fill="#D4A650" />
                      <circle cx="222" cy="176" r="4" fill="#D4A650" />
                    </g>
                  )}

                  {dripStyle !== "none" && (
                    <path
                      d="M134 114 A76 14 0 0 0 286 114 L286 134 Q276 148 268 128 Q256 122 248 148 Q236 156 228 128 Q214 122 206 152 Q194 160 186 130 Q172 124 164 146 Q150 152 134 134 Z"
                      fill={DRIP_COLORS[dripStyle].fill}
                    />
                  )}
                </g>
              ) : (
                <g>
                  {/* Круглый или бенто-торт */}
                  <path
                    d={
                      shapeKey === "bento"
                        ? "M112 202 L112 272 A98 18 0 0 0 308 272 L308 202 Z"
                        : "M96 156 L96 274 A114 21 0 0 0 324 274 L324 156 Z"
                    }
                    fill="url(#creamSideGrad)"
                  />
                  {/* Мазки снизу и сусальное золото */}
                  {hasDecor("gold_leaf") && (
                    <g>
                      <path
                        d={
                          shapeKey === "bento"
                            ? "M112 252 Q160 238 210 258 T308 248 L308 272 A98 18 0 0 1 112 272 Z"
                            : "M96 244 Q152 224 210 250 T324 238 L324 274 A114 21 0 0 1 96 274 Z"
                        }
                        fill="#275C54"
                        opacity="0.7"
                      />
                      <path d="M136 254 L148 246 L154 258 L140 262 Z" fill="#D5A64E" />
                      <path d="M214 248 L228 242 L232 254 L218 258 Z" fill="#D5A64E" />
                      <path d="M276 240 L289 235 L292 246 L278 249 Z" fill="#D5A64E" />
                    </g>
                  )}

                  {/* Верхняя плоскость крема */}
                  <ellipse
                    cx="210"
                    cy={shapeKey === "bento" ? 202 : 156}
                    rx={shapeKey === "bento" ? 98 : 114}
                    ry={shapeKey === "bento" ? 18 : 21}
                    fill="url(#topGlow)"
                    stroke={palette.shadow}
                    strokeWidth="1.2"
                  />

                  {/* Подтёки глазури */}
                  {dripStyle !== "none" && (
                    <g>
                      <path
                        d={
                          shapeKey === "bento"
                            ? "M112 202 A98 18 0 0 0 308 202 L308 220 Q296 238 286 216 Q272 206 260 234 Q246 244 236 216 Q220 206 210 242 Q196 252 184 216 Q168 208 156 232 Q142 242 132 216 Q120 210 112 224 Z"
                            : "M96 156 A114 21 0 0 0 324 156 L324 184 Q310 208 298 178 Q284 168 272 206 Q258 220 246 180 Q230 168 216 218 Q202 230 190 182 Q174 170 160 206 Q146 216 134 178 Q120 168 108 196 Q100 202 96 184 Z"
                        }
                        fill={DRIP_COLORS[dripStyle].fill}
                      />
                      <ellipse
                        cx="158"
                        cy={shapeKey === "bento" ? 222 : 196}
                        rx="3"
                        ry="7"
                        fill={DRIP_COLORS[dripStyle].highlight}
                        opacity="0.55"
                      />
                      <ellipse
                        cx="216"
                        cy={shapeKey === "bento" ? 230 : 206}
                        rx="3.5"
                        ry="9"
                        fill={DRIP_COLORS[dripStyle].highlight}
                        opacity="0.5"
                      />
                    </g>
                  )}
                </g>
              )}

              {/* ДЕКОР: Атласные бантики (кокет-тренд) */}
              {hasDecor("ribbons") && (
                <g transform={`translate(210, ${shapeKey === "bento" ? 230 : shapeKey === "tiered" ? 220 : 208})`}>
                  {[-62, 0, 62].map((dx) => (
                    <g key={dx} transform={`translate(${dx}, ${dx === 0 ? 8 : 0})`}>
                      <path d="M0 0 C-14 -12 -20 4 -2 6 Z" fill="#9E202E" />
                      <path d="M0 0 C14 -12 20 4 2 6 Z" fill="#B52B3B" />
                      <path d="M-2 5 L-9 26 L-4 24 L0 8 Z" fill="#8C1A26" />
                      <path d="M2 5 L9 26 L4 24 L0 8 Z" fill="#9E202E" />
                      <circle cx="0" cy="3" r="3.5" fill="#7D1420" />
                    </g>
                  ))}
                </g>
              )}

              {/* ДЕКОР: Свежие ягоды и мята */}
              {hasDecor("berries") && (
                <g transform={`translate(210, ${topSurfaceY - 12})`}>
                  {/* Листья мяты */}
                  <ellipse cx="-48" cy="2" rx="14" ry="6" fill="#3D6B4F" transform="rotate(-24 -48 2)" />
                  <ellipse cx="-18" cy="-8" rx="12" ry="5" fill="#4C7F5D" transform="rotate(18 -18 -8)" />
                  <ellipse cx="42" cy="-2" rx="13" ry="5.5" fill="#3D6B4F" transform="rotate(28 42 -2)" />
                  {/* Голубика и малина */}
                  <circle cx="-38" cy="-3" r="9.5" fill="#2A3A5E" />
                  <circle cx="-41" cy="-6" r="2.8" fill="#6F86B8" opacity="0.65" />
                  <circle cx="-24" cy="2" r="8.5" fill="#23304F" />
                  <circle cx="-10" cy="-3" r="10" fill="#B3223F" />
                  <circle cx="-13" cy="-6" r="2.6" fill="#E96B84" opacity="0.65" />
                  <circle cx="8" cy="-7" r="8.5" fill="#2A3A5E" />
                  <circle cx="24" cy="-2" r="10" fill="#9E1B37" />
                  <circle cx="38" cy="4" r="8" fill="#23304F" />
                </g>
              )}

              {/* ДЕКОР: Макаронс полукругом */}
              {hasDecor("macarons") && (
                <g transform={`translate(210, ${topSurfaceY - 10})`}>
                  {[
                    { x: -46, y: 1, c: "#E097A1" },
                    { x: -24, y: -6, c: "#A4B888" },
                    { x: 0, y: -9, c: "#E7C472" },
                    { x: 24, y: -5, c: "#C7A7C7" },
                  ].map((m) => (
                    <g key={m.x} transform={`translate(${m.x}, ${m.y}) rotate(-8)`}>
                      <ellipse cx="0" cy="-3" rx="11" ry="6" fill={m.c} />
                      <rect x="-11" y="-1" width="22" height="3.2" rx="1.6" fill="#FBF5EC" />
                      <ellipse cx="0" cy="4" rx="11" ry="5" fill={shadeHex(m.c, -18)} />
                    </g>
                  ))}
                </g>
              )}

              {/* ДЕКОР: Живые цветы (пыльная роза + эвкалипт) */}
              {hasDecor("flowers") && (
                <g transform={`translate(${shapeKey === "tiered" ? 236 : 244}, ${shapeKey === "tiered" ? 168 : topSurfaceY - 6})`}>
                  <ellipse cx="14" cy="14" rx="14" ry="6" fill="#6D8674" transform="rotate(24 14 14)" />
                  <ellipse cx="-24" cy="6" rx="13" ry="5.5" fill="#7D9684" transform="rotate(-22 -24 6)" />
                  <circle cx="-4" cy="-2" r="15" fill="#C98D8B" />
                  <circle cx="-4" cy="-2" r="10" fill="#D9A3A0" />
                  <circle cx="-4" cy="-2" r="5" fill="#B56E6D" />
                  <circle cx="14" cy="6" r="11" fill="#D7A1A0" />
                  <circle cx="14" cy="6" r="6" fill="#BC7979" />
                </g>
              )}

              {/* ДЕКОР: Индивидуальный рисунок / юмор */}
              {hasDecor("custom_art") && (
                <g transform={`translate(${topSurfaceY > 180 ? 150 : 158}, ${topSurfaceY + 26})`}>
                  <path
                    d="M0 -8 L2.5 -2.5 L8.5 -2 L4 2 L5.5 8 L0 4.5 L-5.5 8 L-4 2 L-8.5 -2 L-2.5 -2.5 Z"
                    fill="#9C3D28"
                  />
                </g>
              )}

              {/* ЖИВАЯ НАДПИСЬ НА ТОРТЕ (если сверху макаронс/ягоды — опускаем на передний бортик без наложений) */}
              {inscriptionText.trim() && (() => {
                const topIsBusy = hasDecor("macarons") || hasDecor("berries");
                const textY = topIsBusy
                  ? shapeKey === "rectangular"
                    ? 236
                    : shapeKey === "tiered"
                      ? 162
                      : shapeKey === "bento"
                        ? 244
                        : 224
                  : shapeKey === "rectangular"
                    ? 182
                    : shapeKey === "tiered"
                      ? 120
                      : shapeKey === "bento"
                        ? 208
                        : 162;
                return (
                  <text
                    x={shapeKey === "rectangular" ? 180 : 210}
                    y={textY}
                    textAnchor="middle"
                    fill={palette.ink}
                    style={{
                      fontFamily: "var(--font-chalk)",
                      fontSize: inscriptionText.length > 18 ? 16 : shapeKey === "tiered" ? 17 : 21,
                      fontWeight: 700,
                      letterSpacing: "0.01em",
                    }}
                  >
                    {inscriptionText.slice(0, topWidth > 180 ? 28 : 20)}
                  </text>
                );
              })()}
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Нижняя панель характеристик под тортом */}
      <div className="visualizer-footer">
        <div>
          <small>Формат</small>
          <strong>{shape?.name ?? "—"}</strong>
        </div>
        <div>
          <small>Вес</small>
          <strong>{weightKg.toFixed(1).replace(".", ",")} кг</strong>
        </div>
        <div>
          <small>Порции</small>
          <strong>{servingsLabel}</strong>
        </div>
        <div>
          <small>Начинка</small>
          <strong>{filling?.name ?? "—"}</strong>
        </div>
      </div>
    </div>
  );
}
