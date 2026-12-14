-- Phase 74.5: the last serial number given for a serial-number question on a form.
CREATE TABLE "FormSerial" (
    "tenantId" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "fieldKey" TEXT NOT NULL,
    "last" INTEGER NOT NULL,

    CONSTRAINT "FormSerial_pkey" PRIMARY KEY ("tenantId", "formId", "fieldKey")
);
