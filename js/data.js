// dados de teste (mock) - no sistema real isso vem da API

export const UNIDADES = [
  { id: 'rec-boavista', nome: 'Recife - Boa Vista', cidade: 'Recife', uf: 'PE', regiao: 'Nordeste', formato: 'completa', horario: '06:30 às 21:00', endereco: 'Rua da Imperatriz, 210', fatorPreco: 1.0, matriz: true },
  { id: 'car-centro', nome: 'Caruaru - Centro', cidade: 'Caruaru', uf: 'PE', regiao: 'Nordeste', formato: 'completa', horario: '06:00 às 20:00', endereco: 'Av. Rio Branco, 455', fatorPreco: 0.95 },
  { id: 'for-aldeota', nome: 'Fortaleza - Aldeota', cidade: 'Fortaleza', uf: 'CE', regiao: 'Nordeste', formato: 'completa', horario: '07:00 às 22:00', endereco: 'Rua Silva Paulet, 1020', fatorPreco: 1.0 },
  { id: 'ssa-pituba', nome: 'Salvador - Pituba', cidade: 'Salvador', uf: 'BA', regiao: 'Nordeste', formato: 'reduzida', horario: '07:00 às 19:00', endereco: 'Av. Paulo VI, 77 (quiosque)', fatorPreco: 1.0 },
  { id: 'sp-paulista', nome: 'São Paulo - Paulista', cidade: 'São Paulo', uf: 'SP', regiao: 'Sudeste', formato: 'reduzida', horario: '07:00 às 20:00', endereco: 'Av. Paulista, 1500 (térreo)', fatorPreco: 1.12 },
];

export const CATEGORIAS = [
  { id: 'tapiocas', nome: 'Tapiocas' },
  { id: 'cuscuz', nome: 'Cuscuz' },
  { id: 'combos', nome: 'Cafés da manhã' },
  { id: 'doces', nome: 'Bolos e doces' },
  { id: 'bebidas', nome: 'Bebidas' },
  { id: 'junino', nome: 'Temporada junina' },
];

