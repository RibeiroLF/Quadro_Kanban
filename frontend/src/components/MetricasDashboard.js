import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function MetricasDashboard({ quadroId }) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    const { data } = await api.get(`/quadros/${quadroId}/metricas`);
    setDados(data);
    setCarregando(false);
  }

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quadroId]);

  if (carregando || !dados) {
    return <div className="container-pagina">Carregando metricas...</div>;
  }

  const maiorCycleTime = Math.max(1, ...dados.cartoesConcluidos.map((c) => c.cycleTimeHoras || 0));

  return (
    <div className="container-pagina">
      <h2>Metricas do Quadro</h2>

      <div className="grade-metricas">
        <div className="cartao-metrica">
          <span className="rotulo-metrica">WIP Atual - A Fazer</span>
          <span className="valor-metrica">{dados.wipAtual.A_FAZER}</span>
        </div>
        <div className="cartao-metrica">
          <span className="rotulo-metrica">WIP Atual - Fazendo</span>
          <span className="valor-metrica">{dados.wipAtual.FAZENDO}</span>
        </div>
        <div className="cartao-metrica">
          <span className="rotulo-metrica">WIP Atual - Feito</span>
          <span className="valor-metrica">{dados.wipAtual.FEITO}</span>
        </div>
        <div className="cartao-metrica">
          <span className="rotulo-metrica">Throughput</span>
          <span className="valor-metrica">{dados.throughput}</span>
          <span className="legenda-metrica">cartoes concluidos no periodo</span>
        </div>
        <div className="cartao-metrica">
          <span className="rotulo-metrica">Cycle Time medio</span>
          <span className="valor-metrica">
            {dados.cycleTimeMedioHoras !== null ? `${dados.cycleTimeMedioHoras}h` : '-'}
          </span>
        </div>
        <div className="cartao-metrica">
          <span className="rotulo-metrica">Lead Time medio</span>
          <span className="valor-metrica">
            {dados.leadTimeMedioHoras !== null ? `${dados.leadTimeMedioHoras}h` : '-'}
          </span>
        </div>
      </div>

      <h3>Cycle time por cartao concluido</h3>
      {dados.cartoesConcluidos.length === 0 ? (
        <p>Nenhum cartao foi concluido ainda.</p>
      ) : (
        <div className="grafico-barras">
          {dados.cartoesConcluidos.map((c) => (
            <div key={c.id} className="barra-item">
              <div
                className="barra"
                style={{ height: `${((c.cycleTimeHoras || 0) / maiorCycleTime) * 140 + 4}px` }}
                title={`${c.cycleTimeHoras ?? 0}h`}
              />
              <span className="barra-rotulo">{c.identificador}</span>
            </div>
          ))}
        </div>
      )}

      <h3>Cartoes concluidos</h3>
      <table className="tabela-metricas">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Cycle Time (h)</th>
            <th>Lead Time (h)</th>
            <th>Concluido em</th>
          </tr>
        </thead>
        <tbody>
          {dados.cartoesConcluidos.map((c) => (
            <tr key={c.id}>
              <td>{c.identificador}</td>
              <td>{c.nome}</td>
              <td>{c.cycleTimeHoras ?? '-'}</td>
              <td>{c.leadTimeHoras ?? '-'}</td>
              <td>{c.entrouFeitoEm ? new Date(c.entrouFeitoEm).toLocaleString('pt-BR') : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
