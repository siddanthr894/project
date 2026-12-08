-- =============================================================================
-- Saheli Fashion - Initial Seed SQL (7 Categories + Store Settings)
-- =============================================================================

INSERT INTO public.store_settings (
  id, store_name, alternate_name, tagline, whatsapp_number, phone_display,
  address_line, city, state, postal_code, country, map_url, business_hours,
  hero_headline, hero_subheadline, promo_banner_title, promo_banner_text,
  promo_banner_enabled, about_story, testimonials
)
VALUES (
  1,
  'SAHELI MEMSAAB FASHION',
  'Suit & Dupatta',
  'Style That Fits Your Budget',
  '916388475712',
  '+91 6388475712',
  'Chaman Ganj / Azad Ganj, Sipri Bazar',
  'Jhansi',
  'Uttar Pradesh',
  '284003',
  'India',
  'https://www.google.com/maps/search/?api=1&query=Chaman+Ganj+Azad+Ganj+Sipri+Bazar+Jhansi+Uttar+Pradesh+284003',
  NULL,
  'Timeless Ethnic Style. Everyday Affordable.',
  'Discover beautiful suits, kurtis, dupattas and everyday fashion at prices that fit your budget.',
  'Everyday & Ethnic Suit & Dupatta Collection',
  'Visit Saheli Memsaab Fashion in Chaman Ganj / Azad Ganj, Sipri Bazar, Jhansi or message us on WhatsApp to check fresh arrivals, sizes, and in-store pricing.',
  TRUE,
  'Saheli Memsaab Fashion — our neighborhood women''s readymade clothing store in Chaman Ganj / Azad Ganj, Sipri Bazar, Jhansi — is dedicated to Suit & Dupatta collections and stylish everyday essentials that fit your budget.',
  '[]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (name, slug, description, image_url, display_order, is_active)
VALUES
  ('Kurtis', 'kurtis', 'Comfortable everyday cotton, rayon, and straight-cut kurtis suited for daily wear, college, and office.', '/images/editorial/cat-kurtis.jpg', 1, TRUE),
  ('Suits', 'suits', 'Readymade salwar suits, festive kurta sets, and palazzo suit combinations in breathable fabrics.', '/images/editorial/cat-suits.jpg', 2, TRUE),
  ('Dupattas', 'dupattas', 'Lightweight chiffon, printed cotton, and border-detailed dupattas to pair with suits and kurtis.', '/images/editorial/cat-dupattas.jpg', 3, TRUE),
  ('Leggings', 'leggings', 'Stretchable churidar and ankle-length cotton-lycra leggings across versatile everyday shades.', '/images/editorial/cat-leggings.jpg', 4, TRUE),
  ('Casual Tops', 'casual-tops', 'Breezy tunics, everyday printed tops, and smart casual silhouettes for college and outings.', '/images/editorial/cat-casual-tops.jpg', 5, TRUE),
  ('Trousers', 'trousers', 'Tailored cigarette pants, wide-leg palazzos, and comfortable straight trousers for mix-and-match styling.', '/images/editorial/cat-trousers.jpg', 6, TRUE),
  ('Dress Materials', 'dress-materials', 'Unstitched three-piece suit fabrics with coordinated bottoms and dupattas ready for custom tailoring.', '/images/editorial/cat-dress-materials.jpg', 7, TRUE)
ON CONFLICT (slug) DO NOTHING;
