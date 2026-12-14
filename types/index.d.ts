export type Trecho = {
    id: string
    ordem: number
    titulo: string
    texto: string
    fonte: string
    link: string
}

export type Questao = {
    id: string
    pergunta: string
    resposta: string
    alternativas: string[]
    explicacao: string
}

export type Sessao = {
    id: string
    assunto: string
    titulo: string
    termos: string[]
    criadoEm: string
    trechos: Trecho[]
    questoes: Questao[]
}

export type SessaoResumo = {
    id: string
    assunto: string
    titulo: string
    criadoEm: string
}

export type Resumo = {
    id: string
    titulo: string
    texto: string
    link: string
    fonte: string
}

export type SQ = {
    resumos: Resumo[]
    questoes: Questao[]
}

export interface IMessageInput {
    assunto: string
    site: string
}
