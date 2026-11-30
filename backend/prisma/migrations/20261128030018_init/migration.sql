-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'ADMIN');

-- CreateEnum
CREATE TYPE "OAuthProvider" AS ENUM ('GOOGLE');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "PwaStartPage" AS ENUM ('LAST_OPENED', 'DASHBOARD', 'LIGHT_JOURNEY');

-- CreateEnum
CREATE TYPE "AmalanCategory" AS ENUM ('SHALAT', 'DZIKIR', 'TILAWAH', 'PUASA', 'SEDEKAH', 'HAFALAN');

-- CreateEnum
CREATE TYPE "AmalanTargetType" AS ENUM ('CHECK', 'COUNT');

-- CreateEnum
CREATE TYPE "KabarHatiMood" AS ENUM ('FAR', 'SCATTERED', 'PRESENT', 'DEEPLY_PRESENT');

-- CreateEnum
CREATE TYPE "TadabburVisibility" AS ENUM ('PRIVATE', 'PUBLIC');

-- CreateEnum
CREATE TYPE "TadabburStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "ArticleStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'NEEDS_REVISION');

-- CreateEnum
CREATE TYPE "StarSourceType" AS ENUM ('LIGHT_JOURNEY_DAILY', 'LIGHT_JOURNEY_WEEKLY', 'TADABBUR_PUBLIC', 'ARTICLE_PUBLISHED', 'REDEEM_EBOOK', 'REDEEM_COURSE', 'REDEEM_PRODUCT');

