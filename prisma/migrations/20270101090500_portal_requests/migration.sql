CREATE TABLE "PortalRequest" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "project" VARCHAR(160) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PortalRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PortalRequest_email_key" ON "PortalRequest"("email");
CREATE INDEX "PortalRequest_createdAt_idx" ON "PortalRequest"("createdAt");
