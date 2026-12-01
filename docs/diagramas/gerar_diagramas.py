# Gera os diagramas do projeto em SVG (casos de uso, jornada, estados, sequência e wireframes).
# Uso: python docs/diagramas/gerar_diagramas.py
import math, os
from xml.sax.saxutils import escape

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTE = "Arial, Helvetica, sans-serif"
ANIL, MILHO, URUCUM, VERDE, CINZA = "#1F2F6B", "#F2B705", "#C2371E", "#2C6E49", "#5A5F78"


class SVG:
    def __init__(self, w, h):
        self.w, self.h, self.p = w, h, []

    def add(self, s):
        self.p.append(s)

    def texto(self, x, y, t, tam=13, peso="normal", cor="#1B1D2A", anc="middle", estilo="normal"):
        linhas = t.split("\n")
        y0 = y - (len(linhas) - 1) * tam * 0.6
        for i, l in enumerate(linhas):
            self.add(f'<text x="{x}" y="{y0 + i * tam * 1.2:.1f}" font-family="{FONTE}" font-size="{tam}" font-weight="{peso}" font-style="{estilo}" fill="{cor}" text-anchor="{anc}" dominant-baseline="middle">{escape(l)}</text>')

    def salvar(self, nome):
        defs = f'''<defs>
<marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#333"/></marker>
<marker id="aberta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 10 5 0 10" fill="none" stroke="#333" stroke-width="1.4"/></marker>
<marker id="azul" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="{ANIL}"/></marker>
</defs>'''
        conteudo = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}"><rect width="100%" height="100%" fill="#fff"/>{defs}{"".join(self.p)}</svg>'
        with open(os.path.join(AQUI, nome), "w", encoding="utf-8") as f:
            f.write(conteudo)
        print("ok", nome)


def borda_elipse(cx, cy, rx, ry, tx, ty):
    a = math.atan2(ty - cy, tx - cx)
    return cx + rx * math.cos(a), cy + ry * math.sin(a)


