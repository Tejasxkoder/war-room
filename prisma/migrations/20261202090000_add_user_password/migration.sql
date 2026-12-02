-- Add a password hash to the seeded demo account.
ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT;
