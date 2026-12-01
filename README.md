# Raízes do Nordeste - Projeto Front-End

Projeto Multidisciplinar da UNINTER (CST Análise e Desenvolvimento de Sistemas), trilha Front-End.
Aluno: João Victor Ferreira Andrade - RU 5002822

Protótipo do sistema de pedidos da rede de lanchonetes Raízes do Nordeste (estudo de caso da disciplina). Tem as telas do cliente (app e site), do totem, do balcão, da cozinha e da gerência. Os dados são simulados e ficam salvos só no navegador.

**Site:** https://joaoandrade3dtouch.github.io/raizes-do-nordeste/

## Como testar

- Login de teste: `maria@exemplo.com` / `Raizes2026`
- O pagamento é simulado. Na tela de pagamento dá para escolher se ele vai ser aprovado, recusado ou ficar sem resposta.
- Abra o app numa aba e a cozinha em outra para ver o pedido mudando de status.
- Os testes automáticos ficam em `tests/tests.html`.

## Rodar no computador

```
python -m http.server 5180
```

Depois é só abrir http://localhost:5180. Não precisa instalar nada, é HTML, CSS e JavaScript puro.

## Pastas

- `js/` - código (dados, regras, telas e pagamento simulado)
- `css/` - estilos
- `img/` - fotos dos produtos
- `tests/` - testes automáticos e script que tira os prints
- `docs/` - documento em PDF, diagramas e wireframes
