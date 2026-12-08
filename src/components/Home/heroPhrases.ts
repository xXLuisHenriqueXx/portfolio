export interface HeroPhrasePair {
  /** Chave i18n da camada A (pergunta) */
  pergunta: string;
  /** Chave i18n da camada B (resposta / link para contato) */
  resposta: string;
}

/**
 * Pares de frases da Hero usando chaves do i18n (`pt-BR.json` e `en-US.json`).
 * O primeiro par é sempre exibido ao carregar; os próximos alternam a cada
 * ciclo completo do pêndulo quando o fio está fora da área do texto.
 */
export const HERO_PHRASES: readonly HeroPhrasePair[] = [
  {
    pergunta: "home.phrases.0.pergunta",
    resposta: "home.phrases.0.resposta",
  },
  {
    pergunta: "home.phrases.1.pergunta",
    resposta: "home.phrases.1.resposta",
  },
  {
    pergunta: "home.phrases.2.pergunta",
    resposta: "home.phrases.2.resposta",
  },
  {
    pergunta: "home.phrases.3.pergunta",
    resposta: "home.phrases.3.resposta",
  },
  {
    pergunta: "home.phrases.4.pergunta",
    resposta: "home.phrases.4.resposta",
  },
  {
    pergunta: "home.phrases.5.pergunta",
    resposta: "home.phrases.5.resposta",
  },
  {
    pergunta: "home.phrases.6.pergunta",
    resposta: "home.phrases.6.resposta",
  },
  {
    pergunta: "home.phrases.7.pergunta",
    resposta: "home.phrases.7.resposta",
  },
];
