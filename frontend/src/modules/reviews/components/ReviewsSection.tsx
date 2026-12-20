import { Quote, Star } from "lucide-react";
import { RevealBlock } from "../../../shared/components/RevealBlock";
import { ChalkTag } from "../../../shared/components/ChalkTag";
import type { ReviewItem } from "../types";

interface ReviewsSectionProps {
  reviews: ReviewItem[];
}

/**
 * Блок живых отзывов с Яндекс.Карт, 2ГИС и Telegram без стоковых портретов.
 */
export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section id="reviews" className="section-band">
      <div className="container">
        <div className="reviews-head">
          <RevealBlock>
            <span className="eyebrow">Что говорят в городе</span>
            <h2 className="section-title">
              Люди возвращаются за <em>вкусом</em>, а не за скидками
            </h2>
          </RevealBlock>
          <ChalkTag>★ 4.9 · Яндекс и 2ГИС</ChalkTag>
        </div>

        <div className="reviews-grid">
          {reviews.map((review, index) => (
            <RevealBlock key={review.id} delay={index * 0.08}>
              <article className="review-card">
                <div className="review-top">
                  <div className="review-stars" aria-label={`Оценка ${review.rating} из 5`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} size={15} fill="currentColor" />
                    ))}
                  </div>
                  <span className="review-source">{review.source_label}</span>
                </div>

                <Quote size={20} className="review-quote-icon" />
                <p className="review-text">{review.text}</p>

                <div className="review-foot">
                  <div>
                    <strong>{review.author_name}</strong>
                    <small>{review.branch_label}</small>
                  </div>
                  {review.highlight_tag && (
                    <span className="paper-tag">{review.highlight_tag}</span>
                  )}
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
