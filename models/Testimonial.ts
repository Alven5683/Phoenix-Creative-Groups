import { Schema, models, model, type Model } from "mongoose";

export interface ITestimonial {
  name: string;
  role: string;
  image?: string;
  quote: string;
  rating: number;
  approved: boolean;
  rejected: boolean;
  createdAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>({
  name: { type: String, required: true },
  role: { type: String, required: true },
  image: { type: String, default: "" },
  quote: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, required: true, default: 5 },
  approved: { type: Boolean, default: false },
  rejected: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default (models.Testimonial as Model<ITestimonial>) || model<ITestimonial>("Testimonial", TestimonialSchema);
