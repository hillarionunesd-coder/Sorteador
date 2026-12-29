# Sortê — Sorteador de Comentários

Site estático para importar uma lista de comentários/participantes e sortear ganhadores aleatoriamente.

## Como usar
1. Extraia a pasta e abra no VS Code.
2. Abra `index.html` no navegador (ou use a extensão Live Server).
3. Cole os comentários, um por linha, ou importe um arquivo `.txt` / `.csv`.
4. Escolha quantos ganhadores deseja e clique em **Sortear ganhador**.

## Formatos aceitos
Uma participação por linha. Exemplos:
```text
@joao — Quero participar!
@maria — Estou dentro!
pedro, Boa sorte!
```
O formato CSV simples `usuario,comentario` também é aceito. Para CSV exportado com separador ponto e vírgula, use `usuario;comentario`.

## Publicar na Vercel
1. Crie um repositório no GitHub e envie os arquivos desta pasta.
2. Na Vercel, escolha **Add New → Project** e importe o repositório.
3. Framework Preset: **Other**. Build Command e Output Directory podem ficar vazios (ou Output Directory `.`).
4. Clique em Deploy.

## Observações
- Não há backend, login ou coleta de senha. Os dados ficam no navegador enquanto a página está aberta.
- O sorteador não busca comentários diretamente no Instagram. É necessário exportar/copiar a lista e importá-la aqui.
- A opção “uma participação por pessoa” considera o primeiro identificador de usuário encontrado. Para melhores resultados, mantenha o @username no início de cada linha.
- A aleatoriedade usa `crypto.getRandomValues` quando disponível no navegador.
