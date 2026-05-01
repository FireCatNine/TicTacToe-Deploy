const game = document.getElementById("game")
const cells = []
let currentPlayer = 0 // 0 = Circle --- 1 = Cross
let playerCount = 1
let board = new Array(9).fill(-1)
const winPatterns = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]

function initDOM() {
    for (let i = 0; i < 9; i++) {
        const div = document.createElement("div")
        div.classList.add("cell")
        div.id = i
        cells[i] = div
        game.appendChild(div)
    }
}

function registerGameplayListener() {
    cells.forEach((div) => {
        div.addEventListener("mouseup", (e) => clickCell(e.currentTarget.id))
    })
    const restartBtn = document.getElementById("settings")
    const playersBtn = document.getElementById("players")
    restartBtn.addEventListener(("click"), () => restart(true))
    playersBtn.addEventListener(("click"), () => {
        playerCount = (playerCount === 1) ? 2 : 1
        playersBtn.textContent = (playerCount === 1) ? "1 Player" : "2 Players"
        restart()
    })
   const restartDiv = document.getElementById("restartDiv")
   restartDiv.addEventListener(("click"), () => {
    restart()
    restartDiv.classList.add("hidden")
})
}

function clickCell(index) {
    const cell = cells[index]
    if (cell.innerHTML !== "") return
    const img = document.createElement("img");
    (currentPlayer === 0) ? img.src = "assets/circle.svg" : img.src = "assets/cross.svg"
    cell.appendChild(img)
    board[index] = currentPlayer
    const won = checkWin()
    if (won !== null) winner(won)
    const previousPlayer = currentPlayer
    currentPlayer = (currentPlayer + 1) % 2
    if (previousPlayer === 0 && playerCount === 1 && won === null) bot()
}

async function bot() {
    const botDiv = document.getElementById("botDiv")
    botDiv.classList.remove("hidden")
    await sleep(650)
    const bestMove = getBestMove(1)
    if (bestMove > -1 && bestMove < 9) cells[bestMove].dispatchEvent(new Event("mouseup"))
    botDiv.classList.add("hidden")
}

function getBestMove(player) { //not perfect, but maybe thats good so?
    const enemy = player === 0 ? 1 : 0
    const preWinTripletsPlayer = getPreWinTriplets(player)
    const preWinTripletsEnemy = getPreWinTriplets(enemy)
    if (preWinTripletsPlayer.length > 0) return preWinTripletsPlayer[0].filter((index) => board[index] !== player)[0]
    if (preWinTripletsEnemy.length > 0) return preWinTripletsEnemy[0].filter((index) => board[index] !== enemy)[0]
    const corners = [0, 2, 6, 8]
    const edges = [1, 3, 5, 7]
    const middle = 4
    const turnCount = board.filter((cell) => cell > -1).length

    switch (turnCount) {
        case 1:
            if (corners.some((cell) => board[cell] === enemy)) return middle
            if (board[middle] === enemy) return corners[Math.floor(Math.random() * 3)]
            if (edges.some((cell) => board[cell] === enemy)) return middle
            break
        case 3:
            if (corners.some((cell) => board[cell] === enemy) && board[middle] === player) return edges[Math.floor(Math.random() * 3)]
            if (edges.some((cell) => board[cell] === enemy) && board[middle] === player) {
                if ((board[1] === enemy && board[middle] === player && board[7] === enemy) || (board[3] === enemy && board[middle] === player && board[5] === enemy)) {
                    return corners[Math.floor(Math.random() * 3)]
                } else if (corners.some((cell) => board[cell] === enemy)) return corners[Math.floor(Math.random() * 3)]
            }
            break
    }
    return getRandomFreeCell()
}

function getRandomFreeCell() {
    const freeCells = []
    board.forEach((cell, index) => {
        if (cell < 0) freeCells.push(index)
    })
    return freeCells[Math.floor(Math.random() * freeCells.length)]
}

function getPreWinTriplets(player) {
    return winPatterns.filter((pattern) => pattern.filter((index) => board[index] === player).length === 2 && pattern.filter((index) => board[index] === -1).length === 1)
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

function checkWin() {
    for (let i = 0; i <= 1; i++) {
        const won = winPatterns.some((pattern) => {
            return pattern.every((index) => board[index] === i)
        })
        if (won) return i
    }
    if (board.every((cellValue) => cellValue > -1)) return 2
    return null
}

function winner(winner) {
    if (winner < 2) {
        const score = document.getElementById("points" + (winner + 1))
        score.innerText = parseInt(score.innerText) + 1
    }
    const restartDiv = document.getElementById("restartDiv")
    restartDiv.classList.remove("hidden")
}

function restart(resetCounter = false) {
    cells.forEach((cell) => {
        cell.innerHTML = ""
        board = new Array(9).fill(-1)
    })
    currentPlayer = 0
    if (!resetCounter) return
    const score1 = document.getElementById("points1")
    const score2 = document.getElementById("points2")
    score1.innerText = "0"
    score2.innerText = "0"
    const botDiv = document.getElementById("botDiv")
    botDiv.classList.add("hidden")
}

document.addEventListener("DOMContentLoaded", () => {
    initDOM()
    registerGameplayListener()
})