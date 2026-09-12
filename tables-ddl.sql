CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users(
    id uuid DEFAULT gen_random_uuid(),
    name varchar(255) NOT NULL,
    email varchar(255) NOT NULL,
    password varchar(255) NOT NULL,
    role varchar(255) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id),
    CONSTRAINT users_role_check CHECK (((role)::text = ANY (ARRAY['admin'::text, 'user'::text])))
);

CREATE TABLE refresh_token(
    refresh_token TEXT NOT NULL
);

CREATE TABLE categories(
    id uuid DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id)
);

CREATE TABLE authors(
    id uuid DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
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
    FOREIGN KEY(author_id) REFERENCES authors(id),
    FOREIGN KEY(category_id) REFERENCES categories(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id)
);

CREATE TABLE wishlists(
    id uuid DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    book_id uuid NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(book_id) REFERENCES books(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id)
);

CREATE TABLE orders(
    id uuid DEFAULT gen_random_uuid(),
    total_payment INTEGER,
    payment_number TEXT,
    expired_at timestamptz,
    payment_status VARCHAR(255),
    user_id uuid NOT NULL,
    book_id uuid NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(book_id) REFERENCES books(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(id)
);