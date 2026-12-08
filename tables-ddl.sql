CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE users(
    id uuid DEFAULT gen_random_uuid(),
    name varchar(255) NOT NULL,
    email varchar(255) NOT NULL,
    password varchar(255) NOT NULL,
    role varchar(255) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id),
    CONSTRAINT users_role_check CHECK (((role)::text = ANY (ARRAY['admin'::text, 'user'::text])))
);
CREATE UNIQUE INDEX users_email_unique ON users (email);

CREATE TABLE refresh_token(
    refresh_token TEXT NOT NULL,
    expired_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(refresh_token)
);
CREATE INDEX idx_refresh_token_expired_at ON refresh_token (expired_at);

CREATE TABLE categories(
    id uuid DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id)
);

CREATE TABLE authors(
    id uuid DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id)
);

CREATE TABLE books(
    id uuid DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL,
    page INTEGER NOT NULL,
    year INTEGER NOT NULL,
    cover_url TEXT NOT NULL,
    file_url  TEXT NOT NULL,
    author_id uuid NOT NULL,
    category_id uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id),
    CONSTRAINT books_author_id_fkey FOREIGN KEY(author_id) REFERENCES authors(id),
    CONSTRAINT books_category_id_fkey FOREIGN KEY(category_id) REFERENCES categories(id)
);
CREATE INDEX idx_books_author_id ON books (author_id);
CREATE INDEX idx_books_category_id ON books (category_id);

CREATE TABLE wishlists(
    id uuid DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    book_id uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id),
    CONSTRAINT wishlists_user_id_fkey FOREIGN KEY(user_id) REFERENCES users(id),
    CONSTRAINT wishlists_book_id_fkey FOREIGN KEY(book_id) REFERENCES books(id)
);
CREATE INDEX idx_wishlists_user_id ON wishlists (user_id);
CREATE INDEX idx_wishlists_book_id ON wishlists (book_id);
CREATE UNIQUE INDEX wishlists_user_book_unique ON wishlists (user_id, book_id);

CREATE TABLE orders(
    id uuid DEFAULT gen_random_uuid(),
    total_payment INTEGER,
    payment_number TEXT,
    expired_at timestamptz,
    payment_status VARCHAR(255),
    user_id uuid NOT NULL,
    book_id uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id),
    CONSTRAINT orders_user_id_fkey FOREIGN KEY(user_id) REFERENCES users(id),
    CONSTRAINT orders_book_id_fkey FOREIGN KEY(book_id) REFERENCES books(id)
);
CREATE INDEX idx_orders_user_id ON orders (user_id);
CREATE INDEX idx_orders_book_id ON orders (book_id);

CREATE TRIGGER set_updated_at BEFORE UPDATE ON users          FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON refresh_token  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON categories     FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON authors        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON books          FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON wishlists      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON orders         FOR EACH ROW EXECUTE FUNCTION set_updated_at();
