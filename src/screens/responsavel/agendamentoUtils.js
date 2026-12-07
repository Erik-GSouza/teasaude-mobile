export const STATUS_TEXTO = {
  pendente: "Aguardando resposta",
  agendada: "Confirmado",
  recusada: "Recusado",
  cancelada: "Cancelado",
  concluida: "Concluído",
};

export function textoStatus(status) {
  return STATUS_TEXTO[status] ?? status;
}

export function formatarDataHora(valor) {
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "Data inválida";
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ehProximo(ag) {
  return (
    ["pendente", "agendada"].includes(ag.status) &&
    new Date(ag.dataHora) > new Date()
  );
}

export function separarAgendamentos(lista) {
  const proximos = lista
    .filter(ehProximo)
    .sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora));
  const historico = lista
    .filter((a) => !ehProximo(a))
    .sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora));
  return { proximos, historico };
}

export function proximaConfirmada(lista) {
  return (
    lista
      .filter((a) => a.status === "agendada" && new Date(a.dataHora) > new Date())
      .sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora))[0] ?? null
  );
}