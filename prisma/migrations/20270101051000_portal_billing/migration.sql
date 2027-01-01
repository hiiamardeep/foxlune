-- CreateEnum
CREATE TYPE "DocumentKind" AS ENUM ('Quote', 'Invoice');

-- CreateEnum
CREATE TYPE "DocumentState" AS ENUM ('Draft', 'Issued', 'Accepted', 'Declined', 'Paid', 'Void');

-- CreateTable
CREATE TABLE "ClientAccess" (
    "enquiryId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClientAccess_pkey" PRIMARY KEY ("enquiryId")
);

-- CreateTable
CREATE TABLE "BillingDocument" (
    "id" TEXT NOT NULL,
    "number" SERIAL NOT NULL,
    "enquiryId" TEXT NOT NULL,
    "kind" "DocumentKind" NOT NULL,
    "status" "DocumentState" NOT NULL DEFAULT 'Draft',
    "title" VARCHAR(150) NOT NULL,
    "items" JSONB NOT NULL,
    "notes" TEXT NOT NULL,
    "dueDate" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "issuedAt" TIMESTAMP(3),
    "decidedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "quoteId" TEXT,

    CONSTRAINT "BillingDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClientAccess_tokenHash_key" ON "ClientAccess"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "BillingDocument_number_key" ON "BillingDocument"("number");

-- CreateIndex
CREATE UNIQUE INDEX "BillingDocument_quoteId_key" ON "BillingDocument"("quoteId");

-- CreateIndex
CREATE INDEX "BillingDocument_enquiryId_createdAt_idx" ON "BillingDocument"("enquiryId", "createdAt");

-- AddForeignKey
ALTER TABLE "ClientAccess" ADD CONSTRAINT "ClientAccess_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "Enquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingDocument" ADD CONSTRAINT "BillingDocument_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "Enquiry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingDocument" ADD CONSTRAINT "BillingDocument_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "BillingDocument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
