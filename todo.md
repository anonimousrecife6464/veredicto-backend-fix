# VEREDICTO TODO

## Backend & Database
- [x] Schema de dilemas
- [x] Schema de votos
- [x] Schema de metricas
- [x] Procedures tRPC para listar dilema ativo
- [x] Procedures tRPC para registrar voto
- [x] Helpers de banco de dados para operacoes de dilema

## Gerador de Dilemas
- [x] Integracao com LLM para gerar dilemas
- [x] Validacao de dilemas
- [x] Calculo de potencial de tensao baseado em metricas
- [x] Fallback de dilemas padrao

## Executor de Ciclo
- [x] Verificar se existe dilema ACTIVE
- [x] Criar novo dilema se nao existir
- [x] Verificar condicoes de encerramento
- [x] Transicao para status REVEALED
- [x] Calcular e armazenar metricas agregadas
- [x] Arquivar dilema
- [x] Gerar novo dilema com maior tensao
- [x] Loop continuo sem interrupcao
- [x] Integracao com servidor Express

## Frontend
- [x] Layout minimalista dark
- [x] Exibicao de dilema ativo
- [x] Botoes SIM/NAO proeminentes
- [x] Mensagem de status VOTO REGISTRADO
- [x] Exibicao de resultados finais em percentuais
- [x] Integracao com API tRPC
- [x] Tema dark mode com cores VEREDICTO
- [x] Refetch automatico a cada 5 segundos

## Testes
- [x] Testes unitarios para calculo de divergencia
- [x] Testes para regras de encerramento
- [x] Testes para calculo de tension score
- [x] Todos os testes passando (16/16)
