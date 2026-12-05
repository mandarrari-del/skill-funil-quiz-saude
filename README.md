# Skill · Funil de quiz de saúde + checkout Naut

Skill para o Claude Code que:

1. **Pesquisa nichos e subnichos de saúde**, com pesquisa de mercado e de público, notas de 0 a 40 e fontes, e recomenda os 3 melhores nichos para começar.
2. **Monta o funil de quiz completo** para o nicho e o público escolhidos: estratégia, 28 a 35 telas, copy, roteiro de VSL e código pronto para celular.
3. **Liga os 3 planos ao checkout da [Naut](https://navenaut.com)** (Pix com taxa zero), com Pixel e UTMs, e termina numa página de vendas completa.
4. **Faz o vídeo da VSL:** narração pela ElevenLabs (com a sua conta) e vídeo com o texto acendendo no tempo da fala.

## Instalar

```bash
git clone https://github.com/mandarrari-del/skill-funil-quiz-saude.git
mkdir -p ~/.claude/skills
cp -R skill-funil-quiz-saude/funil-quiz-saude ~/.claude/skills/
```

Abra uma sessão nova do Claude Code e digite `/funil-quiz-saude`, ou peça "quero criar um funil de quiz de saúde".

## O que tem dentro

```
funil-quiz-saude/
├── SKILL.md                                  o passo a passo que o Claude segue
├── referencias/
│   ├── 1-pesquisa-nichos-e-publico.md        pesquisa de nichos, mercado e público
│   ├── 2-criar-funil-quiz.md                 as 7 fases de construção do funil
│   ├── 3-checkout-naut.md                    como ligar os planos à Naut
│   └── 4-video-vsl.md                        vídeo da VSL (ElevenLabs + HyperFrames)
├── vsl/
│   ├── roteiro-exemplo.txt                   formato do roteiro (cenas, imagens, destaques)
│   └── kit/                                  voz.mjs · tratar-voz.sh · montar.mjs · comprimir.sh
└── modelo/                                   quiz pronto para copiar
    ├── index.html
    ├── app.js        motor (não precisa mexer)
    ├── passos.js     as telas do quiz
    ├── config.js     marca, preços, links da Naut, Pixel
    └── tema.css      visual
```

## Testar o modelo

```bash
cd funil-quiz-saude/modelo
python3 -m http.server 8890
# abra http://localhost:8890/#reiniciar
```

## Requisitos

- [Claude Code](https://claude.com/claude-code)
- Node 18+ e ffmpeg (para a VSL)
- Conta na [Naut](https://navenaut.com) (checkout)
- Conta na [ElevenLabs](https://elevenlabs.io) (só para a narração da VSL; a chave fica num `.env` seu, fora do Git)

## Aviso

Este material ajuda a criar produtos de bem-estar baseados em hábito e exercício. Ele não substitui orientação médica. Quem usa é responsável por cumprir as regras do Meta, da ANVISA, do CFM, do CONAR e do Código de Defesa do Consumidor.
