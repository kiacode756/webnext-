UPDATE "MarketPriceObservation"
SET "active" = false,
    "note" = COALESCE("note", '') || ' از محاسبه حذف شد: همان صفحه چند عدد ناسازگار برای این خدمت منتشر کرده بود.'
WHERE "sourceName" = 'وب‌افرا';

UPDATE "MarketPriceObservation"
SET "active" = false,
    "note" = COALESCE("note", '') || ' از محاسبه حذف شد: آخرین مشاهدهٔ صفحه قدیمی‌تر از سایر منابع بود و تاریخ به‌روزرسانی روشنی نداشت.'
WHERE "sourceName" = 'آنلاینر';

UPDATE "MarketPriceObservation"
SET "quoteKind" = 'RANGE',
    "minPrice" = 25000000,
    "maxPrice" = 55000000,
    "note" = 'تعرفهٔ منتشرشدهٔ سایت شرکتی وردپرسی؛ قالب آماده ۲۵ و قالب اختصاصی وردپرسی ۵۵ میلیون تومان.'
WHERE "sourceKey" = 'parsian:corporate:wordpress';

UPDATE "MarketPriceObservation"
SET "quoteKind" = 'RANGE',
    "minPrice" = 40000000,
    "maxPrice" = 65000000,
    "note" = 'تعرفهٔ منتشرشدهٔ فروشگاه وردپرسی؛ قالب آماده ۴۰ و قالب اختصاصی وردپرسی ۶۵ میلیون تومان.'
WHERE "sourceKey" = 'parsian:ecommerce:wordpress';

INSERT INTO "MarketPriceObservation"
("id","sourceKey","sourceName","sourceUrl","projectType","implementation","quoteKind","minPrice","maxPrice","sourceUpdatedAt","fetchedAt","active","note")
VALUES
('mp_afshar_landing','afshar:landing:any','افشار وب استودیو','https://afsharweb.com/','landing','any','STARTING_AT',8500000,NULL,NULL,CURRENT_TIMESTAMP,true,'قیمت شروع بستهٔ یک‌صفحه‌ای؛ این قیمت به‌تنهایی سقف یا میانهٔ بازار را مشخص نمی‌کند.')
ON CONFLICT ("sourceKey") DO UPDATE SET
  "sourceName" = EXCLUDED."sourceName",
  "sourceUrl" = EXCLUDED."sourceUrl",
  "projectType" = EXCLUDED."projectType",
  "implementation" = EXCLUDED."implementation",
  "quoteKind" = EXCLUDED."quoteKind",
  "minPrice" = EXCLUDED."minPrice",
  "maxPrice" = EXCLUDED."maxPrice",
  "active" = true,
  "note" = EXCLUDED."note";
