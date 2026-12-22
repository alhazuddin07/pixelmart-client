"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

const FAQS = [
  {
    q: "How do I download a product after purchasing it?",
    a: "After a successful payment, your order will be marked as paid. You can access your purchased digital products from your Buyer Dashboard and download them from your purchase history. Make sure you are logged in with the same account you used to purchase the product.",
  },
  {
    q: "What types of digital products can I find on PixelMart?",
    a: "PixelMart is a digital marketplace where you can explore creative and digital assets, including templates, graphics, design resources, and other downloadable products. You can browse products by category and use search and filters to find what you need.",
  },
  {
    q: "Can I sell my own digital products on PixelMart?",
    a: "Yes! You can apply through the Become a Seller page. Submit your seller application and wait for admin approval. Once approved, you can access your Seller Dashboard, upload digital products, and manage your listings.",
  },
  {
    q: "How do I purchase a digital product?",
    a: "Browse the Explore Products page, select a product, and review its details, price, description, and seller information. Click the purchase button to proceed to Stripe Checkout. After successful payment, the product will become available in your account.",
  },
  {
    q: "Which payment method does PixelMart support?",
    a: "PixelMart uses Stripe for secure online payments. You can complete your purchase through the available payment options displayed on the Stripe Checkout page. Your order status is updated after payment confirmation.",
  },
  {
    q: "Can I get a refund after purchasing a product?",
    a: "Because PixelMart sells digital products, please review the product details carefully before purchasing. If you experience a payment issue or receive a product with a problem, contact our support team with your order information so we can review your case. Refunds are subject to review and applicable policies.",
  },
  {
    q: "Can I save products for later?",
    a: "Yes! If you find a product you like, you can add it to your Wishlist by clicking the heart icon on the product card or product details page. You can access your saved products later from your Buyer Dashboard.",
  },
  {
    q: "How can I review a product?",
    a: "Customers who have successfully purchased a product can leave a review and rating from the product details page. Your feedback helps other buyers make better purchasing decisions and helps creators improve their products.",
  },
  {
    q: "How can I contact PixelMart for help?",
    a: "If you have questions about your account, purchases, downloads, or selling on PixelMart, visit our Contact page and reach out to the support team with the details of your issue.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden bg-[#05161A] px-4 py-20 sm:px-6 sm:py-24 lg:py-28">
        {/* Background (same as the 404 page) */}
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 h-64 w-64 rounded-full bg-teal-500/20 blur-[120px] md:h-96 md:w-96" />
        <div aria-hidden className="pointer-events-none absolute -right-40 top-1/3 h-64 w-64 rounded-full bg-teal-500/20 blur-[120px] md:h-96 md:w-96" />
        <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-64 w-full max-w-lg -translate-x-1/2 rounded-full bg-teal-300/10 blur-[100px]" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-teal-400/40 to-transparent" />

        <div className="relative mx-auto max-w-3xl">
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-10 text-center sm:mb-14"
          >
            <span className="inline-block rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-1.5 text-xs font-medium uppercase tracking-wider">
              <span className="bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
                FAQ
              </span>
            </span>
            <h2 className="mt-5 font-heading text-3xl text-[#F4FBFC] sm:text-4xl lg:text-5xl">
              Frequently{" "}
              <span className="bg-gradient-to-r from-teal-300 via-cyan-400 to-emerald-300 bg-clip-text text-transparent">
                asked questions
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[#94B4BC]">
              Quick answers about buying, selling and downloading on PixelMart.
            </p>
          </motion.div>

          {/* Accordion */}
          <div className="space-y-3">
            {FAQS.map((item, i) => {
              const isOpen = open === i;
              return (
                <motion.div
                  key={item.q}
                  layout
                  initial={{ opacity: 0, y: 40, scale: 0.96, filter: "blur(6px)" }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  whileHover={{ y: -3 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    type: "spring",
                    stiffness: 120,
                    damping: 18,
                    delay: i * 0.07,
                    layout: { type: "spring", stiffness: 260, damping: 30 },
                  }}
                  className={`relative overflow-hidden rounded-2xl border backdrop-blur-md transition-colors ${isOpen
                      ? "border-teal-400/40 bg-[#072027]/90 shadow-lg shadow-teal-950/40"
                      : "border-white/10 bg-[#072027]/60 hover:border-white/20"
                    }`}
                >
                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-teal-400/10 via-cyan-400/5 to-transparent"
                    animate={{ opacity: isOpen ? 1 : 0 }}
                    transition={{ duration: 0.4 }}
                  />
                  <motion.span
                    aria-hidden
                    className="absolute bottom-4 left-0 top-4 w-1 origin-center rounded-full bg-gradient-to-b from-teal-300 to-cyan-400"
                    animate={{ scaleY: isOpen ? 1 : 0, opacity: isOpen ? 1 : 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  />
                  <h3 className="relative">
                    <motion.button
                      whileTap={{ scale: 0.99 }}
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      id={`faq-button-${i}`}
                      className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-base font-medium text-[#F4FBFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 sm:px-6 sm:py-5 sm:text-lg"
                    >
                      <span className="flex items-center gap-3 sm:gap-4">
                        <span
                          className={`font-mono text-sm transition-colors ${isOpen ? "text-teal-300" : "text-[#5E7E86]"
                            }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {item.q}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 135 : 0, scale: isOpen ? 1.1 : 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 18 }}
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${isOpen
                            ? "border-teal-300/50 bg-teal-400/15 text-teal-300"
                            : "border-white/15 text-[#94B4BC]"
                          }`}
                      >
                        <Plus size={16} />
                      </motion.span>
                    </motion.button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${i}`}
                        role="region"
                        aria-labelledby={`faq-button-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1, duration: 0.3 }}
                          className="relative px-5 pb-5 text-sm leading-relaxed text-[#94B4BC] sm:px-6 sm:pb-6 sm:text-base"
                        >
                          {item.a}
                        </motion.p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}