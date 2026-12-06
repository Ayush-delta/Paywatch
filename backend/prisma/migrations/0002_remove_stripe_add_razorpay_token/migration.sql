-- Migration: 0002_remove_stripe_add_razorpay_token
-- Removes the leftover Stripe column and adds Razorpay token column

-- Step 1: Drop the old Stripe unique index (if it exists)
DROP INDEX IF EXISTS "PaymentMethod_stripePaymentMethodId_key";

-- Step 2: Remove the stripePaymentMethodId column
ALTER TABLE "PaymentMethod" DROP COLUMN IF EXISTS "stripePaymentMethodId";

-- Step 3: Add razorpayTokenId column
ALTER TABLE "PaymentMethod" ADD COLUMN IF NOT EXISTS "razorpayTokenId" TEXT;

-- Step 4: Add unique constraint on razorpayTokenId (only for non-null values)
CREATE UNIQUE INDEX IF NOT EXISTS "PaymentMethod_razorpayTokenId_key"
  ON "PaymentMethod"("razorpayTokenId")
  WHERE "razorpayTokenId" IS NOT NULL;

