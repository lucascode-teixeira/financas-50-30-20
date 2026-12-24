# Finanças 50-30-20

Aplicação web para organizar os gastos mensais pelo modelo 50/30/20. O projeto está estruturado com Django; por enquanto, a interface e os cálculos existentes continuam no navegador usando `localStorage`.

## Requisitos

- Python 3.12 ou superior
- PowerShell no Windows (os comandos abaixo usam essa sintaxe)

## Configuração local

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Abra `http://127.0.0.1:8000/` no navegador. Para sair do ambiente virtual, execute `deactivate`.

## Estrutura

- `config/` — configurações e roteamento do projeto Django.
- `financas/` — aplicativo Django, view e rota da página.
- `financas/templates/financas/` — HTML semântico renderizado pelo Django.
- `financas/static/css/` — estilos da interface.
- `financas/static/js/` — lógica atual do navegador.
- `requirements.txt` — dependências Python do ambiente.

## Modelo 50/30/20

- **50% — Necessidades:** moradia, mercado, contas e transporte.
- **30% — Desejos:** lazer, delivery, assinaturas e compras por gosto.
- **20% — Poupança:** meta mensal, total guardado e valor que falta.

Nas categorias de necessidades e desejos, o teto diário acumula saldo não usado e déficit a partir do primeiro lançamento da categoria no mês.

## Armazenamento atual

Renda e lançamentos ainda ficam no `localStorage` do navegador. Eles não são compartilhados entre navegadores ou dispositivos. O banco SQLite criado pelo Django ainda não é usado pelos dados da aplicação.
