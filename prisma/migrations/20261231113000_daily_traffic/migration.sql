-- CreateTable
CREATE TABLE "DailyTraffic" (
    "day" DATE NOT NULL,
    "path" TEXT NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 0,
    "quoteClicks" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "DailyTraffic_pkey" PRIMARY KEY ("day","path")
);
