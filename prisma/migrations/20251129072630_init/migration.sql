-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Game" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "recipientName" TEXT NOT NULL,
    "openingStory" TEXT,
    "endingMessage" TEXT NOT NULL,
    "finalPassword" TEXT NOT NULL,
    "sceneImageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "taskNumber" INTEGER NOT NULL,
    "taskName" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "hints" JSONB,
    "answer" TEXT NOT NULL,
    "taskType" TEXT NOT NULL,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Item" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "itemNumber" INTEGER NOT NULL,
    "itemName" TEXT NOT NULL,
    "itemType" TEXT NOT NULL,
    "content" TEXT,
    "usage" TEXT,

    CONSTRAINT "Item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NPC" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "npcName" TEXT NOT NULL,
    "dialogueTree" JSONB NOT NULL,
    "correctPath" JSONB NOT NULL,

    CONSTRAINT "NPC_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameProgress" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "playerSessionId" TEXT NOT NULL,
    "currentTask" INTEGER NOT NULL DEFAULT 1,
    "collectedItems" JSONB NOT NULL DEFAULT '[]',
    "conversationState" JSONB,
    "puzzleSolved" BOOLEAN NOT NULL DEFAULT false,
    "finalPasswordEntered" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "gameProgressId" TEXT NOT NULL,
    "step" INTEGER NOT NULL,
    "answer" TEXT NOT NULL,
    "correct" BOOLEAN NOT NULL,
    "ip" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Game_slug_key" ON "Game"("slug");

-- CreateIndex
CREATE INDEX "Game_slug_idx" ON "Game"("slug");

-- CreateIndex
CREATE INDEX "Task_gameId_idx" ON "Task"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "Task_gameId_taskNumber_key" ON "Task"("gameId", "taskNumber");

-- CreateIndex
CREATE INDEX "Item_gameId_idx" ON "Item"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "Item_gameId_itemNumber_key" ON "Item"("gameId", "itemNumber");

-- CreateIndex
CREATE UNIQUE INDEX "NPC_taskId_key" ON "NPC"("taskId");

-- CreateIndex
CREATE INDEX "NPC_gameId_idx" ON "NPC"("gameId");

-- CreateIndex
CREATE INDEX "NPC_taskId_idx" ON "NPC"("taskId");

-- CreateIndex
CREATE INDEX "GameProgress_gameId_idx" ON "GameProgress"("gameId");

-- CreateIndex
CREATE INDEX "GameProgress_playerSessionId_idx" ON "GameProgress"("playerSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "GameProgress_gameId_playerSessionId_key" ON "GameProgress"("gameId", "playerSessionId");

-- CreateIndex
CREATE INDEX "Submission_gameId_idx" ON "Submission"("gameId");

-- CreateIndex
CREATE INDEX "Submission_gameProgressId_idx" ON "Submission"("gameProgressId");

-- CreateIndex
CREATE INDEX "Submission_timestamp_idx" ON "Submission"("timestamp");

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Item" ADD CONSTRAINT "Item_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NPC" ADD CONSTRAINT "NPC_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NPC" ADD CONSTRAINT "NPC_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameProgress" ADD CONSTRAINT "GameProgress_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_gameProgressId_fkey" FOREIGN KEY ("gameProgressId") REFERENCES "GameProgress"("id") ON DELETE CASCADE ON UPDATE CASCADE;
