import { pool } from "@/lib/db";
import type { Questao, Sessao, SessaoResumo, Trecho } from "@/types";

type SessaoRow = {
    id: string
    assunto: string
    titulo: string
    termos: string[] | string
    criado_em: Date
}

type TrechoRow = {
    id: string
    ordem: number
    titulo: string
    texto: string
    fonte: string | null
    link: string | null
}

type PraticaRow = {
    id: string
    pergunta: string
    alternativas: string[] | string
    resposta: string
    explicacao: string | null
}

function asTerms(value: SessaoRow["termos"]): string[] {
    if (Array.isArray(value)) {
        return value;
    }
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function asAlternatives(value: PraticaRow["alternativas"]): string[] {
    if (Array.isArray(value)) {
        return value;
    }
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export async function createSession(userId: string, assunto: string): Promise<string> {
    const id = crypto.randomUUID();
    await pool.query(
        `insert into sessao (id, usuario, assunto, titulo)
         values ($1, $2, $3, $4)`,
        [id, userId, assunto, assunto],
    );
    return id;
}

export async function listSessions(userId: string): Promise<SessaoResumo[]> {
    const { rows } = await pool.query<SessaoRow>(
        `select id, assunto, titulo, termos, criado_em
         from sessao
         where usuario = $1
         order by criado_em desc`,
        [userId],
    );

    return rows.map((row) => ({
        id: row.id,
        assunto: row.assunto,
        titulo: row.titulo,
        criadoEm: row.criado_em.toISOString(),
    }));
}

export async function getSession(userId: string, sessionId: string): Promise<Sessao | null> {
    const { rows } = await pool.query<SessaoRow>(
        `select id, assunto, titulo, termos, criado_em
         from sessao
         where id = $1 and usuario = $2`,
        [sessionId, userId],
    );
    const session = rows[0];
    if (!session) {
        return null;
    }

    const trechos = await pool.query<TrechoRow>(
        `select id, ordem, titulo, texto, fonte, link
         from trecho
         where sessao = $1
         order by ordem`,
        [sessionId],
    );
    const pratica = await pool.query<PraticaRow>(
        `select id, pergunta, alternativas, resposta, explicacao
         from pratica
         where sessao = $1`,
        [sessionId],
    );

    return {
        id: session.id,
        assunto: session.assunto,
        titulo: session.titulo,
        termos: asTerms(session.termos),
        criadoEm: session.criado_em.toISOString(),
        trechos: trechos.rows.map((row): Trecho => ({
            id: row.id,
            ordem: row.ordem,
            titulo: row.titulo,
            texto: row.texto,
            fonte: row.fonte ?? "",
            link: row.link ?? "",
        })),
        questoes: pratica.rows.map((row): Questao => ({
            id: row.id,
            pergunta: row.pergunta,
            resposta: row.resposta,
            alternativas: asAlternatives(row.alternativas),
            explicacao: row.explicacao ?? "",
        })),
    };
}

export async function saveOutline(
    sessionId: string,
    outline: { titulo: string; termos: string[] },
) {
    await pool.query(
        `update sessao set titulo = $1, termos = $2::jsonb where id = $3`,
        [outline.titulo, JSON.stringify(outline.termos), sessionId],
    );
}

export async function saveOutlineTrechos(
    sessionId: string,
    trechos: Array<Pick<Trecho, "ordem" | "titulo" | "fonte" | "link">>,
): Promise<Trecho[]> {
    const saved: Trecho[] = []
    for (const trecho of trechos) {
        const row: Trecho = {
            id: crypto.randomUUID(),
            ordem: trecho.ordem,
            titulo: trecho.titulo,
            texto: "",
            fonte: trecho.fonte,
            link: trecho.link,
        }
        await pool.query(
            `insert into trecho (id, sessao, ordem, titulo, texto, fonte, link)
             values ($1, $2, $3, $4, $5, $6, $7)`,
            [row.id, sessionId, row.ordem, row.titulo, row.texto, row.fonte, row.link],
        )
        saved.push(row)
    }
    return saved
}

export async function writeTrecho(sessionId: string, ordem: number, texto: string) {
    await pool.query(
        `update trecho set texto = $1 where sessao = $2 and ordem = $3`,
        [texto, sessionId, ordem],
    );
}

export async function saveQuestions(sessionId: string, questoes: Array<Omit<Questao, "id">>): Promise<Questao[]> {
    const saved: Questao[] = []
    const client = await pool.connect();
    try {
        await client.query("begin");
        await client.query(`delete from pratica where sessao = $1`, [sessionId]);
        for (const questao of questoes) {
            const row: Questao = {
                id: crypto.randomUUID(),
                pergunta: questao.pergunta,
                alternativas: questao.alternativas,
                resposta: questao.resposta,
                explicacao: questao.explicacao,
            }
            await client.query(
                `insert into pratica (id, sessao, pergunta, alternativas, resposta, explicacao)
                 values ($1, $2, $3, $4::jsonb, $5, $6)`,
                [
                    row.id,
                    sessionId,
                    row.pergunta,
                    JSON.stringify(row.alternativas),
                    row.resposta,
                    row.explicacao,
                ],
            );
            saved.push(row)
        }
        await client.query("commit");
        return saved
    } catch (error) {
        await client.query("rollback");
        throw error;
    } finally {
        client.release();
    }
}
