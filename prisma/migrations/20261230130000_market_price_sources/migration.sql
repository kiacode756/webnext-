ALTER TABLE "PricingConfig"
ADD COLUMN "marketPositionPercent" INTEGER NOT NULL DEFAULT 100;

CREATE TABLE "MarketPriceObservation" (
    "id" TEXT NOT NULL,
    "sourceKey" TEXT NOT NULL,
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "projectType" TEXT NOT NULL,
    "implementation" TEXT NOT NULL DEFAULT 'any',
    "quoteKind" TEXT NOT NULL,
    "minPrice" BIGINT NOT NULL,
    "maxPrice" BIGINT,
    "sourceUpdatedAt" TIMESTAMP(3),
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    CONSTRAINT "MarketPriceObservation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MarketPriceObservation_sourceKey_key"
ON "MarketPriceObservation"("sourceKey");

CREATE INDEX "MarketPriceObservation_projectType_implementation_active_fetchedAt_idx"
ON "MarketPriceObservation"("projectType", "implementation", "active", "fetchedAt");

INSERT INTO "MarketPriceObservation"
("id","sourceKey","sourceName","sourceUrl","projectType","implementation","quoteKind","minPrice","maxPrice","sourceUpdatedAt","fetchedAt","active","note")
VALUES
('mp_sanjagh_corporate','sanjagh:corporate:any','سنجاق','https://sanjaghapp.com/price/%D8%B7%D8%B1%D8%A7%D8%AD%DB%8C-%D8%B3%D8%A7%DB%8C%D8%AA','corporate','any','RANGE',15000000,35000000,'2026-12-30 00:00:00',CURRENT_TIMESTAMP,true,'میانهٔ بازار اعلام‌شده بر پایهٔ پیشنهاد متخصصان؛ روش اجرا در این دسته تفکیک نشده است.'),
('mp_sanjagh_ecommerce','sanjagh:ecommerce:any','سنجاق','https://sanjaghapp.com/price/%D8%B7%D8%B1%D8%A7%D8%AD%DB%8C-%D8%B3%D8%A7%DB%8C%D8%AA','ecommerce','any','RANGE',20000000,45000000,'2026-12-30 00:00:00',CURRENT_TIMESTAMP,true,'میانهٔ بازار اعلام‌شده بر پایهٔ پیشنهاد متخصصان؛ روش اجرا در این دسته تفکیک نشده است.'),
('mp_irantarah_corporate_wp','irantarah:corporate:wordpress','ایران‌طراح','https://irantarah.com/services/web-design/pricing/','corporate','wordpress','RANGE',25000000,40000000,NULL,CURRENT_TIMESTAMP,true,'تعرفهٔ اعلامی برای وب‌سایت شرکتی وردپرسی.'),
('mp_irantarah_corporate_custom','irantarah:corporate:custom','ایران‌طراح','https://irantarah.com/services/web-design/pricing/','corporate','custom','RANGE',35000000,60000000,NULL,CURRENT_TIMESTAMP,true,'تعرفهٔ اعلامی برای وب‌سایت شرکتی اختصاصی.'),
('mp_irantarah_ecommerce_wp','irantarah:ecommerce:wordpress','ایران‌طراح','https://irantarah.com/services/web-design/pricing/','ecommerce','wordpress','RANGE',40000000,60000000,NULL,CURRENT_TIMESTAMP,true,'تعرفهٔ اعلامی برای فروشگاه وردپرسی.'),
('mp_irantarah_ecommerce_custom','irantarah:ecommerce:custom','ایران‌طراح','https://irantarah.com/services/web-design/pricing/','ecommerce','custom','RANGE',50000000,90000000,NULL,CURRENT_TIMESTAMP,true,'تعرفهٔ اعلامی برای فروشگاه اختصاصی.'),
('mp_webafra_corporate_wp','webafra:corporate:wordpress','وب‌افرا','https://webafra.com/services/site-design/website-design-tariff','corporate','wordpress','STARTING_AT',20000000,NULL,NULL,CURRENT_TIMESTAMP,true,'قیمت شروع اعلامی برای سایت شرکتی وردپرسی؛ سقف قیمت منتشر نشده است.'),
('mp_webafra_corporate_custom','webafra:corporate:custom','وب‌افرا','https://webafra.com/services/site-design/website-design-tariff','corporate','custom','STARTING_AT',90000000,NULL,NULL,CURRENT_TIMESTAMP,true,'قیمت شروع اعلامی برای سایت شرکتی اختصاصی؛ سقف قیمت منتشر نشده است.'),
('mp_webafra_ecommerce_wp','webafra:ecommerce:wordpress','وب‌افرا','https://webafra.com/services/site-design/website-design-tariff','ecommerce','wordpress','STARTING_AT',25000000,NULL,NULL,CURRENT_TIMESTAMP,true,'قیمت شروع اعلامی برای فروشگاه وردپرسی؛ سقف قیمت منتشر نشده است.'),
('mp_webafra_ecommerce_custom','webafra:ecommerce:custom','وب‌افرا','https://webafra.com/services/site-design/website-design-tariff','ecommerce','custom','STARTING_AT',150000000,NULL,NULL,CURRENT_TIMESTAMP,true,'قیمت شروع اعلامی برای فروشگاه اختصاصی؛ سقف قیمت منتشر نشده است.'),
('mp_hamantech_landing','hamantech:landing:any','هامان‌تک','https://hamantech.ir/website-design-price-1405/','landing','any','RANGE',12000000,35000000,NULL,CURRENT_TIMESTAMP,true,'بازهٔ تقریبی منتشرشده برای لندینگ اختصاصی؛ قیمت قطعی نیست.'),
('mp_onliner_landing','onliner:landing:any','آنلاینر','https://onliner.co/landing-page-design/','landing','any','RANGE',9000000,15000000,NULL,CURRENT_TIMESTAMP,true,'بازهٔ تعرفهٔ منتشرشده برای یک صفحهٔ فرود؛ صفحه در زمان بررسی در ماه قبل خزیده شده بود.'),
('mp_hamantech_webapp','hamantech:webapp:custom','هامان‌تک','https://hamantech.ir/website-design-price-1405/','webapp','custom','STARTING_AT',80000000,NULL,NULL,CURRENT_TIMESTAMP,true,'برای وب‌سایت یا سامانهٔ اختصاصی از این مبلغ به بالا؛ محدودهٔ بالایی اعلام نشده است.'),
('mp_parsian_corporate_custom','parsian:corporate:custom','پارسیان آی‌تی','https://parsianitco.com/fa/packages/','corporate','custom','RANGE',55000000,90000000,NULL,CURRENT_TIMESTAMP,true,'تعرفهٔ اعلامی توسعهٔ اختصاصی React و Node.js؛ رابط آماده تا طراحی اختصاصی.'),
('mp_parsian_corporate_wp','parsian:corporate:wordpress','پارسیان آی‌تی','https://parsianitco.com/fa/packages/','corporate','wordpress','FIXED',25000000,25000000,NULL,CURRENT_TIMESTAMP,true,'قیمت پایهٔ منتشرشده برای سایت شرکتی وردپرسی با قالب آماده.'),
('mp_parsian_ecommerce_custom','parsian:ecommerce:custom','پارسیان آی‌تی','https://parsianitco.com/fa/packages/','ecommerce','custom','RANGE',110000000,170000000,NULL,CURRENT_TIMESTAMP,true,'تعرفهٔ اعلامی فروشگاه React و Node.js؛ رابط آماده تا طراحی اختصاصی.'),
('mp_parsian_ecommerce_wp','parsian:ecommerce:wordpress','پارسیان آی‌تی','https://parsianitco.com/fa/packages/','ecommerce','wordpress','FIXED',40000000,40000000,NULL,CURRENT_TIMESTAMP,true,'قیمت پایهٔ منتشرشده برای فروشگاه وردپرسی با قالب آماده.');

INSERT INTO "PricingConfig"
("id","currencyCode","currencyLabelFa","currencyLabelEn","enabled","marketPositionPercent","updatedAt")
VALUES ('default','TOMAN','تومان','Toman',true,100,CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO UPDATE SET
  "currencyCode" = 'TOMAN',
  "currencyLabelFa" = 'تومان',
  "currencyLabelEn" = 'Toman',
  "enabled" = true,
  "marketPositionPercent" = 100,
  "updatedAt" = CURRENT_TIMESTAMP;
