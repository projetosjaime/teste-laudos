import React from 'react';

const LaudoPreview = ({ laudo }) => {
  if (!laudo) return null;

  const formatDate = (dateString) => {
    if (!dateString) return '__________';
    const date = new Date(dateString);
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() + userTimezoneOffset).toLocaleDateString('pt-BR');
  };

  const renderCheck = (value, expected) => {
    return `( ${value === expected ? 'X' : '&nbsp;&nbsp;'} )`;
  };

  const renderStandardLaudo = (title, reference, justification) => (
    <>
      <section className="border-2 border-black p-4 mb-6">
        <h2 className="text-lg font-bold mb-4 text-center">DADOS DO PACIENTE</h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
          <p><strong className="font-bold">Nome:</strong> {laudo.nome || '________________'}</p>
          <p><strong className="font-bold">Identidade:</strong> {laudo.identidade || '________________'}</p>
          <p><strong className="font-bold">Data de Nasc.:</strong> {formatDate(laudo.datanascimento)}</p>
          <p><strong className="font-bold">Sexo:</strong> {laudo.sexo || '________________'}</p>
          <p><strong className="font-bold">Local:</strong> {laudo.local || '________________'}</p>
          <p><strong className="font-bold">Data do Exame:</strong> {formatDate(laudo.dataexame)}</p>
        </div>
      </section>
      <section className="border-2 border-black p-4">
        <h2 className="text-lg font-bold mb-4 text-center">{title}</h2>
        <div className="text-sm space-y-4">
          <div>
            <h3 className="font-bold underline mb-2">INFORMAÇÕES DA AMOSTRA E TESTE</h3>
            <div className="grid grid-cols-3 gap-x-4">
              <p><strong className="font-bold">Teste:</strong> {laudo.teste || '________________'}</p>
              <p><strong className="font-bold">Lote:</strong> {laudo.lote || '________________'}</p>
              <p><strong className="font-bold">Validade:</strong> {formatDate(laudo.validade)}</p>
            </div>
            <p><strong className="font-bold">Método:</strong> {laudo.metodo || 'Imunocromatografia'}</p>
          </div>
          <div className="border-t-2 border-black my-4"></div>
          <div>
            <h3 className="font-bold underline mb-2">RESULTADO</h3>
            <div className="border border-black p-2 min-h-[80px]">
              <p className="text-base font-semibold">{laudo.resultado || ''}</p>
            </div>
          </div>
          <div className="border-t-2 border-black my-4"></div>
          <div>
            <h3 className="font-bold underline mb-2">OBSERVAÇÕES</h3>
            <div className="border border-black p-2 min-h-[60px]">
              <p className="text-sm">{laudo.observacoes || ''}</p>
            </div>
          </div>
          <div className="text-xs mt-4">
            {reference && <p className="font-bold">{reference}</p>}
            {justification && <p>{justification}</p>}
          </div>
        </div>
      </section>
    </>
  );

  const renderTestesRapidos = () => (
    <>
      <div className="grid grid-cols-2 gap-x-8 text-sm mb-4">
        <div><p><strong>Nome:</strong> {laudo.nome || ''}</p></div>
        <div><p><strong>Sexo:</strong> <span dangerouslySetInnerHTML={{ __html: renderCheck(laudo.sexo, 'F') }} /> F <span dangerouslySetInnerHTML={{ __html: renderCheck(laudo.sexo, 'M') }} /> M</p></div>
        <div><p><strong>Identidade:</strong> {laudo.identidade || ''}</p></div>
        <div><p><strong>Data de Nascimento:</strong> {formatDate(laudo.datanascimento)}</p></div>
        <div><p><strong>Local:</strong> {laudo.local || ''}</p></div>
        <div><p><strong>Data do exame:</strong> {formatDate(laudo.dataexame)}</p></div>
      </div>

      <div className="border-2 border-black text-sm">
        <div className="p-2 border-b-2 border-black">
          <p className="font-bold">Teste Rápido HIV - Anti-HIV ¹</p>
          <div className="pl-4">
            <div className="flex justify-between items-start">
              <p><strong>Triagem</strong></p>
              <div className="flex space-x-4">
                <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivtriagemresultado, 'NAO_REAGENTE')} NÃO REAGENTE` }} />
                <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivtriagemresultado, 'REAGENTE')} REAGENTE` }} />
                <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivtriagemresultado, 'NAO_REALIZADO')} NÃO REALIZADO` }} />
              </div>
            </div>
            <div className="flex space-x-4">
              <p><strong>Laboratório:</strong> {laudo.hivtriagemlaboratorio || ''}</p>
              <p><strong>Lote:</strong> {laudo.hivtriagemlote || ''}</p>
              <p><strong>Validade:</strong> {formatDate(laudo.hivtriagemvalidade)}</p>
            </div>
            <div className="flex justify-between items-start mt-2">
              <p><strong>Confirmatório</strong></p>
              <div className="flex space-x-4">
                <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivconfirmatorioresultado, 'NAO_REAGENTE')} NÃO REAGENTE` }} />
                <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivconfirmatorioresultado, 'REAGENTE')} REAGENTE` }} />
                <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivconfirmatorioresultado, 'NAO_REALIZADO')} NÃO REALIZADO` }} />
              </div>
            </div>
            <div className="flex space-x-4">
              <p><strong>Laboratório:</strong> {laudo.hivconfirmatoriolaboratorio || ''}</p>
              <p><strong>Lote:</strong> {laudo.hivconfirmatoriolote || ''}</p>
              <p><strong>Validade:</strong> {formatDate(laudo.hivconfirmatoriovalidade)}</p>
            </div>
          </div>
        </div>

        <div className="p-2 border-b-2 border-black flex justify-between items-center">
          <p className="font-bold">INTERPRETAÇÃO FINAL HIV</p>
          <div className="flex space-x-4">
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivinterpretacaofinal, 'NAO_REAGENTE')} NÃO REAGENTE` }} />
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivinterpretacaofinal, 'REAGENTE')} REAGENTE` }} />
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hivinterpretacaofinal, 'NAO_REALIZADO')} NÃO REALIZADO` }} />
          </div>
        </div>

        <div className="p-2 border-b-2 border-black">
          <p className="font-bold">Teste Rápido Sífilis - Exame treponêmico para Sífilis ²</p>
          <div className="flex justify-end space-x-4">
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.sifilisresultado, 'NAO_REAGENTE')} NÃO REAGENTE` }} />
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.sifilisresultado, 'REAGENTE')} REAGENTE` }} />
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.sifilisresultado, 'NAO_REALIZADO')} NÃO REALIZADO` }} />
          </div>
          <div className="flex space-x-4">
            <p><strong>Laboratório:</strong> {laudo.sifilislaboratorio || ''}</p>
            <p><strong>Lote:</strong> {laudo.sifilislote || ''}</p>
            <p><strong>Validade:</strong> {formatDate(laudo.sifilisvalidade)}</p>
          </div>
        </div>

        <div className="p-2 border-b-2 border-black">
          <p className="font-bold">Teste Rápido Hepatite B - HbsAg ³</p>
          <div className="flex justify-end space-x-4">
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hepatitebresultado, 'NAO_REAGENTE')} NÃO REAGENTE` }} />
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hepatitebresultado, 'REAGENTE')} REAGENTE` }} />
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hepatitebresultado, 'NAO_REALIZADO')} NÃO REALIZADO` }} />
          </div>
          <div className="flex space-x-4">
            <p><strong>Laboratório:</strong> {laudo.hepatiteblaboratorio || ''}</p>
            <p><strong>Lote:</strong> {laudo.hepatiteblote || ''}</p>
            <p><strong>Validade:</strong> {formatDate(laudo.hepatitebvalidade)}</p>
          </div>
        </div>

        <div className="p-2">
          <p className="font-bold">Teste Rápido Hepatite C - Anti-HCV ⁴</p>
          <div className="flex justify-end space-x-4">
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hepatitecresultado, 'NAO_REAGENTE')} NÃO REAGENTE` }} />
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hepatitecresultado, 'REAGENTE')} REAGENTE` }} />
            <p dangerouslySetInnerHTML={{ __html: `${renderCheck(laudo.hepatitecresultado, 'NAO_REALIZADO')} NÃO REALIZADO` }} />
          </div>
          <div className="flex space-x-4">
            <p><strong>Laboratório:</strong> {laudo.hepatiteclaboratorio || ''}</p>
            <p><strong>Lote:</strong> {laudo.hepatiteclote || ''}</p>
            <p><strong>Validade:</strong> {formatDate(laudo.hepatitecvalidade)}</p>
          </div>
        </div>
      </div>

      <div className="text-xs mt-2 space-y-1">
        <p>Testes realizados através de amostra de sangue total por punção digital e método de imunocromatografia.</p>
        <p>¹ Fluxograma de testagem rápida para HIV em conformidade com Portaria SVS/MS nº 29/2013. Em caso de resultado não reagente com suspeita de infecção pelo HIV, uma nova amostra deverá ser coletada 30 dias após a data de coleta da amostra. Em caso de resultado reagente para HIV está indicada a realização de Carga viral do HIV.</p>
        <p>² Exame realizado em conformidade com portaria SVS/MS nº 3.242/2011. O resultado indica o estado sorológico do indivíduo e deve ser associado à sua história clínica/epidemiológica. Em caso de resultado não reagente com suspeita de Sífilis, uma nova amostra deverá ser coletada 30 dias após a data de coleta da amostra. Em caso de resultado reagente para Sífilis está indicada a realização de exame laboratorial não treponêmico.</p>
        <p>³ Exame realizado em conformidade com a RDC/ANVISA nº 302/2005. Em caso de resultado não reagente com suspeita de infecção por HBV, uma nova amostra deverá ser coletada 30 dias após a data de coleta da amostra. Em caso de resultado reagente para HBV está indicada a realização de Carga viral de HBV por PCR.</p>
        <p>⁴ Exame realizado em conformidade com a RDC/ANVISA nº 302/2005. Em caso de resultado não reagente com suspeitade infecção por HCV, uma nova amostra deverá ser coletada 30 dias após a data de coleta da amostra. Em caso de resultado reagente está indicada a realização de Carga viral de HCV por PCR.</p>
      </div>

      <p className="font-bold text-center my-4">Toda e qualquer rasura invalida o presente laudo.</p>
    </>
  );

  const renderContent = () => {
    switch (laudo.tipo) {
      case 'testes_rapidos':
        return renderTestesRapidos();
      case 'hcg':
        return renderStandardLaudo(
          'TESTE RÁPIDO PARA DETECÇÃO DE HCG',
          'Valor de referência: NEGATIVO: < 25mUI/mL - POSITIVO: > 25mUI/mL',
          'A produção do HCG se inicia nos primeiros dias após a concepção e é bastante variável entre os indivíduos. O valor negativo associado ao atraso menstrual de poucos dias não exclui gestação. Nestes casos, a critério clínico, sugerimos refazer o exame após sete dias, uma vez que na presença de gravidez, os valores aumentam significativamente. Na gravidez, os maiores valores são encontrados em torno de 8 - 10 semanas após o último ciclo menstrual. Por volta da décima segunda semana de gestação as concentrações deste hormônio diminuem.'
        );
      case 'dengue':
        return renderStandardLaudo(
          'TESTE DE ANTÍGENO PARA DENGUE - NS1',
          'Valor de referência: NÃO REAGENTE',
          'O teste rápido para dengue NS1 é um imunoensaio cromatográfico para detecção qualitativa do antígeno NS1 do vírus da dengue em amostra de sangue total, soro ou plasma. Um resultado reagente indica a presença do antígeno NS1, sugerindo uma infecção aguda pelo vírus da dengue. Um resultado não reagente não exclui a possibilidade de infecção, pois a concentração do antígeno pode estar abaixo do limite de detecção do teste. O resultado deve ser interpretado em conjunto com dados clínicos e epidemiológicos.'
        );
      case 'covid':
        return renderStandardLaudo(
          'TESTE RÁPIDO DE ANTÍGENO COVID-19',
          'Valor de referência: NÃO REAGENTE',
          'Este é um teste de triagem para COVID-19. Um resultado reagente indica a provável presença de antígenos virais do SARS-CoV-2, sugerindo infecção ativa. Resultados negativos não excluem a infecção por SARS-CoV-2 e não devem ser utilizados como única base para o tratamento ou outras decisões de manejo. Recomenda-se a correlação com o quadro clínico, epidemiológico e, se necessário, a confirmação por um método molecular (RT-PCR).'
        );
      default:
        return null;
    }
  };

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between space-x-4">
        <img alt="Logo da Prefeitura de Novo Hamburgo" style={{width: '120px', height: 'auto'}} src="https://horizons-cdn.hostinger.com/1a97f10c-e3ec-425f-b44a-4df08e904040/6b10d64886812d46e9b56c8c21188868.png" />
        <div className="text-xs text-right">
          <p className="font-bold">Prefeitura Municipal de Novo Hamburgo</p>
          <p>Estado do Rio Grande do Sul</p>
          <p>Secretaria Municipal de Saúde</p>
          <p>Gerência de Vigilância em Saúde</p>
        </div>
      </div>
    );
  };

  const renderFooter = () => (
    <footer className="mt-auto text-xs">
      <div className="flex justify-between mt-8">
        <div className="text-center">
          <p className="border-t border-black pt-1 w-64"><strong>Responsável técnico:</strong> {laudo.responsaveltecnico || ''}</p>
        </div>
        <div className="text-center">
          <p className="border-t border-black pt-1 w-64"><strong>Liberado por:</strong> {laudo.liberadopor || ''}</p>
        </div>
      </div>
      <div className="text-center mt-4">
        <p className="font-bold">www.novohamburgo.rs.gov.br</p>
        <p>Rua General Osório, 868 - Hamburgo Velho - CEP 93510-160 | Novo Hamburgo - RS | Fones: (51) 3581.3322 / 3097.9413</p>
        <p>dstaids@novohamburgo.rs.gov.br</p>
        <p className="italic text-[8px]">"Contribua com o Fundo Municipal da Criança e Adolescente. I Doe Sangue, Doe Órgãos, Doe Medula Óssea, SALVE UMA VIDA."</p>
      </div>
    </footer>
  );

  return (
    <div className="bg-white text-black p-8 font-serif" style={{ width: '210mm', minHeight: '297mm', display: 'flex', flexDirection: 'column', fontFamily: 'Arial, sans-serif' }}>
      <header className="text-center mb-4">
        {renderHeader()}
      </header>

      <main className="flex-grow">
        {renderContent()}
      </main>

      {renderFooter()}
    </div>
  );
};

export default LaudoPreview;