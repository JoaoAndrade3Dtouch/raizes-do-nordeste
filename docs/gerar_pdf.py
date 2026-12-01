# Gera o PDF final (ABNT) a partir de docs/documento.html.
# Uso: python docs/gerar_pdf.py --site URL --repo URL
# Passo 1 imprime com Chrome headless; passo 2 descobre a página de cada seção e preenche o sumário;
# passo 3 imprime de novo e numera as páginas (capa não numerada; contagem a partir da folha de rosto).
import argparse, html, os, re, subprocess, sys
import fitz  # PyMuPDF

AQUI = os.path.dirname(os.path.abspath(__file__))
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

ap = argparse.ArgumentParser()
ap.add_argument("--site", default="(link inserido após a publicação)")
ap.add_argument("--repo", default="(link inserido após a publicação)")
ap.add_argument("--cidade", default="São José dos Pinhais")
ap.add_argument("--polo", default="UNINTER Afonso Pena")
ap.add_argument("--semestre", default="2026/2")
ap.add_argument("--saida", default=os.path.join(AQUI, "5002822_Projeto_Front_End.pdf"))
a = ap.parse_args()

fonte = open(os.path.join(AQUI, "documento.html"), encoding="utf-8").read()
titulos = re.findall(r'<h([12]) id="([^"]+)"[^>]*>(.*?)</h\1>', fonte)


def montar(paginas):
    itens = []
    for nivel, id_, texto in titulos:
        t = re.sub("<[^>]+>", "", texto)
        itens.append(f'<li class="n{nivel}"><span class="t">{t}</span><span class="p"></span><span>{paginas.get(id_, "")}</span></li>')
    h = fonte.replace("{{SUMARIO}}", "".join(itens))
    for k, v in {"SITE": a.site, "REPO": a.repo, "CIDADE": a.cidade, "POLO": a.polo, "SEMESTRE": a.semestre}.items():
        h = h.replace("{{" + k + "}}", html.escape(v))
    caminho = os.path.join(AQUI, "_build.html")
    open(caminho, "w", encoding="utf-8").write(h)
    return caminho


def imprimir(html_path, pdf_path):
    if os.path.exists(pdf_path):
        os.remove(pdf_path)
    url = "file:///" + html_path.replace("\\", "/")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--run-all-compositor-stages-before-draw",
                    "--virtual-time-budget=8000", f"--print-to-pdf={pdf_path}", url], timeout=180, check=False,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if not os.path.exists(pdf_path):
        sys.exit("Falha ao gerar PDF")


def localizar(pdf_path):
    doc = fitz.open(pdf_path)
    paginas, inicio = {}, 4  # pula capa, rosto, resumo e sumário
    for nivel, id_, texto in titulos:
        t = re.sub("<[^>]+>", "", html.unescape(texto)).strip()
        busca = t.upper() if nivel == "1" else t
        for i in range(inicio, len(doc)):
            if doc[i].search_for(busca[:40]):
                paginas[id_] = i  # capa = índice 0 (não conta); folha de rosto = 1
                inicio = i
                break
    return paginas, len(doc)


tmp = os.path.join(AQUI, "_tmp.pdf")
imprimir(montar({}), tmp)
paginas, total = localizar(tmp)
imprimir(montar(paginas), tmp)
paginas2, total = localizar(tmp)
if paginas2 != paginas:
    imprimir(montar(paginas2), tmp)
    paginas = paginas2

doc = fitz.open(tmp)
primeira = paginas["s1"]
for i in range(primeira, len(doc)):
    pg = doc[i]
    w = pg.rect.width
    pg.insert_textbox(fitz.Rect(w - 57 - 60, 40, w - 57, 60), str(i), fontsize=10, fontname="helv", align=fitz.TEXT_ALIGN_RIGHT)
doc.set_metadata({"title": "Raízes do Nordeste – Projeto Front-End", "author": "João Victor Ferreira Andrade (RU 5002822)", "subject": "Projeto Multidisciplinar – Trilha Front-End – UNINTER"})
doc.save(a.saida, garbage=3, deflate=True)
doc.close()
os.remove(tmp)
os.remove(os.path.join(AQUI, "_build.html"))
print("ok", a.saida, total, "páginas; seções:", paginas)
