const MENSAGEM_SEM_CONEXAO =
  "Sem conexão com o servidor. Verifique sua internet e tente de novo.";

export function mensagemDeErro(erro, padrao) {
  const texto = String(erro?.message || "");
  const semResposta = erro?.status === undefined || erro?.status === null;
  const pareceRede =
    erro?.name === "TypeError" ||
    /fetch|network|host|timeout|timed out|connect/i.test(texto);

  if (semResposta && pareceRede) {
    return MENSAGEM_SEM_CONEXAO;
  }
  return texto || padrao;
}