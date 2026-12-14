create table if not exists sessao (
    id text primary key,
    usuario text not null references "user"(id) on delete cascade,
    assunto text not null,
    titulo text not null,
    termos jsonb not null default '[]'::jsonb,
    criado_em timestamptz not null default now()
);

create table if not exists trecho (
    id text primary key,
    sessao text not null references sessao(id) on delete cascade,
    ordem integer not null,
    titulo text not null,
    texto text not null,
    fonte text,
    link text
);

create table if not exists pratica (
    id text primary key,
    sessao text not null references sessao(id) on delete cascade,
    pergunta text not null,
    alternativas jsonb not null,
    resposta text not null,
    explicacao text not null default ''
);

create table if not exists resumo (
    id text primary key,
    titulo text not null,
    texto text not null,
    link text,
    fonte text,
    usuario text not null references "user"(id) on delete cascade
);

create table if not exists questao (
    id text primary key,
    pergunta text not null,
    alternativas jsonb not null,
    resposta text not null,
    usuario text not null references "user"(id) on delete cascade
);
