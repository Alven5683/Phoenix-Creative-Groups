import Avatar from "@/components/Avatar";
import Carousel from "@/components/Carousel";
import Stars from "@/components/Stars";
import { getTestimonials } from "@/lib/content";

/** Renders nothing until there is at least one approved testimonial, so the page never shows an empty shelf. */
export default async function Testimonials() {
  const testimonials = await getTestimonials();
  if (!testimonials.available || testimonials.data.length === 0) return null;

  return (
    <section aria-labelledby="testimonials-title" className="section pb-0!">
      <h2 id="testimonials-title" className="page text-title-1">
        In our clients&rsquo; words.
      </h2>
      <div className="mt-7">
        <Carousel label="Testimonials">
          {testimonials.data.map(({ _id, name, role, quote, image, rating }) => (
            <li key={_id} className="glass flex w-[min(24rem,84vw)] flex-col p-6 sm:p-7">
              <Stars rating={rating} />
              <blockquote className="mb-8 mt-5 line-clamp-[9] text-body">{quote}</blockquote>
              <div className="mt-auto flex items-center gap-3">
                <Avatar src={image} name={name} />
                <div className="text-callout">
                  <p className="font-semibold">{name}</p>
                  <p className="font-mono text-xs text-label-2">{role}</p>
                </div>
              </div>
            </li>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
