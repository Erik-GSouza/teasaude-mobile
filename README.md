# TeaSaude Mobile

Aplicativo mobile do **TeaSaude**, plataforma de cuidado em rede para crianças e adolescentes neurodivergentes. Famílias, profissionais e clínicas organizam o atendimento em um só lugar. Projeto Integrador de Análise e Desenvolvimento de Sistemas (Senac).

## Perfis de usuário

| Perfil | O que faz no app |
| --- | --- |
| **Responsável (família)** | Cadastra a família e os pacientes, busca profissionais, escolhe um horário, solicita o atendimento, acompanha os agendamentos (Próximos e Histórico), vê o lembrete da próxima consulta confirmada e cancela dentro das regras. |
| **Médico / profissional** | Gerencia as próprias disponibilidades de atendimento. |
| **Gestor da clínica** | Acompanha a agenda e os profissionais da clínica, confirma, recusa ou cancela solicitações. |

### Regras de agendamento

- Estados: Aguardando resposta, Confirmado, Recusado, Cancelado e Concluído.
- O responsável pode retirar um pedido **pendente** antes do horário de início.
- Uma consulta **confirmada** só pode ser cancelada pelo app com **24 horas ou mais** de antecedência.
- Se o horário for ocupado por outra pessoa durante a solicitação, o app avisa e recarrega os horários.

## Tecnologias e versões testadas

- Node.js v24.22.2
- Expo SDK 58 (`expo ~58.1.0`) e Expo Go
- React 19.3.0 e React Native 0.88.1
- React Navigation 7 (`@react-navigation/native` ^7.5.2 e `native-stack` ^7.21.1)
- React Native Paper ^5.15.5 (tema com as cores do TeaSaude)

## API

- Base: https://teasaude-backend.onrender.com/api
- Documentação (Swagger): https://teasaude-backend.onrender.com/api-docs/
- Repositório do backend: https://github.com/Erik-GSouza/teasaude-backend

A API roda no plano gratuito do Render. **Na primeira chamada depois de um tempo parada, ela pode levar cerca de 1 minuto para acordar.** Se o app mostrar erro de conexão, aguarde e toque em **Atualizar**.

## Como rodar

Pré-requisitos: Node.js instalado e o app **Expo Go** no celular.

```bash
git clone https://github.com/Erik-GSouza/teasaude-mobile.git
cd teasaude-mobile
npm ci
npx expo start
```

1. Conecte o celular na **mesma rede Wi-Fi** do computador.
2. Abra o Expo Go e escaneie o QR code mostrado no terminal.
3. Se algo estranho aparecer depois de atualizar o código, rode `npx expo start -c` para limpar o cache.

## Contas de teste

As contas de teste dos três perfis não ficam neste repositório. Peça ao time em canal privado.

## Limitações conhecidas

- O lembrete da próxima consulta aparece **somente dentro do app** (sem notificação push, e-mail ou SMS).
- O agendamento por IA / chatbot não faz parte desta versão.
- A confirmação, recusa e conclusão de consultas dependem do perfil Gestor.

## Equipe

Projeto Integrador, ADS Senac, Turma 103.