-- CreateTable
CREATE TABLE "UserMediaRecode" (
    "id" TEXT NOT NULL,
    "usereId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,

    CONSTRAINT "UserMediaRecode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServiceMediaRecode" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,

    CONSTRAINT "ServiceMediaRecode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VariantMediaRecode" (
    "id" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,

    CONSTRAINT "VariantMediaRecode_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "UserMediaRecode" ADD CONSTRAINT "UserMediaRecode_usereId_fkey" FOREIGN KEY ("usereId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMediaRecode" ADD CONSTRAINT "UserMediaRecode_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceMediaRecode" ADD CONSTRAINT "ServiceMediaRecode_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceMediaRecode" ADD CONSTRAINT "ServiceMediaRecode_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantMediaRecode" ADD CONSTRAINT "VariantMediaRecode_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "Variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantMediaRecode" ADD CONSTRAINT "VariantMediaRecode_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
