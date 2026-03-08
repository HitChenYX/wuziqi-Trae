// 五子棋游戏逻辑和AI
class GomokuGame {
    constructor() {
        this.boardSize = 15;
        this.board = [];
        this.currentPlayer = 'black'; // 黑子先行
        this.gameOver = false;
        this.history = []; // 记录历史用于悔棋
        this.isThinking = false; // AI是否正在思考
        
        this.init();
    }
    
    // 初始化游戏
    init() {
        this.createBoard();
        this.renderBoard();
        this.updateStatus();
    }
    
    // 创建棋盘数据结构
    createBoard() {
        this.board = [];
        for (let i = 0; i < this.boardSize; i++) {
            this.board[i] = [];
            for (let j = 0; j < this.boardSize; j++) {
                this.board[i][j] = null;
            }
        }
    }
    
    // 渲染棋盘到页面
    renderBoard() {
        const boardElement = document.getElementById('board');
        boardElement.innerHTML = '';
        
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                if (this.board[i][j]) {
                    const piece = document.createElement('div');
                    piece.className = `piece ${this.board[i][j]}`;
                    cell.appendChild(piece);
                }
                
                cell.addEventListener('click', () => this.handleCellClick(i, j));
                boardElement.appendChild(cell);
            }
        }
    }
    
    // 处理点击事件
    handleCellClick(row, col) {
        // 检查是否可落子
        if (this.gameOver || this.isThinking || this.board[row][col] || this.currentPlayer !== 'black') {
            return;
        }
        
        // 玩家落子
        this.makeMove(row, col, 'black');
        
        // 检查玩家是否获胜
        if (this.checkWin(row, col, 'black')) {
            this.endGame('玩家获胜！');
            return;
        }
        
        // 检查是否平局
        if (this.isBoardFull()) {
            this.endGame('平局！');
            return;
        }
        
        // 切换到AI回合
        this.currentPlayer = 'white';
        this.updateStatus();
        
        // AI思考并落子
        this.isThinking = true;
        this.updateStatus();
        
        setTimeout(() => {
            const move = this.aiMove();
            if (move) {
                this.makeMove(move.row, move.col, 'white');
                
                // 检查AI是否获胜
                if (this.checkWin(move.row, move.col, 'white')) {
                    this.endGame('香猪1号获胜！');
                    return;
                }
                
                // 检查是否平局
                if (this.isBoardFull()) {
                    this.endGame('平局！');
                    return;
                }
                
                // 切换回玩家回合
                this.currentPlayer = 'black';
            }
            this.isThinking = false;
            this.updateStatus();
        }, 500); // AI思考时间
    }
    
    // 执行落子
    makeMove(row, col, player) {
        this.board[row][col] = player;
        this.history.push({row, col, player});
        this.renderBoard();
    }
    
    // 检查是否获胜
    checkWin(row, col, player) {
        const directions = [
            [[0, 1], [0, -1]],   // 横向
            [[1, 0], [-1, 0]],   // 纵向
            [[1, 1], [-1, -1]], // 对角线
            [[1, -1], [-1, 1]]  // 反对角线
        ];
        
        for (const direction of directions) {
            let count = 1;
            
            for (const [dr, dc] of direction) {
                let r = row + dr;
                let c = col + dc;
                
                while (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize && this.board[r][c] === player) {
                    count++;
                    r += dr;
                    c += dc;
                }
            }
            
            if (count >= 5) {
                return true;
            }
        }
        
        return false;
    }
    
    // 检查棋盘是否已满
    isBoardFull() {
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (!this.board[i][j]) {
                    return false;
                }
            }
        }
        return true;
    }
    
    // AI落子策略（香猪1号）
    aiMove() {
        // 1. 检查是否可以获胜
        const winMove = this.findWinningMove('white');
        if (winMove) return winMove;
        
        // 2. 阻止玩家获胜
        const blockMove = this.findWinningMove('black');
        if (blockMove) return blockMove;
        
        // 3. 使用评估函数选择最佳位置
        const bestMove = this.findBestMove();
        if (bestMove) return bestMove;
        
        // 4. 随机选择（备用）
        return this.findRandomMove();
    }
    
    // 查找可以获胜的位置
    findWinningMove(player) {
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (!this.board[i][j]) {
                    this.board[i][j] = player;
                    const wins = this.checkWin(i, j, player);
                    this.board[i][j] = null;
                    if (wins) {
                        return {row: i, col: j};
                    }
                }
            }
        }
        return null;
    }
    
    // 评估函数：评估每个位置的得分
    evaluatePosition(row, col, player) {
        let score = 0;
        const directions = [
            [0, 1],   // 横向
            [1, 0],   // 纵向
            [1, 1],   // 对角线
            [1, -1]   // 反对角线
        ];
        
        for (const [dr, dc] of directions) {
            let count = 1;
            let blocked = 0;
            let empty = 0;
            
            // 正向检查
            let r = row + dr;
            let c = col + dc;
            while (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize) {
                if (this.board[r][c] === player) {
                    count++;
                } else if (!this.board[r][c]) {
                    empty++;
                    break;
                } else {
                    blocked++;
                    break;
                }
                r += dr;
                c += dc;
            }
            
            // 反向检查
            r = row - dr;
            c = col - dc;
            while (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize) {
                if (this.board[r][c] === player) {
                    count++;
                } else if (!this.board[r][c]) {
                    empty++;
                    break;
                } else {
                    blocked++;
                    break;
                }
                r -= dr;
                c -= dc;
            }
            
            // 根据棋子数和阻挡情况评分
            if (count >= 5) {
                score += 100000;
            } else if (count === 4) {
                if (blocked === 0) score += 10000;
                else if (blocked === 1) score += 1000;
            } else if (count === 3) {
                if (blocked === 0) score += 1000;
                else if (blocked === 1) score += 100;
            } else if (count === 2) {
                if (blocked === 0) score += 100;
                else if (blocked === 1) score += 10;
            }
        }
        
        // 中心位置加分
        const centerDist = Math.abs(row - 7) + Math.abs(col - 7);
        score += (14 - centerDist) * 5;
        
        return score;
    }
    
    // 找到最佳落子位置
    findBestMove() {
        let bestMove = null;
        let bestScore = -Infinity;
        
        // 评估所有空位
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (!this.board[i][j]) {
                    // 综合评估进攻和防守
                    const attackScore = this.evaluatePosition(i, j, 'white');
                    const defenseScore = this.evaluatePosition(i, j, 'black');
                    const totalScore = attackScore + defenseScore * 0.8;
                    
                    if (totalScore > bestScore) {
                        bestScore = totalScore;
                        bestMove = {row: i, col: j};
                    }
                }
            }
        }
        
        return bestMove;
    }
    
    // 随机选择（备用）
    findRandomMove() {
        const emptyCells = [];
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (!this.board[i][j]) {
                    emptyCells.push({row: i, col: j});
                }
            }
        }
        
        if (emptyCells.length === 0) return null;
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
    
    // 更新游戏状态显示
    updateStatus() {
        const statusElement = document.getElementById('gameStatus');
        if (this.isThinking) {
            statusElement.textContent = '香猪1号思考中...';
            statusElement.className = 'status active';
        } else if (this.currentPlayer === 'black') {
            statusElement.textContent = '黑子回合';
            statusElement.className = 'status';
        } else {
            statusElement.textContent = '白子回合';
            statusElement.className = 'status active';
        }
    }
    
    // 游戏结束
    endGame(message) {
        this.gameOver = true;
        const modal = document.getElementById('gameOverModal');
        const winnerText = document.getElementById('winnerText');
        const gameOverMessage = document.getElementById('gameOverMessage');
        
        winnerText.textContent = message.includes('香猪1号') ? '香猪1号获胜！' : (message.includes('玩家') ? '恭喜你赢了！' : '平局！');
        gameOverMessage.textContent = message;
        
        modal.classList.add('show');
    }
    
    // 关闭弹窗
    closeModal() {
        const modal = document.getElementById('gameOverModal');
        modal.classList.remove('show');
        this.restart();
    }
    
    // 重新开始
    restart() {
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.history = [];
        this.isThinking = false;
        this.createBoard();
        this.renderBoard();
        this.updateStatus();
    }
    
    // 悔棋
    undo() {
        if (this.gameOver || this.history.length === 0 || this.isThinking) {
            return;
        }
        
        // 悔两步（玩家和AI各一步）
        if (this.history.length >= 2) {
            this.history.pop();
            this.history.pop();
        } else {
            this.history.pop();
        }
        
        // 重新构建棋盘
        this.createBoard();
        for (const move of this.history) {
            this.board[move.row][move.col] = move.player;
        }
        
        this.currentPlayer = 'black';
        this.renderBoard();
        this.updateStatus();
    }
}

// 启动游戏
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new GomokuGame();
});
