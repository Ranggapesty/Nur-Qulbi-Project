-- Add landing page content fields to the single business profile row.
ALTER TABLE business_profile ADD COLUMN history_text TEXT;
ALTER TABLE business_profile ADD COLUMN established_year INTEGER;
ALTER TABLE business_profile ADD COLUMN owner_name TEXT;
ALTER TABLE business_profile ADD COLUMN owner_title TEXT;
ALTER TABLE business_profile ADD COLUMN owner_message TEXT;
ALTER TABLE business_profile ADD COLUMN owner_photo_url TEXT;

-- Timeline milestones (sejarah usaha)
CREATE TABLE timeline_events (
    id TEXT NOT NULL,
    year INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL,

    CONSTRAINT timeline_events_pkey PRIMARY KEY (id)
);

-- Certificates & legal documents
CREATE TABLE certificates (
    id TEXT NOT NULL,
    title TEXT NOT NULL,
    issuer TEXT,
    issued_year INTEGER,
    image_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL,

    CONSTRAINT certificates_pkey PRIMARY KEY (id)
);

-- Customer testimonials
CREATE TABLE testimonials (
    id TEXT NOT NULL,
    name TEXT NOT NULL,
    event TEXT,
    rating INTEGER NOT NULL DEFAULT 5,
    message TEXT NOT NULL,
    photo_url TEXT,
    is_published BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL,

    CONSTRAINT testimonials_pkey PRIMARY KEY (id)
);

-- Frequently asked questions
CREATE TABLE faqs (
    id TEXT NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL,

    CONSTRAINT faqs_pkey PRIMARY KEY (id)
);

-- Prospective buyer inquiries (leads)
CREATE TABLE inquiries (
    id TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    product_name TEXT,
    quantity INTEGER,
    event_date TEXT,
    message TEXT,
    source TEXT NOT NULL DEFAULT 'landing',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL,

    CONSTRAINT inquiries_pkey PRIMARY KEY (id)
);

-- CreateIndex
CREATE INDEX timeline_events_sort_order_idx ON timeline_events(sort_order);
CREATE INDEX certificates_sort_order_idx ON certificates(sort_order);
CREATE INDEX testimonials_is_published_sort_order_idx ON testimonials(is_published, sort_order);
CREATE INDEX faqs_sort_order_idx ON faqs(sort_order);
CREATE INDEX inquiries_status_created_at_idx ON inquiries(status, created_at);