// exige: 'completa' => só sai em unidades com cozinha completa (chapa/forno)
// sazonal: 'junino' => só aparece quando a temporada está ativa (controlada pela gerência)
// indisponivelEm: unidades que não trabalham com o item
// variacoes: receita regional (identidade local sem quebrar o padrão)
export const PRODUTOS = [
  { id: 'tap-queijo', cat: 'tapiocas', nome: 'Tapioca de queijo coalho', preco: 14.9, desc: 'Goma fresca com queijo coalho tostado na chapa.', tags: ['vegetariano', 'sem glúten'] },
  { id: 'tap-carnesol', cat: 'tapiocas', nome: 'Tapioca de carne de sol com nata', preco: 22.9, desc: 'Carne de sol desfiada, nata e cebola roxa.', tags: ['sem glúten'], exige: 'completa' },
  { id: 'tap-coco', cat: 'tapiocas', nome: 'Tapioca de coco com leite condensado', preco: 13.9, desc: 'Coco ralado na hora e leite condensado.', tags: ['vegetariano', 'sem glúten'] },
  { id: 'tap-frango', cat: 'tapiocas', nome: 'Tapioca de frango com requeijão', preco: 19.9, desc: 'Frango desfiado temperado e requeijão cremoso.', tags: ['sem glúten'] },
  { id: 'cus-ovo', cat: 'cuscuz', nome: 'Cuscuz com ovo e manteiga de garrafa', preco: 15.9, desc: 'Flocão de milho no vapor, ovo estrelado e manteiga de garrafa.', tags: ['vegetariano', 'sem glúten'], variacoes: { 'ssa-pituba': 'Em Salvador acompanha molho de pimenta da casa.' } },
  { id: 'cus-charque', cat: 'cuscuz', nome: 'Cuscuz recheado de charque', preco: 24.9, desc: 'Charque acebolado e queijo coalho em camadas.', tags: ['sem glúten'], exige: 'completa' },
  { id: 'cus-queijo', cat: 'cuscuz', nome: 'Cuscuz com queijo coalho', preco: 17.9, desc: 'Cuscuz fofinho com cubos de queijo coalho grelhado.', tags: ['vegetariano', 'sem glúten'] },
  { id: 'cmb-sertanejo', cat: 'combos', nome: 'Café da manhã sertanejo', preco: 34.9, desc: 'Cuscuz com ovo, macaxeira cozida, queijo coalho, café passado e suco.', tags: ['serve 1'], exige: 'completa' },
  { id: 'cmb-rapido', cat: 'combos', nome: 'Combo pé na estrada', preco: 21.9, desc: 'Tapioca de queijo + café com leite. Pensado para quem passa antes do expediente.', tags: ['serve 1'] },
  { id: 'doc-macaxeira', cat: 'doces', nome: 'Bolo de macaxeira (fatia)', preco: 8.9, desc: 'Receita da Dona Francisca, úmido e com casquinha.', tags: ['vegetariano', 'sem glúten'] },
  { id: 'doc-rolo', cat: 'doces', nome: 'Bolo de rolo (fatia)', preco: 9.9, desc: 'Camadas finas com goiabada.', tags: ['vegetariano'], variacoes: { 'for-aldeota': 'Em Fortaleza a goiabada é cascão, receita local.' } },
  { id: 'doc-pemoleque', cat: 'doces', nome: 'Pé de moleque de massa', preco: 7.5, desc: 'Massa de mandioca, rapadura e castanha.', tags: ['vegetariano', 'sem glúten'] },
  { id: 'beb-cafe', cat: 'bebidas', nome: 'Café passado', preco: 5.5, desc: 'Coado na hora, 200 ml.', tags: ['vegano'] },
  { id: 'beb-cafeleite', cat: 'bebidas', nome: 'Café com leite', preco: 7.0, desc: '300 ml.', tags: ['vegetariano'] },
  { id: 'beb-caja', cat: 'bebidas', nome: 'Suco de cajá', preco: 9.9, desc: 'Polpa natural, 400 ml.', tags: ['vegano'] },
  { id: 'beb-umbu', cat: 'bebidas', nome: 'Suco de umbu', preco: 9.9, desc: 'Polpa natural, 400 ml.', tags: ['vegano'] },
  { id: 'beb-cana', cat: 'bebidas', nome: 'Caldo de cana', preco: 8.5, desc: 'Moído na hora, 400 ml.', tags: ['vegano'], indisponivelEm: ['sp-paulista', 'ssa-pituba'] },
  { id: 'jun-canjica', cat: 'junino', nome: 'Canjica', preco: 11.9, desc: 'Milho verde, leite de coco e canela.', tags: ['vegetariano', 'sem glúten'], sazonal: 'junino' },
  { id: 'jun-pamonha', cat: 'junino', nome: 'Pamonha', preco: 10.9, desc: 'Doce ou salgada, cozida na palha.', tags: ['vegetariano', 'sem glúten'], sazonal: 'junino' },
  { id: 'jun-milho', cat: 'junino', nome: 'Milho cozido na manteiga', preco: 8.0, desc: 'Espiga inteira.', tags: ['vegetariano', 'sem glúten'], sazonal: 'junino' },
];

// Estoque inicial por unidade (quantidade em porções). Ausente = 30.
export const ESTOQUE_INICIAL = {
  'ssa-pituba': { 'doc-rolo': 0, 'tap-frango': 4 },
  'sp-paulista': { 'doc-macaxeira': 2, 'beb-umbu': 0 },
  'for-aldeota': { 'cus-charque': 3 },
};

export const PROMOCOES = [
  { id: 'p-boasvindas', cupom: 'RAIZES10', titulo: '10% no primeiro pedido pelo app', desc: 'Vale para o primeiro pedido pago de cada conta, em qualquer unidade.', tipo: 'percentual', valor: 10, regra: 'primeiro-pedido', canais: ['app', 'web'] },
  { id: 'p-cafe', cupom: 'CAFEDOBRO', titulo: 'Café passado em dobro', desc: 'Leve 2 cafés passados e pague 1. Todos os canais.', tipo: 'leve2pague1', produto: 'beb-cafe', canais: ['app', 'web', 'totem', 'balcao'] },
  { id: 'p-aniver', cupom: 'MEUDIA', titulo: 'Bolo de macaxeira no seu aniversário', desc: 'Uma fatia por nossa conta no mês do seu aniversário. Só para quem autorizou o uso da data de nascimento.', tipo: 'brinde', produto: 'doc-macaxeira', regra: 'aniversariante', segmentada: true, canais: ['app', 'web'] },
  { id: 'p-junino', cupom: 'ARRAIA', titulo: 'Arraiá da Raízes: 15% nos juninos', desc: 'Durante a temporada junina, 15% de desconto nos itens juninos.', tipo: 'categoria', categoria: 'junino', valor: 15, regra: 'temporada-junina', canais: ['app', 'web', 'totem', 'balcao'] },
];

