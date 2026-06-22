-- CreateTable
CREATE TABLE "DestinationPoint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_TripEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "materialTypeId" TEXT NOT NULL,
    "routeTemplateId" TEXT,
    "destinationPointId" TEXT,
    "toPoint" TEXT NOT NULL DEFAULT '',
    "tripCount" INTEGER NOT NULL,
    "earnedAmount" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TripEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TripEntry_materialTypeId_fkey" FOREIGN KEY ("materialTypeId") REFERENCES "MaterialType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TripEntry_routeTemplateId_fkey" FOREIGN KEY ("routeTemplateId") REFERENCES "RouteTemplate" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "TripEntry_destinationPointId_fkey" FOREIGN KEY ("destinationPointId") REFERENCES "DestinationPoint" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

INSERT INTO "new_TripEntry" ("id", "userId", "date", "materialTypeId", "routeTemplateId", "toPoint", "tripCount", "earnedAmount", "createdAt")
SELECT "id", "userId", "date", "materialTypeId", "routeTemplateId", COALESCE("destination", ''), "tripCount", "earnedAmount", "createdAt" FROM "TripEntry";

DROP TABLE "TripEntry";
ALTER TABLE "new_TripEntry" RENAME TO "TripEntry";

CREATE TABLE "new_RouteTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "fromPoint" TEXT NOT NULL,
    "materialTypeId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "RouteTemplate_materialTypeId_fkey" FOREIGN KEY ("materialTypeId") REFERENCES "MaterialType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

INSERT INTO "new_RouteTemplate" ("id", "name", "fromPoint", "materialTypeId", "active")
SELECT "id", "name", "fromPoint", "materialTypeId", "active" FROM "RouteTemplate";

DROP TABLE "RouteTemplate";
ALTER TABLE "new_RouteTemplate" RENAME TO "RouteTemplate";

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