# =====================================================================  CASOS DE USO
def casos_de_uso():
    s = SVG(1280, 1060)
    s.add(f'<rect x="250" y="40" width="790" height="1000" rx="14" fill="#F7F8FC" stroke="{ANIL}" stroke-width="2"/>')
    s.texto(645, 66, "Plataforma Raízes do Nordeste - App - Site - Totem - Balcão - Cozinha - Gestão", 15, "bold", ANIL)
    RX, RY = 138, 30
    uc = {
        "UC01": (470, 125, "UC01 Cadastrar-se e\nautenticar"),
        "UC02": (470, 205, "UC02 Visualizar cardápio\nda unidade"),
        "UC03": (470, 285, "UC03 Montar pedido\n(sacola)"),
        "UC05": (470, 375, "UC05 Realizar\npagamento"),
        "UC07": (470, 465, "UC07 Acompanhar status\ndo pedido"),
        "UC08": (470, 545, "UC08 Acumular e resgatar\npontos (fidelidade)"),
        "UC09": (470, 625, "UC09 Gerenciar privacidade\ne consentimentos (LGPD)"),
        "UC10": (470, 760, "UC10 Registrar pedido\nno balcão"),
        "UC11": (470, 840, "UC11 Entregar pedido\n(validar senha)"),
        "UC16": (470, 940, "UC16 Cancelar pedido"),
        "UC04": (820, 285, "UC04 Aplicar cupom /\npromoção"),
        "UC06": (820, 375, "UC06 Solicitar pagamento\nao provedor externo"),
        "UC17": (820, 465, "UC17 Notificar mudança\nde status"),
        "UC12": (820, 580, "UC12 Atualizar status\nde preparo"),
        "UC13": (820, 690, "UC13 Gerenciar cardápio,\nestoque e disponibilidade"),
        "UC14": (820, 780, "UC14 Gerenciar promoções\ne campanhas"),
        "UC15": (820, 865, "UC15 Consultar relatórios\ne auditoria"),
        "UC18": (820, 955, "UC18 Registrar trilha\nde auditoria"),
    }

    def ator(x, y, nome, sistema=False):
        if sistema:
            s.add(f'<rect x="{x-70}" y="{y-38}" width="140" height="76" rx="6" fill="#E9F5F2" stroke="#0E7C66" stroke-width="2"/>')
            s.texto(x, y - 18, "«sistema externo»", 11, cor="#0E7C66", estilo="italic")
            s.texto(x, y + 8, nome, 13, "bold")
            return
        s.add(f'<g stroke="#1B1D2A" stroke-width="2" fill="none"><circle cx="{x}" cy="{y-42}" r="13" fill="#fff"/><path d="M{x} {y-29}v36M{x-22} {y-14}h44M{x} {y+7}l-18 26M{x} {y+7}l18 26"/></g>')
        s.texto(x, y + 50, nome, 13, "bold")

    atores = {
        "Cliente": (120, 360), "Atendente": (120, 830),
        "Pagamento": (1170, 375), "Cozinha": (1170, 580), "Gerente": (1170, 800),
    }

    def liga_ator(a, u, lado):
        ax, ay = atores[a]
        cx, cy, _ = uc[u]
        px = ax + (26 if lado == "e" else -26) if a != "Pagamento" else ax - 70
        ex, ey = borda_elipse(cx, cy, RX, RY, px, ay)
        s.add(f'<line x1="{px}" y1="{ay - 10 if a != "Pagamento" else ay}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#333" stroke-width="1.3"/>')

    for u in ["UC01", "UC02", "UC03", "UC05", "UC07", "UC08", "UC09", "UC16"]:
        liga_ator("Cliente", u, "e")
    for u in ["UC10", "UC11", "UC16"]:
        liga_ator("Atendente", u, "e")
    liga_ator("Pagamento", "UC06", "d")
    liga_ator("Cozinha", "UC12", "d")
    for u in ["UC13", "UC14", "UC15"]:
        liga_ator("Gerente", u, "d")

    def rel(a, b, rotulo, curva=False):
        ax, ay, _ = uc[a]
        bx, by, _ = uc[b]
        if curva:
            x1, x2 = ax + RX - 6, bx + RX - 6
            s.add(f'<path d="M{x1} {ay} C {x1+80} {ay}, {x2+80} {by}, {x2+4} {by+4}" fill="none" stroke="#333" stroke-width="1.3" stroke-dasharray="6 4" marker-end="url(#aberta)"/>')
            mx, my = max(x1, x2) + 62, (ay + by) / 2
            s.add(f'<rect x="{mx-40}" y="{my-9}" width="80" height="18" fill="#F7F8FC"/>')
            s.texto(mx, my, rotulo, 11, cor="#333")
            return
        x1, y1 = borda_elipse(ax, ay, RX, RY, bx, by)
        x2, y2 = borda_elipse(bx, by, RX, RY, ax, ay)
        s.add(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#333" stroke-width="1.3" stroke-dasharray="6 4" marker-end="url(#aberta)"/>')
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        s.add(f'<rect x="{mx-46}" y="{my-9}" width="92" height="18" fill="#F7F8FC"/>')
        s.texto(mx, my, rotulo, 11, cor="#333")

    rel("UC05", "UC06", "«include»")
    rel("UC04", "UC05", "«extend»")
    rel("UC08", "UC05", "«extend»", True)
    rel("UC12", "UC17", "«include»")
    rel("UC10", "UC05", "«include»", True)
    rel("UC16", "UC18", "«include»")
    rel("UC13", "UC18", "«include»")

    for k, (x, y, t) in uc.items():
        cor = "#FFF8DC" if k in ("UC05", "UC06") else "#fff"
        s.add(f'<ellipse cx="{x}" cy="{y}" rx="{RX}" ry="{RY}" fill="{cor}" stroke="#1B1D2A" stroke-width="1.6"/>')
        s.texto(x, y, t, 12.5)

    for a, (x, y) in atores.items():
        nomes = {"Cliente": "Cliente\n(app, site, totem)", "Atendente": "Atendente", "Pagamento": "Sistema de\nPagamento", "Cozinha": "Cozinha", "Gerente": "Gerente /\nAdministrador"}
        ator(x, y, nomes[a], a == "Pagamento")
    # generalização: Gerente herda permissões do Atendente
    s.add(f'<path d="M1150 860 C 1100 1010, 300 1050, 140 905" fill="none" stroke="#333" stroke-width="1.3" marker-end="url(#aberta)"/>')
    s.texto(700, 1048, "Gerente também executa os casos do Atendente (generalização de ator)", 11, cor=CINZA, estilo="italic")
    s.salvar("casos-de-uso.svg")


# =====================================================================  JORNADA DO USUÁRIO
def jornada():
    s = SVG(1700, 900)
    faixas = [("1. Primeiro contato", 0), ("2. Cardápio da unidade", 1), ("3. Sacola e identificação", 2),
              ("4. Pagamento (provedor externo)", 3), ("5. Preparo", 4), ("6. Retirada", 5)]
    L = 1700 / 6
    for nome, i in faixas:
        s.add(f'<rect x="{i*L}" y="0" width="{L}" height="900" fill="{"#F3F4F9" if i % 2 else "#fff"}"/>')
        s.add(f'<rect x="{i*L}" y="0" width="{L}" height="44" fill="{ANIL}"/>')
        s.texto(i * L + L / 2, 22, nome, 14, "bold", "#fff")
    s.add(f'<rect x="{3*L}" y="44" width="{L}" height="856" fill="#E9F5F2"/>')
    s.texto(3 * L + L / 2, 62, "sistema externo PagaJá", 11, cor="#0E7C66", estilo="italic")

    nos = {}

    def caixa(id, cx, cy, t, w=200, h=58, tipo="tela"):
        nos[id] = (cx, cy, w, h, tipo)
        if tipo == "inicio":
            s.add(f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="{h/2}" fill="{MILHO}" stroke="#7a5c00"/>')
        elif tipo == "decisao":
            s.add(f'<path d="M{cx} {cy-h/2} L{cx+w/2} {cy} L{cx} {cy+h/2} L{cx-w/2} {cy}z" fill="#FFF8DC" stroke="#7a5c00" stroke-width="1.5"/>')
        elif tipo == "estado":
            s.add(f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="6" fill="#fff" stroke="{VERDE}" stroke-width="2" stroke-dasharray="5 3"/>')
        elif tipo == "erro":
            s.add(f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="6" fill="#FBEDEA" stroke="{URUCUM}" stroke-width="1.5"/>')
        elif tipo == "lgpd":
            s.add(f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="6" fill="#EEF6F1" stroke="{VERDE}" stroke-width="1.8"/>')
        elif tipo == "ext":
            s.add(f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="6" fill="#fff" stroke="#0E7C66" stroke-width="2"/>')
        else:
            s.add(f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="6" fill="#DCE4F7" stroke="{ANIL}" stroke-width="1.5"/>')
        s.texto(cx, cy, t, 12)

    def borda(id, lado):
        cx, cy, w, h, _ = nos[id]
        return {"d": (cx + w / 2, cy), "e": (cx - w / 2, cy), "c": (cx, cy - h / 2), "b": (cx, cy + h / 2)}[lado]

    def seta(a, la, b, lb, rotulo="", via=None, cor=ANIL):
        x1, y1 = borda(a, la)
        x2, y2 = borda(b, lb)
        pts = [(x1, y1)] + (via or []) + [(x2, y2)]
        d = "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in pts)
        s.add(f'<path d="{d}" fill="none" stroke="{cor}" stroke-width="2" marker-end="url(#azul)"/>')
        if rotulo:
            segs = list(zip(pts, pts[1:]))
            (ax_, ay_), (bx_, by_) = max(segs, key=lambda p: abs(p[0][0] - p[1][0]) + abs(p[0][1] - p[1][1]))
            mx, my = (ax_ + bx_) / 2, (ay_ + by_) / 2
            s.add(f'<rect x="{mx-len(rotulo)*3.6-4}" y="{my-10}" width="{len(rotulo)*7.2+8}" height="20" rx="4" fill="#fff" stroke="#ccc"/>')
            s.texto(mx, my, rotulo, 11, "bold", "#333")

    c = lambda i: i * L + L / 2
    caixa("ini", c(0), 120, "Abre o app, o site\nou toca no totem", 210, 56, "inicio")
    caixa("cookies", c(0), 230, "Aviso de privacidade:\nmedição de uso ou\nsó essenciais", 210, 70, "lgpd")
    caixa("temUni", c(0), 360, "Unidade\nescolhida?", 170, 90, "decisao")
    caixa("uni", c(0), 500, "Escolhe a unidade\n(formato, endereço,\nhorário)", 210, 70)

    caixa("card", c(1), 230, "Cardápio da unidade:\npreço local, itens\nesgotados e sazonais", 220, 76)
    caixa("prod", c(1), 360, "Detalhe do produto\n+ observação + qtd.", 210, 60)
    caixa("mais", c(1), 480, "Quer mais\nalgum item?", 170, 90, "decisao")

    caixa("sacola", c(2), 120, "Sacola: itens,\ncupom, pontos", 200, 60)
    caixa("conta", c(2), 240, "Tem conta?", 160, 84, "decisao")
    caixa("login", c(2), 360, "Entra (e-mail e senha)\nnível e pontos\naplicados", 210, 70)
    caixa("cad", c(2), 490, "Cria conta com\nconsentimentos por\nfinalidade (opcionais)", 210, 76, "lgpd")
    caixa("anon", c(2), 610, "Pede sem conta\n(só nome p/ chamar)", 210, 58)
    caixa("forma", c(2), 740, "Escolhe pagamento:\nPIX, crédito, débito\n(totem: pagar no caixa)", 220, 76)

    caixa("criado", c(3), 120, "Pedido criado\nAGUARDANDO_PAGAMENTO", 220, 58, "estado")
    caixa("checkout", c(3), 240, "Checkout do provedor\n(dados do cartão não\npassam pela Raízes)", 220, 76, "ext")
    caixa("resp", c(3), 380, "Resposta do\nprovedor?", 170, 96, "decisao")
    caixa("recusa", c(3), 520, "Pagamento recusado:\ntentar de novo, trocar\nforma ou cancelar", 220, 76, "erro")
    caixa("concilia", c(3), 650, "Sem resposta:\nconfere com o provedor\nse o pagamento passou", 220, 76, "erro")
    caixa("aprov", c(3), 790, "Aprovado: registra\ntransação e pontos", 210, 60)

    caixa("receb", c(4), 380, "RECEBIDO\nentra na fila da cozinha", 210, 58, "estado")
    caixa("preparo", c(4), 500, "EM_PREPARO\n(cliente vê no app)", 210, 58, "estado")
    caixa("pronto", c(4), 620, "PRONTO\naviso ao cliente", 210, 58, "estado")

    caixa("balcao", c(5), 620, "Mostra a senha;\natendente confere", 210, 60)
    caixa("entregue", c(5), 740, "ENTREGUE", 160, 48, "estado")
    caixa("fim", c(5), 840, "Pedido retirado", 180, 44, "inicio")

    seta("ini", "b", "cookies", "c")
    seta("cookies", "b", "temUni", "c")
    seta("temUni", "b", "uni", "c", "Não")
    seta("temUni", "d", "card", "e", "Sim", via=[(c(0) + 140, 360), (c(0) + 140, 230)])
    seta("uni", "d", "card", "b", via=[(c(1), 500 + 0)][:0] or [(c(0) + 160, 500), (c(0) + 160, 300), (c(1) - 60, 300)])
    seta("card", "b", "prod", "c")
    seta("prod", "b", "mais", "c")
    seta("mais", "e", "card", "e", "Sim", via=[(c(1) - 125, 480), (c(1) - 125, 230)])
    seta("mais", "d", "sacola", "e", "Não", via=[(c(1) + 125, 480), (c(1) + 125, 120)])
    seta("sacola", "b", "conta", "c")
    seta("conta", "b", "login", "c", "Sim")
    seta("conta", "e", "cad", "e", "Criar", via=[(c(2) - 125, 240), (c(2) - 125, 490)])
    seta("conta", "d", "anon", "d", "Não", via=[(c(2) + 128, 240), (c(2) + 128, 610)])
    seta("login", "b", "cad", "c", "") if False else None
    s.add(f'<path d="M{c(2)+105} 360 H{c(2)+120}" stroke="{ANIL}" stroke-width="2"/>')
    seta("cad", "b", "anon", "c")
    seta("anon", "b", "forma", "c")
    s.add(f'<path d="M{c(2)-105} 360 H{c(2)-118} V700 H{c(2)-60} V702" fill="none" stroke="{ANIL}" stroke-width="2" marker-end="url(#azul)"/>')
    seta("forma", "d", "criado", "e", via=[(c(2) + 135, 740), (c(2) + 135, 120)])
    seta("criado", "b", "checkout", "c")
    seta("checkout", "b", "resp", "c")
    seta("resp", "b", "recusa", "c", "Recusado")
    seta("recusa", "d", "checkout", "d", "Tentar de novo", via=[(c(3) + 128, 520), (c(3) + 128, 240)])
    seta("resp", "e", "concilia", "e", "Sem resposta", via=[(c(3) - 124, 380), (c(3) - 124, 650)])
    seta("concilia", "b", "aprov", "c", "Achou pagamento")
    seta("resp", "d", "receb", "e", "Aprovado")
    seta("aprov", "d", "receb", "b", via=[(c(4) - 40, 790), (c(4) - 40, 409)][:0] or [(c(3) + 140, 790), (c(3) + 140, 440), (c(4) - 70, 440)])
    seta("receb", "b", "preparo", "c")
    seta("preparo", "b", "pronto", "c")
    seta("pronto", "d", "balcao", "e")
    seta("balcao", "b", "entregue", "c")
    seta("entregue", "b", "fim", "c")
    # legenda
    y = 820
    for i, (cor, borda_, rot) in enumerate([("#DCE4F7", ANIL, "Tela / ação do cliente"), ("#EEF6F1", VERDE, "Ponto de LGPD"), ("#fff", "#0E7C66", "Sistema externo"), ("#FBEDEA", URUCUM, "Tratamento de falha"), ("#fff", VERDE, "Estado do pedido")]):
        x = 14 + i * 0
        yy = 640 + i * 34
        s.add(f'<rect x="14" y="{yy}" width="26" height="18" rx="3" fill="{cor}" stroke="{borda_}" stroke-width="1.6" {"stroke-dasharray=\"5 3\"" if rot.startswith("Estado") else ""}/>')
        s.texto(48, yy + 9, rot, 11.5, anc="start")
    s.salvar("jornada-usuario.svg")


# =====================================================================  ESTADOS DO PEDIDO
def estados():
    s = SVG(1100, 420)
    est = {"AG": (170, 120, "AGUARDANDO_\nPAGAMENTO"), "RE": (420, 120, "RECEBIDO"), "PR": (630, 120, "EM_PREPARO"),
           "PT": (840, 120, "PRONTO"), "EN": (1010, 120, "ENTREGUE"), "RC": (170, 300, "PAGAMENTO_\nRECUSADO"), "CA": (630, 320, "CANCELADO")}
    s.add(f'<circle cx="40" cy="120" r="12" fill="#1B1D2A"/><line x1="52" y1="120" x2="88" y2="120" stroke="#333" stroke-width="1.6" marker-end="url(#seta)"/>')
    for k, (x, y, t) in est.items():
        cor = "#FBEDEA" if k in ("RC", "CA") else "#E3F1E8" if k == "EN" else "#fff"
        s.add(f'<rect x="{x-80}" y="{y-30}" width="160" height="60" rx="14" fill="{cor}" stroke="#1B1D2A" stroke-width="1.6"/>')
        s.texto(x, y, t, 12.5, "bold")

    def tr(x1, y1, x2, y2, r, rx=None, ry=None):
        s.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#333" stroke-width="1.5" marker-end="url(#seta)"/>')
        s.texto(rx or (x1 + x2) / 2, ry or (y1 + y2) / 2 - 12, r, 11, cor="#333")

    tr(250, 120, 340, 120, "aprovado")
    tr(500, 120, 550, 120, "cozinha inicia", ry=96)
    tr(710, 120, 760, 120, "pronto", ry=96)
    tr(920, 120, 930, 120, "")
    s.texto(925, 70, "senha conferida", 11, cor="#333")
    tr(150, 150, 150, 270, "recusado", rx=110)
    tr(190, 270, 190, 150, "nova tentativa", rx=245)
    tr(250, 300, 550, 320, "cancelar", rx=400, ry=296)
    tr(420, 150, 580, 290, "cancelar (motivo)", rx=455, ry=230)
    tr(630, 150, 630, 290, "cancelar", rx=665, ry=230)
    tr(230, 150, 560, 300, "desistir", rx=330, ry=200)
    s.texto(550, 395, "Transições inválidas são bloqueadas pela função podeTransitar(); todo cancelamento exige motivo e gera registro de auditoria.", 12, cor=CINZA, estilo="italic")
    s.salvar("estados-pedido.svg")


# =====================================================================  SEQUÊNCIA DO PAGAMENTO
def sequencia():
    s = SVG(1180, 760)
    parts = [("Cliente", 90), ("Front-end\n(app/site/totem)", 320), ("API de Pedidos\n(back-end)", 570), ("Provedor de\nPagamento", 820), ("Cozinha (KDS)", 1060)]
    for n, x in parts:
        s.add(f'<rect x="{x-85}" y="20" width="170" height="54" rx="6" fill="#DCE4F7" stroke="{ANIL}" stroke-width="1.5"/>')
        s.texto(x, 47, n, 13, "bold")
        s.add(f'<line x1="{x}" y1="74" x2="{x}" y2="740" stroke="#999" stroke-dasharray="5 5"/>')
    X = dict((n.split("\n")[0], x) for n, x in parts)

    def msg(a, b, y, t, ret=False):
        x1 = next(v for k, v in X.items() if k.startswith(a))
        x2 = next(v for k, v in X.items() if k.startswith(b))
        s.add(f'<line x1="{x1}" y1="{y}" x2="{x2 + (-6 if x2 > x1 else 6)}" y2="{y}" stroke="#333" stroke-width="1.5" {"stroke-dasharray=\"6 4\"" if ret else ""} marker-end="url(#{"aberta" if ret else "seta"})"/>')
        s.texto((x1 + x2) / 2, y - 11, t, 11.5, anc="middle")

    msg("Cliente", "Front-end", 110, "Confirma pagamento")
    msg("Front-end", "API de Pedidos", 150, "POST /pedidos (itens, cupom) → status AGUARDANDO_PAGAMENTO")
    msg("API de Pedidos", "Front-end", 190, "pedidoId + chave de idempotência", True)
    msg("Front-end", "Provedor de", 235, "Abre checkout do provedor (valor, chave) - cartão digitado no provedor")
    s.add(f'<rect x="200" y="262" width="930" height="210" fill="none" stroke="{ANIL}" stroke-width="1.4"/>')
    s.add(f'<rect x="200" y="262" width="60" height="22" fill="{ANIL}"/>')
    s.texto(230, 273, "alt", 12, "bold", "#fff")
    s.texto(330, 296, "[aprovado]", 11.5, "bold", VERDE)
    msg("Provedor de", "API de Pedidos", 300, "webhook: aprovado (transação)")
    msg("API de Pedidos", "Cozinha", 335, "status RECEBIDO → entra na fila")
    msg("API de Pedidos", "Front-end", 365, "status atualizado + pontos", True)
    s.add(f'<line x1="200" y1="385" x2="1130" y2="385" stroke="{ANIL}" stroke-dasharray="6 4"/>')
    s.texto(330, 400, "[recusado]", 11.5, "bold", URUCUM)
    msg("Provedor de", "API de Pedidos", 415, "webhook: recusado (motivo)")
    msg("API de Pedidos", "Front-end", 450, "PAGAMENTO_RECUSADO → oferece nova tentativa", True)
    s.add(f'<rect x="200" y="490" width="930" height="170" fill="none" stroke="{URUCUM}" stroke-width="1.4"/>')
    s.add(f'<rect x="200" y="490" width="160" height="22" fill="{URUCUM}"/>')
    s.texto(280, 501, "falha: sem resposta", 12, "bold", "#fff")
    msg("Front-end", "Provedor de", 535, "aguarda até 6 s (tempo limite)")
    msg("Front-end", "Provedor de", 580, "GET /pagamentos/{chave} (conciliação)")
    msg("Provedor de", "Front-end", 615, "aprovado → segue fluxo; não encontrado → mantém pedido pendente", True)
    s.texto(665, 645, "Reenviar com a MESMA chave nunca gera segunda cobrança (idempotência).", 11.5, cor=CINZA, estilo="italic")
    msg("Cozinha", "Front-end", 700, "EM_PREPARO → PRONTO (cliente acompanha em tempo real)", True)
    s.salvar("sequencia-pagamento.svg")


# =====================================================================  WIREFRAMES (baixa fidelidade)
def wf_base(s, x, y, w, h, titulo):
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#fff" stroke="#444" stroke-width="2"/>')
    s.texto(x + w / 2, y - 14, titulo, 13, "bold", "#333")


def bx(s, x, y, w, h, t="", fill="#fff", dash=False, tam=11, r=4):
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="#666" stroke-width="1.2" {"stroke-dasharray=\"4 3\"" if dash else ""}/>')
    if t:
        s.texto(x + w / 2, y + h / 2, t, tam, cor="#333")


def img(s, x, y, w, h):
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#eee" stroke="#888"/><path d="M{x} {y}L{x+w} {y+h}M{x+w} {y}L{x} {y+h}" stroke="#aaa"/>')


def linhas(s, x, y, w, n=2, gap=10):
    for i in range(n):
        s.add(f'<rect x="{x}" y="{y + i*gap}" width="{w * (0.9 if i < n-1 else 0.6)}" height="5" fill="#ccc"/>')


def celular(s, x, y, titulo, corpo):
    wf_base(s, x, y, 230, 440, titulo)
    bx(s, x + 10, y + 10, 210, 34, "", "#ddd")
    s.texto(x + 50, y + 27, "LOGO", 10, "bold", "#555")
    bx(s, x + 110, y + 17, 80, 20, "Unidade ▾", tam=9)
    bx(s, x + 196, y + 17, 18, 20, "", tam=8)
    corpo(x + 10, y + 52)
    bx(s, x + 10, y + 398, 210, 32, "Cardápio - Promo - Pedidos - Pontos - Conta", "#eee", tam=8.5)


def wireframes_mobile():
    s = SVG(1290, 520)

    def cardapio(x, y):
        s.texto(x, y + 10, "Bom dia, Maria", 12, "bold", anc="start")
        linhas(s, x, y + 22, 200, 1)
        for i, t in enumerate(["Tapiocas", "Cuscuz", "Bebidas"]):
            bx(s, x + i * 70, y + 36, 64, 20, t, tam=9, r=10)
        for i in range(4):
            yy = y + 66 + i * 80
            bx(s, x, yy, 210, 72)
            s.texto(x + 8, yy + 14, "Nome do produto", 10.5, "bold", anc="start")
            linhas(s, x + 8, yy + 26, 120, 2)
            s.texto(x + 8, yy + 56, "R$ 00,00", 10, "bold", anc="start")
            img(s, x + 148, yy + 8, 54, 54)
            if i == 2:
                bx(s, x + 70, yy + 48, 70, 14, "Esgotado", "#f6d5cf", tam=8, r=7)

    def sacola(x, y):
        s.texto(x, y + 10, "‹  Sua sacola", 12, "bold", anc="start")
        for i in range(2):
            yy = y + 28 + i * 44
            linhas(s, x, yy + 6, 110, 2)
            bx(s, x + 140, yy, 70, 26, "−  1  +", tam=10, r=13)
        bx(s, x, y + 124, 140, 28, "Cupom", tam=10)
        bx(s, x + 146, y + 124, 64, 28, "Aplicar", "#ddd", tam=10)
        bx(s, x, y + 162, 210, 52, "Usar pontos (opcional)", "#f4f4f4", tam=10)
        for i, t in enumerate(["Subtotal", "Cupom", "Nível (5%)", "TOTAL"]):
            s.texto(x + 4, y + 232 + i * 20, t, 10.5, "bold" if t == "TOTAL" else "normal", anc="start")
            s.texto(x + 206, y + 232 + i * 20, "R$ 0,00", 10.5, anc="end")
        bx(s, x, y + 304, 210, 34, "Escolher pagamento", "#bbb", tam=11, r=17)

    def pagamento(x, y):
        s.texto(x, y + 10, "Pagamento", 12, "bold", anc="start")
        bx(s, x, y + 24, 210, 30, "Nome para chamar", tam=10)
        for i, t in enumerate(["( ) PIX", "( ) Cartão de crédito", "( ) Cartão de débito"]):
            bx(s, x, y + 62 + i * 36, 210, 30, t, tam=10)
        bx(s, x, y + 172, 210, 60, "Aviso: dados do cartão ficam\ncom o provedor externo (LGPD)", "#e3f1e8", dash=True, tam=9.5)
        bx(s, x, y + 244, 210, 36, "Pagar R$ 0,00", "#bbb", tam=11, r=18)
        s.texto(x + 105, y + 300, "→ abre checkout do provedor", 9.5, cor="#666", estilo="italic")

    def status(x, y):
        s.texto(x, y + 10, "‹  Pedido A044", 12, "bold", anc="start")
        s.texto(x, y + 40, "A044", 30, "bold", "#333", anc="start")
        for i, t in enumerate(["Recebido", "Em preparo", "Pronto", "Retirado"]):
            yy = y + 80 + i * 34
            s.add(f'<circle cx="{x+10}" cy="{yy}" r="7" fill="{"#999" if i < 2 else "#fff"}" stroke="#666"/>')
            s.texto(x + 26, yy, t, 10.5, anc="start")
        bx(s, x, y + 222, 210, 80, "Itens e valor pago", "#f4f4f4", tam=10)
        bx(s, x, y + 310, 100, 28, "Cancelar", tam=10, r=14)

    for i, (t, f) in enumerate([("Cardápio da unidade", cardapio), ("Sacola", sacola), ("Pagamento", pagamento), ("Status do pedido", status)]):
        celular(s, 40 + i * 315, 50, f"Mobile - {t}", f)
    s.salvar("wireframe-mobile.svg")


def wireframes_desktop():
    s = SVG(1290, 980)
    # site desktop
    x, y = 30, 50
    wf_base(s, x, y, 600, 400, "Site (desktop) - Cardápio")
    bx(s, x + 10, y + 10, 580, 40, "", "#ddd")
    s.texto(x + 50, y + 30, "LOGO", 10, "bold", "#555")
    s.texto(x + 270, y + 30, "Cardápio   Promoções   Pedidos   Pontos   Conta", 10, cor="#333")
    bx(s, x + 470, y + 20, 80, 20, "Unidade ▾", tam=9)
    s.texto(x + 20, y + 70, "Boa tarde, Maria - Recife - Boa Vista", 12, "bold", anc="start")
    for i, t in enumerate(["Tapiocas", "Cuscuz", "Cafés", "Doces", "Bebidas"]):
        bx(s, x + 20 + i * 72, y + 86, 66, 20, t, tam=9, r=10)
    for r in range(2):
        for c_ in range(3):
            xx, yy = x + 20 + c_ * 188, y + 120 + r * 130
            bx(s, xx, yy, 180, 120)
            img(s, xx + 120, yy + 10, 50, 50)
            s.texto(xx + 8, yy + 16, "Produto", 10.5, "bold", anc="start")
            linhas(s, xx + 8, yy + 30, 100, 3)
            s.texto(xx + 8, yy + 100, "R$ 00,00", 10, "bold", anc="start")
    bx(s, x + 20, y + 384 - 10, 560, 16, "", "#f4f4f4")

    # totem
    x, y = 660, 50
    wf_base(s, x, y, 600, 400, "Totem (tela grande, toque)")
    bx(s, x + 10, y + 10, 580, 46, "", "#ddd")
    s.texto(x + 60, y + 33, "LOGO", 11, "bold", "#555")
    bx(s, x + 470, y + 20, 100, 26, "Recomeçar", tam=10, r=13)
    bx(s, x + 20, y + 66, 260, 18, "Tem conta? Some pontos pelo celular", "#e3f1e8", dash=True, tam=9)
    for i, t in enumerate(["Tapiocas", "Cuscuz", "Cafés", "Doces", "Bebidas"]):
        bx(s, x + 20 + i * 100, y + 94, 92, 32, t, tam=11, r=16)
    for c_ in range(4):
        xx = x + 20 + c_ * 142
        bx(s, xx, y + 140, 132, 150)
        img(s, xx + 8, y + 148, 116, 70)
        s.texto(xx + 66, y + 240, "Produto", 11, "bold")
        s.texto(xx + 66, y + 262, "R$ 00,00", 11)
    bx(s, x + 10, y + 336, 580, 54, "", "#f4f4f4")
    s.texto(x + 30, y + 363, "2 itens - R$ 00,00", 12, "bold", anc="start")
    bx(s, x + 420, y + 344, 160, 38, "Revisar pedido", "#bbb", tam=12, r=19)
    s.texto(x + 300, y + 306, "inatividade de 60 s → aviso; 90 s → tela limpa (LGPD)", 10, cor="#666", estilo="italic")

    # cozinha
    x, y = 30, 520
    wf_base(s, x, y, 600, 420, "Cozinha (KDS) - fila por unidade")
    bx(s, x + 10, y + 10, 580, 36, "", "#ddd")
    s.texto(x + 60, y + 28, "LOGO - Equipe", 10, "bold", "#555")
    bx(s, x + 450, y + 18, 130, 20, "Unidade ▾", tam=9)
    for c_, t in enumerate(["Novos (2)", "Em preparo (1)", "Prontos (1)"]):
        xx = x + 15 + c_ * 192
        bx(s, xx, y + 60, 182, 340, "", "#f4f4f4")
        s.texto(xx + 10, y + 78, t, 11, "bold", anc="start")
        for k in range(2 if c_ == 0 else 1):
            yy = y + 94 + k * 140
            bx(s, xx + 8, yy, 166, 130)
            s.texto(xx + 18, yy + 18, "A042", 15, "bold", anc="start")
            s.texto(xx + 160, yy + 18, "3 min", 10, anc="end")
            linhas(s, xx + 18, yy + 38, 130, 3, 14)
            if c_ < 2:
                bx(s, xx + 18, yy + 92, 146, 28, "Começar preparo" if c_ == 0 else "Marcar pronto", "#bbb", tam=10, r=14)

    # gerência
    x, y = 660, 520
    wf_base(s, x, y, 600, 420, "Gerência / Matriz")
    bx(s, x + 10, y + 10, 580, 36, "", "#ddd")
    s.texto(x + 60, y + 28, "LOGO - Equipe", 10, "bold", "#555")
    bx(s, x + 450, y + 18, 130, 20, "Rede inteira ▾", tam=9)
    for i, t in enumerate(["Vendas", "Cardápio e estoque", "Campanhas", "Auditoria"]):
        bx(s, x + 20 + i * 140, y + 58, 130, 24, t, "#eee" if i else "#bbb", tam=10, r=12)
    for i in range(4):
        bx(s, x + 20 + i * 140, y + 96, 130, 56, "KPI", "#f4f4f4", tam=11)
    bx(s, x + 20, y + 166, 340, 200, "", "#fff")
    s.texto(x + 30, y + 182, "Faturamento por unidade", 10.5, "bold", anc="start")
    for i, w in enumerate([300, 150, 240, 100, 230]):
        s.add(f'<rect x="{x+30}" y="{y+200+i*30}" width="{w}" height="14" fill="#bbb"/>')
    bx(s, x + 370, y + 166, 210, 96, "Pedidos por canal", "#f4f4f4", tam=10.5)
    bx(s, x + 370, y + 270, 210, 96, "Mais vendidos", "#f4f4f4", tam=10.5)
    bx(s, x + 20, y + 376, 560, 30, "Aviso: relatórios agregados, sem dados pessoais (LGPD)", "#e3f1e8", dash=True, tam=10)
    s.salvar("wireframe-desktop-totem-equipe.svg")


def wireframes_lgpd():
    s = SVG(1290, 520)

    def cookies(x, y):
        s.texto(x, y + 10, "(qualquer tela)", 10, cor="#888", anc="start")
        for i in range(5):
            linhas(s, x, y + 30 + i * 30, 200, 2)
        bx(s, x, y + 190, 210, 150, "", "#fff")
        s.texto(x + 10, y + 208, "Sua privacidade", 11.5, "bold", anc="start")
        linhas(s, x + 10, y + 222, 190, 4)
        bx(s, x + 10, y + 290, 100, 28, "Aceitar medição", "#bbb", tam=9, r=14)
        bx(s, x + 114, y + 290, 88, 28, "Só essenciais", tam=9, r=14)

    def cadastro(x, y):
        s.texto(x, y + 10, "‹  Criar conta", 12, "bold", anc="start")
        bx(s, x, y + 22, 210, 34, "Pedimos só o necessário…", "#e3f1e8", dash=True, tam=9)
        for i, t in enumerate(["Nome", "E-mail", "Celular", "Senha", "Nascimento (opcional)"]):
            bx(s, x, y + 62 + i * 30, 210, 24, t, tam=9.5)
        for i, t in enumerate(["[ ] Fidelidade", "[ ] Ofertas por e-mail", "[ ] Personalização", "[ ] Aceito termos*"]):
            s.texto(x + 2, y + 222 + i * 22, t, 10, anc="start")
        s.texto(x + 2, y + 312, "Mensagem de erro por campo", 9.5, cor=URUCUM, anc="start", estilo="italic")
        bx(s, x, y + 322, 210, 26, "Criar conta", "#bbb", tam=10, r=13)

    def central(x, y):
        s.texto(x, y + 10, "‹  Central de privacidade", 12, "bold", anc="start")
        for i, t in enumerate(["[x] Programa de fidelidade", "[ ] Ofertas por e-mail", "[x] Ofertas personalizadas"]):
            bx(s, x, y + 24 + i * 40, 210, 34, "", tam=9)
            s.texto(x + 8, y + 36 + i * 40, t, 10, anc="start")
            s.texto(x + 8, y + 50 + i * 40, "base legal: consentimento", 8.5, cor="#888", anc="start")
        bx(s, x, y + 150, 210, 26, "Salvar autorizações", "#bbb", tam=10, r=13)
        bx(s, x, y + 190, 210, 26, "Baixar meus dados (JSON)", tam=10, r=13)
        bx(s, x, y + 222, 210, 26, "Excluir minha conta", "#f6d5cf", tam=10, r=13)
        bx(s, x, y + 260, 210, 78, "Histórico de\nautorizações (data/hora)", "#f4f4f4", tam=9.5)

    def provedor(x, y):
        s.texto(x, y + 10, "Checkout do provedor", 12, "bold", anc="start")
        bx(s, x, y + 22, 210, 30, "PagaJá - checkout seguro", "#cfe9e2", tam=10)
        s.texto(x + 105, y + 74, "R$ 00,00", 16, "bold")
        img(s, x + 55, y + 92, 100, 100)
        s.texto(x + 105, y + 208, "QR Code PIX / dados do cartão", 9.5, cor="#666")
        bx(s, x, y + 226, 210, 70, "Ambiente de testes:\n( ) aprovar ( ) recusar\n( ) sem resposta", "#fff", dash=True, tam=9)
        bx(s, x, y + 306, 210, 30, "Pagar", "#9fd3c5", tam=11, r=15)

    for i, (t, f) in enumerate([("Aviso de cookies", cookies), ("Cadastro com consentimento", cadastro), ("Central de privacidade", central), ("Provedor externo", provedor)]):
        celular(s, 40 + i * 315, 50, f"Mobile - {t}", f)
    s.salvar("wireframe-lgpd-pagamento.svg")


if __name__ == "__main__":
    casos_de_uso()
    jornada()
    estados()
    # sequencia()  (fora do documento)
    wireframes_mobile()
    wireframes_desktop()
    wireframes_lgpd()