// Programa de fidelidade: 1 ponto por real pago; níveis com desconto progressivo.
export const NIVEIS = [
  { id: 'semente', nome: 'Semente', min: 0, desconto: 0 },
  { id: 'broto', nome: 'Broto', min: 200, desconto: 5 },
  { id: 'raiz', nome: 'Raiz', min: 600, desconto: 10 },
];

export const RECOMPENSAS = [
  { id: 'r-cafe', nome: 'Café passado', pontos: 80, produto: 'beb-cafe' },
  { id: 'r-bolo', nome: 'Fatia de bolo de macaxeira', pontos: 120, produto: 'doc-macaxeira' },
  { id: 'r-tapioca', nome: 'Tapioca de queijo coalho', pontos: 200, produto: 'tap-queijo' },
];

// Finalidades de tratamento de dados (LGPD art. 7º e 8º): consentimento por finalidade.
export const FINALIDADES = [
  { id: 'fidelidade', nome: 'Programa de fidelidade', desc: 'Guardar seu histórico de pedidos para somar pontos e liberar recompensas.', base: 'Consentimento (art. 7º, I)' },
  { id: 'marketing', nome: 'Ofertas por e-mail e notificação', desc: 'Receber promoções da rede. Você pode sair quando quiser.', base: 'Consentimento (art. 7º, I)' },
  { id: 'perfil', nome: 'Ofertas personalizadas', desc: 'Usar frequência de consumo e data de nascimento para campanhas segmentadas (ex.: aniversário).', base: 'Consentimento (art. 7º, I)' },
];

export const STATUS = {
  AGUARDANDO_PAGAMENTO: { rotulo: 'Aguardando pagamento', passo: 0 },
  PAGAMENTO_RECUSADO: { rotulo: 'Pagamento recusado', passo: 0 },
  RECEBIDO: { rotulo: 'Pedido recebido pela loja', passo: 1 },
  EM_PREPARO: { rotulo: 'Em preparo', passo: 2 },
  PRONTO: { rotulo: 'Pronto para retirar', passo: 3 },
  ENTREGUE: { rotulo: 'Retirado', passo: 4 },
  CANCELADO: { rotulo: 'Cancelado', passo: -1 },
};

export const CANAIS = { app: 'Aplicativo', web: 'Site', totem: 'Totem', balcao: 'Balcão' };

// Histórico agregado (mock) para o painel da matriz - já anonimizado, sem dado pessoal.
export const HISTORICO_30D = {
  'rec-boavista': { pedidos: 4120, faturamento: 98340, ticket: 23.87, canais: { app: 38, totem: 27, balcao: 30, web: 5 } },
  'car-centro': { pedidos: 2210, faturamento: 46890, ticket: 21.22, canais: { app: 22, totem: 18, balcao: 57, web: 3 } },
  'for-aldeota': { pedidos: 3380, faturamento: 80210, ticket: 23.73, canais: { app: 41, totem: 25, balcao: 29, web: 5 } },
  'ssa-pituba': { pedidos: 1640, faturamento: 31120, ticket: 18.98, canais: { app: 30, totem: 0, balcao: 66, web: 4 } },
  'sp-paulista': { pedidos: 2875, faturamento: 74260, ticket: 25.83, canais: { app: 52, totem: 31, balcao: 12, web: 5 } },
};

export const TOP_PRODUTOS_30D = [
  ['tap-queijo', 3120], ['beb-cafe', 2980], ['cus-ovo', 2410], ['doc-macaxeira', 1890], ['cmb-rapido', 1520], ['tap-carnesol', 1330],
];
