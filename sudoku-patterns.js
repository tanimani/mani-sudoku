// 数独自動生成・解析ライブラリ
const SudokuEngine = {
    // 空の9x9盤面を作成
    createEmptyBoard() {
        return Array(81).fill(0);
    },

    // 指定位置に数字を置けるかチェック
    isValid(board, index, num) {
        const row = Math.floor(index / 9);
        const col = index % 9;
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;

        for (let i = 0; i < 9; i++) {
            // 行・列のチェック
            if (board[row * 9 + i] === num) return false;
            if (board[i * 9 + col] === num) return false;
            
            // 3x3ブロックのチェック
            const r = boxRow + Math.floor(i / 3);
            const c = boxCol + (i % 3);
            if (board[r * 9 + c] === num) return false;
        }
        return true;
    },

    // 解を解く（バックトラッキング）
    solve(board) {
        for (let i = 0; i < 81; i++) {
            if (board[i] === 0) {
                const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
                for (let num of nums) {
                    if (this.isValid(board, i, num)) {
                        board[i] = num;
                        if (this.solve(board)) return true;
                        board[i] = 0;
                    }
                }
                return false;
            }
        }
        return true;
    },

    // 新しい問題と解答を生成
    generate(difficulty) {
        // 1. 完成盤面（解答）を生成
        const answer = this.createEmptyBoard();
        this.solve(answer);

        // 2. 難易度ごとのヒント数（残す数字の数）
        const keepCounts = {
            beginner: 48,  // 伏せ 33
            easy: 40,      // 伏せ 41
            normal: 31,    // 伏せ 50（34から31に減らして少し難易度アップ）
            hard: 27,      // 伏せ 54
            superHard: 24  // 伏せ 57
        };

        const keepCount = keepCounts[difficulty] || 31;
        const puzzle = [...answer];

        // 3. ランダムな順序で穴をあける（完全左右非対称）
        const indices = Array.from({length: 81}, (_, i) => i).sort(() => Math.random() - 0.5);
        
        // normalレベルの場合：特定の数字（1〜2種類）を多めに消して偏りを作る
        if (difficulty === 'normal') {
            const targetNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5).slice(0, 2);
            // 選ばれた数字のマスを優先的に消すインデックスリストの調整
            indices.sort((a, b) => {
                const aIsTarget = targetNumbers.includes(puzzle[a]) ? -1 : 1;
                const bIsTarget = targetNumbers.includes(puzzle[b]) ? -1 : 1;
                return aIsTarget - bIsTarget + (Math.random() - 0.5);
            });
        }

        let removed = 0;
        const targetRemove = 81 - keepCount;

        for (let idx of indices) {
            if (removed >= targetRemove) break;
            puzzle[idx] = 0;
            removed++;
        }

        return { puzzle, answer };
    }
};