-- CreateEnum
CREATE TYPE "LeaderboardCategory" AS ENUM ('LIGHT_JOURNEY', 'ARTICLE', 'TADABBUR');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('PENDING', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ProductType" AS ENUM ('PHYSICAL', 'EBOOK', 'COURSE_BUNDLE', 'CARD_DECK');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('MIDTRANS', 'STARS');

-- CreateEnum
CREATE TYPE "CardDeckType" AS ENUM ('HOTD', 'EMYA');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'MEMBER',
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "oauth_accounts" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "provider" "OAuthProvider" NOT NULL,
    "provider_account_id" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "oauth_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "revoked_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "full_name" TEXT NOT NULL,
    "username" TEXT,
    "gender" "Gender",
    "avatar_url" TEXT,
    "whatsapp" TEXT,
    "birth_date" DATE,
    "origin_city" TEXT,
    "current_city" TEXT,
    "bio" VARCHAR(500),
    "is_public_author" BOOLEAN NOT NULL DEFAULT false,
    "author_slug" TEXT,
    "social_links" JSONB,
    "pwa_start_page" "PwaStartPage" NOT NULL DEFAULT 'DASHBOARD',
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_settings" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "prayer_city_id" TEXT NOT NULL DEFAULT '1301',
    "prayer_city_name" TEXT NOT NULL DEFAULT 'Kota Jakarta',
    "daily_lesson_goal" INTEGER NOT NULL DEFAULT 1,
    "email_course_updates" BOOLEAN NOT NULL DEFAULT true,
    "email_new_materials" BOOLEAN NOT NULL DEFAULT true,
    "email_transactions" BOOLEAN NOT NULL DEFAULT true,
    "email_weekly_summary" BOOLEAN NOT NULL DEFAULT true,
    "email_promos" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amalan_templates" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "category" "AmalanCategory" NOT NULL,
    "target_type" "AmalanTargetType" NOT NULL DEFAULT 'CHECK',
    "target_link" TEXT,
    "is_default" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "amalan_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_amalans" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "template_id" UUID,
    "custom_title" TEXT NOT NULL,
    "category" "AmalanCategory" NOT NULL,
    "target_type" "AmalanTargetType" NOT NULL DEFAULT 'CHECK',
    "target_link" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_amalans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_amalan_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "user_amalan_id" UUID NOT NULL,
    "date_gregorian" DATE NOT NULL,
    "date_hijri" TEXT NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "completed_at" TIMESTAMPTZ,

    CONSTRAINT "daily_amalan_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "menstruation_cycles" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "menstruation_cycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kabar_hati_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "date_gregorian" DATE NOT NULL,
    "mood" "KabarHatiMood" NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kabar_hati_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "taakhi_groups" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "invite_code" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "taakhi_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "taakhi_members" (
    "id" UUID NOT NULL,
    "group_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "joined_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "taakhi_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "memorization_ranges" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "surah_number" INTEGER NOT NULL,
    "start_ayah" INTEGER NOT NULL,
    "end_ayah" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "memorization_ranges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "murajaah_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "range_id" UUID NOT NULL,
    "reviewed_date" DATE NOT NULL,
    "reviewed_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "murajaah_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tadabbur_entries" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "ayah_refs" JSONB NOT NULL,
    "content" TEXT NOT NULL,
    "what_to_carry" VARCHAR(2000),
    "visibility" "TadabburVisibility" NOT NULL DEFAULT 'PRIVATE',
    "status" "TadabburStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "tadabbur_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "articles" (
    "id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "excerpt" VARCHAR(300) NOT NULL,
    "content" TEXT NOT NULL,
    "cover_url" TEXT,
    "tags" TEXT[],
    "is_official" BOOLEAN NOT NULL DEFAULT false,
    "status" "ArticleStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewer_note" TEXT,
    "published_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "star_ledgers" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "amount" INTEGER NOT NULL,
    "source_type" "StarSourceType" NOT NULL,
    "reference_id" TEXT NOT NULL,
    "month_key" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "star_ledgers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leaderboard_opt_ins" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "month_key" TEXT NOT NULL,
    "category" "LeaderboardCategory" NOT NULL,
    "is_visible" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "leaderboard_opt_ins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievements" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 0,
    "icon_name" TEXT NOT NULL,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_achievements" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "achievement_id" UUID NOT NULL,
    "unlocked_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "courses" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "price_idr" INTEGER NOT NULL DEFAULT 0,
    "price_stars" INTEGER,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course_lessons" (
    "id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT,
    "video_url" TEXT,
    "duration_minutes" INTEGER NOT NULL DEFAULT 0,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_free_preview" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "course_lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrollments" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "enrolled_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_progresses" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "lesson_id" UUID NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "completed_at" TIMESTAMPTZ,

    CONSTRAINT "lesson_progresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificates" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "certificate_code" TEXT NOT NULL,
    "issued_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "banner_url" TEXT,
    "is_online" BOOLEAN NOT NULL DEFAULT false,
    "location" TEXT,
    "start_date" TIMESTAMPTZ NOT NULL,
    "end_date" TIMESTAMPTZ NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_quotas" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "meeting_point_name" TEXT NOT NULL,
    "max_quota" INTEGER NOT NULL,
    "price_idr" INTEGER NOT NULL,

    CONSTRAINT "event_quotas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_tickets" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "quota_id" UUID NOT NULL,
    "buyer_id" UUID NOT NULL,
    "owner_id" UUID,
    "participant_name" TEXT NOT NULL,
    "participant_whatsapp" TEXT NOT NULL,
    "ticket_code" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" "ProductType" NOT NULL,
    "image_url" TEXT,
    "price_idr" INTEGER NOT NULL,
    "price_stars" INTEGER,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "order_code" TEXT NOT NULL,
    "total_idr" INTEGER NOT NULL DEFAULT 0,
    "total_stars" INTEGER NOT NULL DEFAULT 0,
    "payment_method" "PaymentMethod" NOT NULL,
    "midtrans_snap_url" TEXT,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paid_at" TIMESTAMPTZ,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "price_idr" INTEGER NOT NULL,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qr_cards" (
    "id" UUID NOT NULL,
    "deck_type" "CardDeckType" NOT NULL,
    "card_number" INTEGER NOT NULL,
    "qr_token_hash" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "reflection_content" TEXT NOT NULL,

    CONSTRAINT "qr_cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_unlocked_cards" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "card_id" UUID NOT NULL,
    "unlocked_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_unlocked_cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "oauth_accounts_provider_provider_account_id_key" ON "oauth_accounts"("provider", "provider_account_id");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_user_id_key" ON "profiles"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_username_key" ON "profiles"("username");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_author_slug_key" ON "profiles"("author_slug");

-- CreateIndex
CREATE UNIQUE INDEX "user_settings_user_id_key" ON "user_settings"("user_id");

-- CreateIndex
CREATE INDEX "user_amalans_user_id_is_active_idx" ON "user_amalans"("user_id", "is_active");

-- CreateIndex
CREATE INDEX "daily_amalan_logs_user_id_date_gregorian_idx" ON "daily_amalan_logs"("user_id", "date_gregorian");

-- CreateIndex
CREATE UNIQUE INDEX "daily_amalan_logs_user_id_user_amalan_id_date_gregorian_key" ON "daily_amalan_logs"("user_id", "user_amalan_id", "date_gregorian");

-- CreateIndex
CREATE INDEX "menstruation_cycles_user_id_start_date_idx" ON "menstruation_cycles"("user_id", "start_date");

-- CreateIndex
CREATE UNIQUE INDEX "kabar_hati_logs_user_id_date_gregorian_key" ON "kabar_hati_logs"("user_id", "date_gregorian");

-- CreateIndex
CREATE UNIQUE INDEX "taakhi_groups_invite_code_key" ON "taakhi_groups"("invite_code");

-- CreateIndex
CREATE UNIQUE INDEX "taakhi_members_group_id_user_id_key" ON "taakhi_members"("group_id", "user_id");

-- CreateIndex
CREATE INDEX "memorization_ranges_user_id_idx" ON "memorization_ranges"("user_id");

-- CreateIndex
CREATE INDEX "murajaah_logs_user_id_reviewed_date_idx" ON "murajaah_logs"("user_id", "reviewed_date");

-- CreateIndex
CREATE UNIQUE INDEX "murajaah_logs_user_id_range_id_reviewed_date_key" ON "murajaah_logs"("user_id", "range_id", "reviewed_date");

-- CreateIndex
CREATE INDEX "tadabbur_entries_user_id_status_idx" ON "tadabbur_entries"("user_id", "status");

-- CreateIndex
CREATE INDEX "tadabbur_entries_visibility_status_created_at_idx" ON "tadabbur_entries"("visibility", "status", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "articles_slug_key" ON "articles"("slug");

-- CreateIndex
CREATE INDEX "articles_status_published_at_idx" ON "articles"("status", "published_at");

-- CreateIndex
CREATE INDEX "articles_author_id_idx" ON "articles"("author_id");

-- CreateIndex
CREATE UNIQUE INDEX "star_ledgers_reference_id_key" ON "star_ledgers"("reference_id");

-- CreateIndex
CREATE INDEX "star_ledgers_user_id_month_key_idx" ON "star_ledgers"("user_id", "month_key");

-- CreateIndex
CREATE INDEX "star_ledgers_month_key_source_type_idx" ON "star_ledgers"("month_key", "source_type");

-- CreateIndex
CREATE UNIQUE INDEX "leaderboard_opt_ins_user_id_month_key_category_key" ON "leaderboard_opt_ins"("user_id", "month_key", "category");

-- CreateIndex
CREATE UNIQUE INDEX "achievements_code_key" ON "achievements"("code");

-- CreateIndex
CREATE UNIQUE INDEX "user_achievements_user_id_achievement_id_key" ON "user_achievements"("user_id", "achievement_id");

-- CreateIndex
CREATE UNIQUE INDEX "courses_slug_key" ON "courses"("slug");

-- CreateIndex
CREATE INDEX "course_lessons_course_id_sort_order_idx" ON "course_lessons"("course_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "enrollments_user_id_course_id_key" ON "enrollments"("user_id", "course_id");

-- CreateIndex
CREATE UNIQUE INDEX "lesson_progresses_user_id_lesson_id_key" ON "lesson_progresses"("user_id", "lesson_id");

-- CreateIndex
CREATE UNIQUE INDEX "certificates_certificate_code_key" ON "certificates"("certificate_code");

-- CreateIndex
CREATE UNIQUE INDEX "certificates_user_id_course_id_key" ON "certificates"("user_id", "course_id");

-- CreateIndex
CREATE UNIQUE INDEX "events_slug_key" ON "events"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "event_tickets_ticket_code_key" ON "event_tickets"("ticket_code");

-- CreateIndex
CREATE INDEX "event_tickets_buyer_id_idx" ON "event_tickets"("buyer_id");

-- CreateIndex
CREATE INDEX "event_tickets_owner_id_idx" ON "event_tickets"("owner_id");

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_code_key" ON "orders"("order_code");

-- CreateIndex
CREATE INDEX "orders_user_id_idx" ON "orders"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "qr_cards_qr_token_hash_key" ON "qr_cards"("qr_token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "qr_cards_deck_type_card_number_key" ON "qr_cards"("deck_type", "card_number");

-- CreateIndex
CREATE UNIQUE INDEX "user_unlocked_cards_user_id_card_id_key" ON "user_unlocked_cards"("user_id", "card_id");

-- CreateIndex
CREATE INDEX "notifications_user_id_is_read_idx" ON "notifications"("user_id", "is_read");

-- AddForeignKey
ALTER TABLE "oauth_accounts" ADD CONSTRAINT "oauth_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_amalans" ADD CONSTRAINT "user_amalans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_amalans" ADD CONSTRAINT "user_amalans_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "amalan_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_amalan_logs" ADD CONSTRAINT "daily_amalan_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_amalan_logs" ADD CONSTRAINT "daily_amalan_logs_user_amalan_id_fkey" FOREIGN KEY ("user_amalan_id") REFERENCES "user_amalans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menstruation_cycles" ADD CONSTRAINT "menstruation_cycles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kabar_hati_logs" ADD CONSTRAINT "kabar_hati_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "taakhi_members" ADD CONSTRAINT "taakhi_members_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "taakhi_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "taakhi_members" ADD CONSTRAINT "taakhi_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memorization_ranges" ADD CONSTRAINT "memorization_ranges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "murajaah_logs" ADD CONSTRAINT "murajaah_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "murajaah_logs" ADD CONSTRAINT "murajaah_logs_range_id_fkey" FOREIGN KEY ("range_id") REFERENCES "memorization_ranges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tadabbur_entries" ADD CONSTRAINT "tadabbur_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "star_ledgers" ADD CONSTRAINT "star_ledgers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboard_opt_ins" ADD CONSTRAINT "leaderboard_opt_ins_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "achievements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_lessons" ADD CONSTRAINT "course_lessons_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_progresses" ADD CONSTRAINT "lesson_progresses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_progresses" ADD CONSTRAINT "lesson_progresses_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "course_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_quotas" ADD CONSTRAINT "event_quotas_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_tickets" ADD CONSTRAINT "event_tickets_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_tickets" ADD CONSTRAINT "event_tickets_quota_id_fkey" FOREIGN KEY ("quota_id") REFERENCES "event_quotas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_tickets" ADD CONSTRAINT "event_tickets_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_tickets" ADD CONSTRAINT "event_tickets_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_unlocked_cards" ADD CONSTRAINT "user_unlocked_cards_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_unlocked_cards" ADD CONSTRAINT "user_unlocked_cards_card_id_fkey" FOREIGN KEY ("card_id") REFERENCES "qr_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
