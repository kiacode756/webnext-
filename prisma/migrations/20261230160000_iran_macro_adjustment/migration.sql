ALTER TABLE "MarketPriceObservation"
  ADD COLUMN "baseUsdToman" DECIMAL(20,4),
  ADD COLUMN "baseCpiIndex" DECIMAL(20,4),
  ADD COLUMN "macroBaselineAt" TIMESTAMP(3);

CREATE TABLE "EconomicIndicator" (
  "id" TEXT NOT NULL,
  "value" DECIMAL(24,6) NOT NULL,
  "unit" TEXT NOT NULL,
  "sourceName" TEXT NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "referencePeriod" TEXT,
  "observedAt" TIMESTAMP(3) NOT NULL,
  "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "stale" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "EconomicIndicator_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "EconomicIndicator_fetchedAt_idx" ON "EconomicIndicator"("fetchedAt");
