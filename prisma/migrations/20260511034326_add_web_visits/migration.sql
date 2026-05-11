-- CreateTable
CREATE TABLE "web_visits" (
    "id" SERIAL NOT NULL,
    "path" VARCHAR(500),
    "ip_address" VARCHAR(45),
    "user_agent" VARCHAR(500),
    "visited_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "web_visits_pkey" PRIMARY KEY ("id")
);
